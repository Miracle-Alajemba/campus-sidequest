import type { ExtractedEvent } from "./types";

const FIRECRAWL_SCRAPE_URL = "https://api.firecrawl.dev/v1/scrape";
const MAX_EVENTS = 5;

export interface FirecrawlExtractionResult {
  ok: boolean;
  events: ExtractedEvent[];
  missingApiKey?: boolean;
  reason?: string;
}

interface RawFirecrawlEvent {
  title?: unknown;
  date?: unknown;
  location?: unknown;
  description?: unknown;
  url?: unknown;
  sourceUrl?: unknown;
}

function resolveEventUrl(candidate: unknown, baseUrl: string): string {
  if (typeof candidate !== "string" || !candidate.trim()) {
    return baseUrl;
  }
  try {
    const resolved = new URL(candidate.trim(), baseUrl);
    if (resolved.protocol === "http:" || resolved.protocol === "https:") {
      return resolved.toString();
    }
  } catch {
    // Ignore malformed event URL and fall back to the crawled page URL
  }
  return baseUrl;
}

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 3)}...`;
}

function normalizeEvents(rawEvents: unknown, baseUrl: string): ExtractedEvent[] {
  if (!Array.isArray(rawEvents)) return [];

  const normalized: ExtractedEvent[] = [];
  for (const item of rawEvents) {
    if (!item || typeof item !== "object") continue;
    const raw = item as RawFirecrawlEvent;
    const title = cleanText(raw.title, 140);
    if (!title || title.length < 4) continue;

    const description =
      cleanText(raw.description, 320) ||
      "Public campus event extracted from the source calendar.";
    const date = cleanText(raw.date, 80) || undefined;
    const location = cleanText(raw.location, 100) || undefined;
    const sourceUrl = resolveEventUrl(raw.sourceUrl ?? raw.url, baseUrl);

    normalized.push({
      title,
      date,
      location,
      description,
      sourceUrl,
    });

    if (normalized.length >= MAX_EVENTS) break;
  }

  return normalized;
}

function parseEventsFromMarkdown(markdown: string, baseUrl: string): ExtractedEvent[] {
  const lines = markdown.split("\n");
  const events: ExtractedEvent[] = [];
  const linkHeadingRegex = /^#{1,4}\s+\[([^\]]{6,120})\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)/;
  const plainHeadingRegex = /^#{2,3}\s+([^#\n]{8,120})$/;

  for (let i = 0; i < lines.length && events.length < MAX_EVENTS; i += 1) {
    const line = lines[i].trim();
    const linkMatch = line.match(linkHeadingRegex);
    const plainMatch = !linkMatch ? line.match(plainHeadingRegex) : null;

    if (!linkMatch && !plainMatch) continue;

    const title = cleanText(linkMatch ? linkMatch[1] : plainMatch![1], 140);
    if (
      /^(menu|navigation|search|filter|subscribe|calendar|upcoming events|footer|skip to)/i.test(
        title
      )
    ) {
      continue;
    }

    const sourceUrl = linkMatch
      ? resolveEventUrl(linkMatch[2], baseUrl)
      : baseUrl;

    const snippetParts: string[] = [];
    for (let j = i + 1; j < Math.min(i + 5, lines.length); j += 1) {
      const next = lines[j].trim();
      if (!next || next.startsWith("#")) break;
      const cleaned = next.replace(/!\[.*?\]\(.*?\)/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
      if (cleaned.length > 10) snippetParts.push(cleaned);
    }

    events.push({
      title,
      description:
        cleanText(snippetParts.join(" "), 280) ||
        "Event listing extracted from the campus events page.",
      sourceUrl,
    });
  }

  return events;
}

export async function extractEventsWithFirecrawl(
  targetUrl: string
): Promise<FirecrawlExtractionResult> {
  const apiKey = process.env.FIRECRAWL_API_KEY?.trim();

  if (!apiKey || apiKey === "fc-your-api-key-here") {
    return {
      ok: false,
      events: [],
      missingApiKey: true,
      reason:
        "FIRECRAWL_API_KEY is not configured on the server. Showing labeled sample-data fallback.",
    };
  }

  try {
    const response = await fetch(FIRECRAWL_SCRAPE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        url: targetUrl,
        formats: ["extract", "markdown"],
        onlyMainContent: true,
        timeout: 20000,
        extract: {
          prompt:
            "Extract up to 5 upcoming campus or public events from this page. For each event, return title, date/time if shown, location if shown, a short 1-2 sentence description, and the direct event URL if linked.",
          schema: {
            type: "object",
            properties: {
              events: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    date: { type: "string" },
                    location: { type: "string" },
                    description: { type: "string" },
                    sourceUrl: { type: "string" },
                  },
                  required: ["title"],
                },
              },
            },
            required: ["events"],
          },
        },
      }),
      signal: AbortSignal.timeout(25000),
    });

    if (!response.ok) {
      const status = response.status;
      if (status === 401 || status === 403) {
        return {
          ok: false,
          events: [],
          reason:
            "Firecrawl rejected the server API key (401/403). Verify FIRECRAWL_API_KEY in your server environment.",
        };
      }
      if (status === 429) {
        return {
          ok: false,
          events: [],
          reason:
            "Firecrawl rate limit reached (429). Showing labeled sample-data fallback.",
        };
      }
      return {
        ok: false,
        events: [],
        reason: `Firecrawl returned HTTP ${status}. Showing labeled sample-data fallback.`,
      };
    }

    const payload = (await response.json()) as {
      success?: boolean;
      data?: {
        extract?: { events?: unknown };
        json?: { events?: unknown };
        markdown?: string;
      };
      error?: string;
    };

    if (payload.success === false) {
      return {
        ok: false,
        events: [],
        reason:
          payload.error ||
          "Firecrawl could not extract this page. Showing labeled sample-data fallback.",
      };
    }

    const extractedList =
      payload.data?.extract?.events ?? payload.data?.json?.events;
    let events = normalizeEvents(extractedList, targetUrl);

    if (events.length === 0 && typeof payload.data?.markdown === "string") {
      events = parseEventsFromMarkdown(payload.data.markdown, targetUrl);
    }

    if (events.length === 0) {
      return {
        ok: false,
        events: [],
        reason:
          "Firecrawl reached the page, but no structured events were found. Showing labeled sample-data fallback.",
      };
    }

    return {
      ok: true,
      events,
    };
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === "TimeoutError" || err.name === "AbortError");
    return {
      ok: false,
      events: [],
      reason: isTimeout
        ? "Firecrawl timed out while scanning that page. Showing labeled sample-data fallback."
        : "Firecrawl could not be reached from the server. Showing labeled sample-data fallback.",
    };
  }
}
