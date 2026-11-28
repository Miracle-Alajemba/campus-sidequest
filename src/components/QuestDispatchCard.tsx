"use client";

import {
  Calendar,
  Clock,
  Compass,
  ExternalLink,
  Flame,
  Info,
  MapPin,
  Sparkles,
} from "lucide-react";
import type { SidequestResponse } from "@/lib/types";

interface QuestDispatchCardProps {
  data: SidequestResponse;
}

export function QuestDispatchCard({ data }: QuestDispatchCardProps) {
  const { quest, event, otherEvents, source, fallbackReason, missingApiKey } =
    data;
  const isLive = source === "firecrawl";

  return (
    <div className="space-y-4">
      {/* Transparent Extraction Status Banner */}
      <div
        role="status"
        className={`rounded-2xl border-2 border-[#141824] p-4 shadow-[3px_3px_0_#141824] ${
          isLive
            ? "bg-[#ECFDF5] text-[#065F46]"
            : "bg-[#FFFBEB] text-[#92400E]"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold ${
                isLive
                  ? "border-[#059669] bg-white text-[#059669]"
                  : "border-[#D97706] bg-white text-[#B45309]"
              }`}
            >
              {isLive ? (
                <>
                  <Flame className="h-3.5 w-3.5" />
                  LIVE FIRECRAWL EXTRACTION
                </>
              ) : (
                <>
                  <Info className="h-3.5 w-3.5" />
                  SAMPLE-DATA FALLBACK
                </>
              )}
            </span>
            <span className="text-xs font-medium">
              {isLive
                ? "Events extracted live from the URL below."
                : "Not live crawl data — showing labeled sample events."}
            </span>
          </div>
        </div>

        {!isLive && fallbackReason && (
          <p className="mt-2 text-xs leading-relaxed">
            <strong>Why fallback was used:</strong> {fallbackReason}
            {missingApiKey && (
              <>
                {" "}
                To enable live crawling, set{" "}
                <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[11px]">
                  FIRECRAWL_API_KEY
                </code>{" "}
                in{" "}
                <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[11px]">
                  .env.local
                </code>{" "}
                (server-side only) and restart the server.
              </>
            )}
          </p>
        )}
      </div>

      {/* Main Two-Part Quest Dispatch Card */}
      <article className="overflow-hidden rounded-2xl border-2 border-[#141824] bg-white shadow-[6px_6px_0_#141824]">
        {/* Top Half: Playful Generated Sidequest */}
        <div className="bg-gradient-to-br from-[#EEF2FF] via-white to-[#F5F3FF] p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#141824] bg-[#4F46E5] px-3 py-1 text-xs font-bold text-white">
                <Sparkles className="h-3.5 w-3.5" />
                GENERATED SIDEQUEST
              </span>
              <span className="rounded-lg border border-[#C7D2FE] bg-white px-2.5 py-1 font-mono text-xs font-semibold text-[#3730A3]">
                {quest.questId}
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-[#4A5268]">
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#E2E6F0] bg-white px-2.5 py-1">
                <Clock className="h-3.5 w-3.5 text-[#4F46E5]" />
                {quest.estimatedTime}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#E2E6F0] bg-white px-2.5 py-1">
                <Compass className="h-3.5 w-3.5 text-[#4F46E5]" />
                {quest.difficulty}
              </span>
            </div>
          </div>

          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
            {quest.questHook}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#141824] sm:text-3xl">
            {quest.questTitle}
          </h2>

          <div className="mt-4 rounded-xl border-2 border-[#141824] bg-white p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A5268]">
              Your Mission
            </p>
            <p className="mt-1 text-sm font-medium leading-relaxed text-[#141824] sm:text-base">
              {quest.questAction}
            </p>
          </div>
        </div>

        {/* Perforated Divider */}
        <div className="relative flex items-center border-y-2 border-dashed border-[#141824] bg-[#F7F8FA] px-5 py-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#4A5268]">
            Based on {isLive ? "Live Extracted Event" : "Sample Fallback Event"}
          </span>
        </div>

        {/* Bottom Half: Original Source Event (Strictly Separated) */}
        <div className="bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-block rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#475569]">
                ORIGINAL SOURCE EVENT
              </span>
              <h3 className="mt-2 font-display text-lg font-bold text-[#141824]">
                {event.title}
              </h3>
            </div>

            <a
              href={event.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border-2 border-[#141824] bg-[#F7F8FA] px-3.5 py-2 text-xs font-bold text-[#141824] transition-colors hover:bg-[#EEF2FF]"
            >
              Open Source Link
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {(event.date || event.location) && (
            <div className="mt-3 flex flex-wrap gap-3 text-xs font-medium text-[#4A5268]">
              {event.date && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#4F46E5]" />
                  {event.date}
                </span>
              )}
              {event.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#4F46E5]" />
                  {event.location}
                </span>
              )}
            </div>
          )}

          <p className="mt-3 text-sm leading-relaxed text-[#4A5268]">
            {event.description}
          </p>

          <p className="mt-3 break-all font-mono text-[11px] text-[#64748B]">
            Source: {event.sourceUrl}
          </p>
        </div>
      </article>

      {/* Other Extracted Events Context */}
      {otherEvents.length > 0 && (
        <div className="rounded-2xl border-2 border-[#E2E6F0] bg-white/90 p-4 sm:p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#4A5268]">
            Also spotted on this calendar ({otherEvents.length})
          </p>
          <ul className="mt-3 divide-y divide-[#E2E6F0]">
            {otherEvents.map((item, idx) => (
              <li
                key={`${item.title}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#141824]">
                    {item.title}
                  </p>
                  {(item.date || item.location) && (
                    <p className="truncate text-xs text-[#4A5268]">
                      {[item.date, item.location].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>
                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:underline"
                >
                  Source
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
