export interface ExtractedEvent {
  title: string;
  date?: string;
  location?: string;
  description: string;
  sourceUrl: string;
}

export interface GeneratedQuest {
  questId: string;
  questTitle: string;
  questHook: string;
  questAction: string;
  estimatedTime: string;
  difficulty: "Chill" | "Breezy" | "Bold";
}

export type ExtractionSource = "firecrawl" | "fallback";

export interface SidequestResponse {
  source: ExtractionSource;
  requestedUrl: string;
  fallbackReason?: string;
  missingApiKey?: boolean;
  quest: GeneratedQuest;
  event: ExtractedEvent;
  otherEvents: ExtractedEvent[];
  extractedAt: string;
}
