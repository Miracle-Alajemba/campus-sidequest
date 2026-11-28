import { describe, expect, it } from "vitest";
import { Keypair } from "@solana/web3.js";
import { generateSidequestFromEvent } from "@/lib/quest-generator";
import {
  buildQuestMemoPayload,
  buildQuestMemoTransaction,
  formatSolanaError,
  getSolanaExplorerTxUrl,
  SOLANA_MEMO_PROGRAM_ID,
} from "@/lib/solana-memo";
import { validatePublicHttpUrl } from "@/lib/url-validator";

describe("validatePublicHttpUrl", () => {
  it("accepts valid public https URLs and normalizes missing protocol", () => {
    expect(validatePublicHttpUrl("https://calendar.mit.edu/")).toEqual({
      valid: true,
      normalizedUrl: "https://calendar.mit.edu/",
    });
    expect(validatePublicHttpUrl("events.stanford.edu")).toEqual({
      valid: true,
      normalizedUrl: "https://events.stanford.edu/",
    });
  });

  it("rejects empty, non-http, and local/private SSRF targets", () => {
    expect(validatePublicHttpUrl("").valid).toBe(false);
    expect(validatePublicHttpUrl("ftp://calendar.mit.edu").valid).toBe(false);
    expect(validatePublicHttpUrl("http://localhost:3000").valid).toBe(false);
    expect(validatePublicHttpUrl("http://127.0.0.1/events").valid).toBe(false);
    expect(validatePublicHttpUrl("http://192.168.1.10/events").valid).toBe(false);
    expect(validatePublicHttpUrl("http://169.254.169.254/latest").valid).toBe(false);
  });
});

describe("generateSidequestFromEvent", () => {
  it("creates a deterministic quest ID and playful mission from an event", () => {
    const quest = generateSidequestFromEvent({
      title: "Observatory Telescope Night",
      date: "Thu 8:30 PM",
      location: "Roof Deck",
      description: "Look at Jupiter with the astronomy club.",
      sourceUrl: "https://calendar.mit.edu/event/1",
    });

    expect(quest.questId).toMatch(/^CSQ-[A-Z0-9]{6}$/);
    expect(quest.questTitle).toContain("Sidequest:");
    expect(quest.questAction).toContain("Roof Deck");
  });
});

describe("solana-memo helpers", () => {
  it("builds a Memo program transaction and devnet explorer link", () => {
    const feePayer = Keypair.generate().publicKey;
    const payload = buildQuestMemoPayload({
      questId: "CSQ-ABC123",
      questTitle: "Sidequest: Observatory Night",
      source: "fallback",
    });
    expect(payload).toBe("campus-sidequest|v1|CSQ-ABC123|Observatory Night|fallback");

    const tx = buildQuestMemoTransaction({
      feePayer,
      recentBlockhash: "11111111111111111111111111111111",
      questId: "CSQ-ABC123",
      questTitle: "Sidequest: Observatory Night",
      source: "firecrawl",
    });

    expect(tx.instructions).toHaveLength(1);
    expect(tx.instructions[0].programId.equals(SOLANA_MEMO_PROGRAM_ID)).toBe(true);
    expect(getSolanaExplorerTxUrl("5abc123")).toBe(
      "https://explorer.solana.com/tx/5abc123?cluster=devnet"
    );
  });

  it("maps wallet rejection and insufficient SOL to clear user messages", () => {
    const rejected = formatSolanaError(new Error("User rejected the request."));
    expect(rejected.title).toBe("Wallet signature cancelled");

    const broke = formatSolanaError(
      new Error("Attempt to debit an account but found no record of a prior credit.")
    );
    expect(broke.title).toBe("Insufficient devnet SOL");
    expect(broke.needsFaucet).toBe(true);
  });
});
