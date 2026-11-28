"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  Compass,
  Download,
  Flame,
  Loader2,
  Search,
  Sparkles,
} from "lucide-react";
import { QuestCompletionPanel } from "@/components/QuestCompletionPanel";
import { QuestDispatchCard } from "@/components/QuestDispatchCard";
import {
  DEFAULT_SAMPLE_EVENTS_URL,
  QUICK_PICK_URLS,
} from "@/lib/sample-events";
import type { SidequestResponse } from "@/lib/types";

export function CampusSidequestApp() {
  const [urlInput, setUrlInput] = useState(DEFAULT_SAMPLE_EVENTS_URL);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<SidequestResponse | null>(null);

  const fetchSidequest = async (targetUrl: string) => {
    setLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/sidequest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: targetUrl }),
      });

      const data = (await response.json()) as SidequestResponse & {
        error?: string;
      };

      if (!response.ok) {
        setErrorMsg(
          data.error ?? "Could not scan that URL. Check it and try again."
        );
        return;
      }

      setResult(data);
    } catch {
      setErrorMsg(
        "Network error while contacting the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void fetchSidequest(urlInput);
  };

  const handleQuickPick = (url: string) => {
    setUrlInput(url);
    void fetchSidequest(url);
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Header */}
      <header className="mb-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2.5 rounded-full border-2 border-[#141824] bg-white py-1 pl-1.5 pr-3.5 shadow-[2px_2px_0_#141824]">
            <Image
              src="/campus-sidequest-logo.png"
              alt="Campus Sidequest logo"
              width={32}
              height={32}
              className="h-8 w-8 rounded-full object-contain"
              priority
            />
            <span className="font-display text-sm font-bold tracking-tight text-[#141824]">
              Campus Sidequest
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#4A5268]">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#E2E6F0] bg-white px-2.5 py-1">
              <Flame className="h-3.5 w-3.5 text-[#EA580C]" />
              Firecrawl
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#E2E6F0] bg-white px-2.5 py-1">
              <Sparkles className="h-3.5 w-3.5 text-[#7C3AED]" />
              Solana Devnet
            </span>
            <a
              href="/campus-sidequest-logo.png"
              download="campus-sidequest-logo.png"
              className="inline-flex items-center gap-1 rounded-full border border-[#141824] bg-white px-2.5 py-1 text-xs font-bold text-[#141824] transition-colors hover:bg-[#EEF2FF]"
            >
              <Download className="h-3.5 w-3.5 text-[#4F46E5]" />
              Download logo
            </a>
          </div>
        </div>

        <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-[#141824] sm:text-5xl">
          Turn any campus calendar into one{" "}
          <span className="underline decoration-[#4F46E5] decoration-4 underline-offset-4">
            on-chain sidequest
          </span>
          .
        </h1>

        <p className="max-w-2xl text-sm leading-relaxed text-[#4A5268] sm:text-base">
          Paste a public university events page. Firecrawl extracts real campus
          happenings on the server, turns one into a quick IRL mission, and lets
          you stamp completion on Solana devnet.
        </p>
      </header>

      {/* URL Input Card */}
      <section
        aria-label="Campus events URL scanner"
        className="mb-8 rounded-2xl border-2 border-[#141824] bg-white p-5 sm:p-6 shadow-[4px_4px_0_#141824]"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="events-url-input"
              className="block text-xs font-bold uppercase tracking-wider text-[#141824]"
            >
              Public Campus Events Page URL
            </label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  id="events-url-input"
                  type="url"
                  inputMode="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://calendar.mit.edu/"
                  required
                  className="w-full rounded-xl border-2 border-[#141824] bg-[#F7F8FA] py-3 pl-10 pr-4 font-mono text-sm text-[#141824] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border-2 border-[#141824] bg-[#4F46E5] px-6 py-3 text-sm font-bold text-white shadow-[3px_3px_0_#141824] transition-transform hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Scanning...
                  </>
                ) : (
                  <>
                    <Compass className="h-4 w-4" />
                    Find a sidequest
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick-pick campus calendars */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#4A5268]">
              Try a campus page:
            </span>
            {QUICK_PICK_URLS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                disabled={loading}
                onClick={() => handleQuickPick(preset.url)}
                className="rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#141824] transition-colors hover:border-[#141824] hover:bg-[#EEF2FF] disabled:opacity-50"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </form>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border-2 border-[#DC2626] bg-[#FEF2F2] p-3.5 text-xs font-medium text-[#991B1B]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
            <span>{errorMsg}</span>
          </div>
        )}
      </section>

      {/* Results: Quest Dispatch + Solana Completion */}
      {result ? (
        <div className="space-y-6">
          <QuestDispatchCard data={result} />
          <QuestCompletionPanel
            quest={result.quest}
            source={result.source}
          />
        </div>
      ) : (
        <section className="rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-white/70 p-8 text-center">
          <p className="font-display text-lg font-bold text-[#141824]">
            Ready for a campus detour?
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#4A5268]">
            Click <strong>Find a sidequest</strong> above to extract events from
            the pre-filled calendar and mint your completion memo on Solana
            devnet.
          </p>
        </section>
      )}

      {/* Footer */}
      <footer className="mt-10 border-t border-[#E2E6F0] pt-5 text-center text-xs text-[#64748B]">
        One URL → One Sidequest → One Solana Devnet Memo. No accounts, no
        database, no private keys.
      </footer>
    </main>
  );
}
