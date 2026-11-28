"use client";

import { useCallback, useEffect, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  ShieldCheck,
  Sparkles,
  Wallet,
  AlertTriangle,
} from "lucide-react";
import {
  buildQuestMemoPayload,
  buildQuestMemoTransaction,
  DEVNET_FAUCET_URL,
  formatSolanaError,
  getSolanaExplorerTxUrl,
  type FriendlySolanaError,
} from "@/lib/solana-memo";
import type { ExtractionSource, GeneratedQuest } from "@/lib/types";

type TxStatus = "idle" | "signing" | "confirming" | "confirmed" | "error";

interface QuestCompletionPanelProps {
  quest: GeneratedQuest;
  source: ExtractionSource;
}

export function QuestCompletionPanel({
  quest,
  source,
}: QuestCompletionPanelProps) {
  const { connection } = useConnection();
  const { publicKey, sendTransaction, connected } = useWallet();

  const [status, setStatus] = useState<TxStatus>("idle");
  const [signature, setSignature] = useState<string | null>(null);
  const [errorInfo, setErrorInfo] = useState<FriendlySolanaError | null>(null);
  const [balanceSol, setBalanceSol] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset completion state when a new quest is generated
  useEffect(() => {
    setStatus("idle");
    setSignature(null);
    setErrorInfo(null);
  }, [quest.questId]);

  const refreshBalance = useCallback(async () => {
    if (!publicKey) {
      setBalanceSol(null);
      return;
    }
    try {
      const lamports = await connection.getBalance(publicKey, "confirmed");
      setBalanceSol(lamports / LAMPORTS_PER_SOL);
    } catch {
      setBalanceSol(null);
    }
  }, [connection, publicKey]);

  useEffect(() => {
    void refreshBalance();
  }, [refreshBalance]);

  const memoPreview = buildQuestMemoPayload({
    questId: quest.questId,
    questTitle: quest.questTitle,
    source,
  });

  const handleCompleteOnChain = async () => {
    if (!publicKey || !connected) return;

    setStatus("signing");
    setErrorInfo(null);
    setSignature(null);

    try {
      const lamports = await connection.getBalance(publicKey, "confirmed");
      setBalanceSol(lamports / LAMPORTS_PER_SOL);
      if (lamports < 5000) {
        setStatus("error");
        setErrorInfo({
          title: "Insufficient devnet SOL",
          message:
            "Your wallet has 0 devnet SOL. Request free test SOL from the Solana devnet faucet, then click again.",
          needsFaucet: true,
        });
        return;
      }

      const { blockhash, lastValidBlockHeight } =
        await connection.getLatestBlockhash("confirmed");

      const tx = buildQuestMemoTransaction({
        feePayer: publicKey,
        recentBlockhash: blockhash,
        questId: quest.questId,
        questTitle: quest.questTitle,
        source,
      });

      const txSig = await sendTransaction(tx, connection);
      setSignature(txSig);
      setStatus("confirming");

      const confirmation = await connection.confirmTransaction(
        {
          signature: txSig,
          blockhash,
          lastValidBlockHeight,
        },
        "confirmed"
      );

      if (confirmation.value.err) {
        setStatus("error");
        setErrorInfo({
          title: "Transaction failed on-chain",
          message: `Solana devnet rejected the transaction: ${JSON.stringify(
            confirmation.value.err
          )}`,
        });
        return;
      }

      setStatus("confirmed");
      void refreshBalance();
    } catch (err) {
      setStatus("error");
      setErrorInfo(formatSolanaError(err));
    }
  };

  return (
    <section
      aria-label="Solana devnet quest completion"
      className="rounded-2xl border-2 border-[#141824] bg-white p-5 sm:p-6 shadow-[4px_4px_0_#141824]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-[#E2E6F0] pb-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#141824] bg-[#EDE9FE] text-[#6D28D9]">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-base font-bold text-[#141824]">
              Record Completion on Solana
            </h3>
            <p className="text-xs text-[#4A5268]">
              Devnet only · Real wallet-signed Memo transaction
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C4B5FD] bg-[#F5F3FF] px-3 py-1 font-mono text-xs font-semibold text-[#6D28D9]">
          <span className="h-2 w-2 rounded-full bg-[#7C3AED]" />
          DEVNET
        </span>
      </div>

      <div className="mt-4 space-y-4">
        <div className="rounded-xl border border-[#E2E6F0] bg-[#F7F8FA] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4A5268]">
              On-chain Memo payload
            </span>
            <span className="font-mono text-[11px] text-[#6D28D9]">
              MemoSq4...fcHr
            </span>
          </div>
          <p className="mt-1 break-all font-mono text-xs text-[#141824]">
            {memoPreview}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            {mounted ? (
              <WalletMultiButton className="csq-wallet-btn" />
            ) : (
              <div className="h-11 w-44 animate-pulse rounded-xl bg-[#E2E6F0]" />
            )}

            {connected && balanceSol !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E6F0] bg-[#F7F8FA] px-2.5 py-1.5 font-mono text-xs text-[#141824]">
                <Wallet className="h-3.5 w-3.5 text-[#4A5268]" />
                {balanceSol.toFixed(4)} SOL
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleCompleteOnChain}
            disabled={
              !connected || status === "signing" || status === "confirming"
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#141824] bg-[#7C3AED] px-5 py-2.5 text-sm font-bold text-white shadow-[3px_3px_0_#141824] transition-transform hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
          >
            {status === "signing" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Approve in wallet...
              </>
            ) : status === "confirming" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Confirming on devnet...
              </>
            ) : status === "confirmed" ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Completed! Stamp Again
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Complete &amp; Stamp on Devnet
              </>
            )}
          </button>
        </div>

        {!connected && (
          <p className="text-xs text-[#4A5268]">
            Connect a Solana wallet (Phantom, Solflare, etc.) switched to{" "}
            <strong className="font-semibold text-[#141824]">Devnet</strong>. No
            seed phrases or private keys are ever requested. Need test SOL?{" "}
            <a
              href={DEVNET_FAUCET_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#4F46E5] underline underline-offset-2 hover:text-[#3730A3]"
            >
              Solana Devnet Faucet
            </a>
            .
          </p>
        )}

        {status === "confirming" && signature && (
          <div className="rounded-xl border-2 border-[#C4B5FD] bg-[#F5F3FF] p-3.5 text-xs text-[#4C1D95]">
            <p className="font-semibold">
              Transaction submitted — waiting for devnet confirmation...
            </p>
            <p className="mt-1 break-all font-mono text-[11px]">
              Signature: {signature}
            </p>
          </div>
        )}

        {status === "confirmed" && signature && (
          <div className="rounded-xl border-2 border-[#059669] bg-[#ECFDF5] p-4 text-[#065F46]">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="text-sm font-bold">
                  Sidequest stamped on Solana Devnet!
                </p>
                <p className="break-all font-mono text-xs text-[#047857]">
                  Tx: {signature}
                </p>
                <a
                  href={getSolanaExplorerTxUrl(signature)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#059669] bg-white px-3 py-1.5 text-xs font-bold text-[#065F46] hover:bg-[#D1FAE5]"
                >
                  View on Solana Explorer (Devnet)
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        )}

        {status === "error" && errorInfo && (
          <div className="rounded-xl border-2 border-[#DC2626] bg-[#FEF2F2] p-4 text-[#991B1B]">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" />
              <div className="space-y-1.5 text-xs">
                <p className="text-sm font-bold">{errorInfo.title}</p>
                <p>{errorInfo.message}</p>
                {errorInfo.needsFaucet && (
                  <a
                    href={DEVNET_FAUCET_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-[#991B1B] underline underline-offset-2"
                  >
                    Open Solana Devnet Faucet
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
