import {
  PublicKey,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js";
import type { ExtractionSource } from "./types";

export const SOLANA_MEMO_PROGRAM_ID = new PublicKey(
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"
);

export const DEVNET_FAUCET_URL = "https://faucet.solana.com/";

export function getSolanaExplorerTxUrl(signature: string): string {
  return `https://explorer.solana.com/tx/${encodeURIComponent(signature)}?cluster=devnet`;
}

export function buildQuestMemoPayload(params: {
  questId: string;
  questTitle: string;
  source: ExtractionSource;
}): string {
  const cleanTitle = params.questTitle
    .replace(/^Sidequest:\s*/i, "")
    .replace(/[|\n\r]/g, " ")
    .trim()
    .slice(0, 72);

  return `campus-sidequest|v1|${params.questId}|${cleanTitle}|${params.source}`;
}

export function buildQuestMemoTransaction(params: {
  feePayer: PublicKey;
  recentBlockhash: string;
  questId: string;
  questTitle: string;
  source: ExtractionSource;
}): Transaction {
  const memoText = buildQuestMemoPayload({
    questId: params.questId,
    questTitle: params.questTitle,
    source: params.source,
  });

  const instruction = new TransactionInstruction({
    programId: SOLANA_MEMO_PROGRAM_ID,
    keys: [
      {
        pubkey: params.feePayer,
        isSigner: true,
        isWritable: false,
      },
    ],
    data: Buffer.from(memoText, "utf8"),
  });

  const tx = new Transaction({
    feePayer: params.feePayer,
    recentBlockhash: params.recentBlockhash,
  });
  tx.add(instruction);
  return tx;
}

export interface FriendlySolanaError {
  title: string;
  message: string;
  needsFaucet?: boolean;
}

export function formatSolanaError(err: unknown): FriendlySolanaError {
  const raw = err instanceof Error ? err.message : String(err ?? "Unknown error");
  const lower = raw.toLowerCase();

  if (
    lower.includes("user rejected") ||
    lower.includes("rejected the request") ||
    lower.includes("cancelled") ||
    lower.includes("canceled")
  ) {
    return {
      title: "Wallet signature cancelled",
      message:
        "You declined the transaction in your wallet. Click again whenever you are ready to record your sidequest.",
    };
  }

  if (
    lower.includes("no record of a prior credit") ||
    lower.includes("insufficient funds") ||
    lower.includes("insufficient lamports") ||
    lower.includes("attempt to debit an account")
  ) {
    return {
      title: "Insufficient devnet SOL",
      message:
        "Your connected wallet needs a tiny bit of free devnet SOL to pay the network fee. Grab some from the Solana devnet faucet and retry.",
      needsFaucet: true,
    };
  }

  if (lower.includes("blockhash") || lower.includes("expired")) {
    return {
      title: "Transaction expired",
      message:
        "The devnet blockhash expired before confirmation. Please try signing again.",
    };
  }

  if (lower.includes("429") || lower.includes("too many requests")) {
    return {
      title: "Devnet RPC rate-limited",
      message:
        "The public Solana devnet RPC is busy right now. Wait a few seconds and try again.",
    };
  }

  return {
    title: "Transaction failed",
    message: raw || "Could not confirm the devnet Memo transaction.",
  };
}
