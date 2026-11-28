import { NextResponse } from "next/server";
import { extractEventsWithFirecrawl } from "@/lib/firecrawl";
import { generateSidequestFromEvent } from "@/lib/quest-generator";
import { getSampleFallbackEvents } from "@/lib/sample-events";
import type { SidequestResponse } from "@/lib/types";
import { validatePublicHttpUrl } from "@/lib/url-validator";

export async function POST(request: Request) {
  let body: { url?: unknown };
  try {
    body = (await request.json()) as { url?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const rawUrl = typeof body.url === "string" ? body.url : "";
  const validation = validatePublicHttpUrl(rawUrl);

  if (!validation.valid || !validation.normalizedUrl) {
    return NextResponse.json(
      { error: validation.error ?? "Invalid URL." },
      { status: 400 }
    );
  }

  const requestedUrl = validation.normalizedUrl;
  const extraction = await extractEventsWithFirecrawl(requestedUrl);

  if (extraction.ok && extraction.events.length > 0) {
    const [featuredEvent, ...otherEvents] = extraction.events;
    const quest = generateSidequestFromEvent(featuredEvent);

    const response: SidequestResponse = {
      source: "firecrawl",
      requestedUrl,
      quest,
      event: featuredEvent,
      otherEvents,
      extractedAt: new Date().toISOString(),
    };
    return NextResponse.json(response);
  }

  const fallbackEvents = getSampleFallbackEvents(requestedUrl);
  const [featuredFallback, ...otherFallback] = fallbackEvents;
  const quest = generateSidequestFromEvent(featuredFallback);

  const response: SidequestResponse = {
    source: "fallback",
    requestedUrl,
    fallbackReason:
      extraction.reason ??
      "Firecrawl returned no events. Showing labeled sample-data fallback.",
    missingApiKey: extraction.missingApiKey,
    quest,
    event: featuredFallback,
    otherEvents: otherFallback,
    extractedAt: new Date().toISOString(),
  };

  return NextResponse.json(response);
}
