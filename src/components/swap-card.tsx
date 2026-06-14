"use client";

import { ArrowDown, Check, ChevronDown, Info, LoaderCircle, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { TOKENS, type TokenSymbol } from "@/lib/arc";
import { cn, formatNumber } from "@/lib/utils";
import type { SwapDraft, SwapEstimateView } from "@/types";

export function SwapCard({
  draft,
  onDraftChange,
  estimate,
  balance,
  connected,
  liveSwapEnabled,
  estimating,
  swapping,
  onEstimate,
  onSwap,
  onConnect,
}: {
  draft: SwapDraft;
  onDraftChange: (draft: SwapDraft) => void;
  estimate: SwapEstimateView | null;
  balance: number;
  connected: boolean;
  liveSwapEnabled: boolean;
  estimating: boolean;
  swapping: boolean;
  onEstimate: () => void;
  onSwap: () => void;
  onConnect: () => void;
}) {
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      if (Number(draft.amount) > 0) onEstimate();
    }, 550);
    return () => window.clearTimeout(timeout);
  }, [draft.amount, draft.tokenIn, draft.tokenOut, onEstimate]);

  function flip() {
    onDraftChange({
      tokenIn: draft.tokenOut,
      tokenOut: draft.tokenIn,
      amount: "",
    });
  }

  const canSwap =
    connected && Number(draft.amount) > 0 && Number(draft.amount) <= balance && estimate;

  return (
    <>
      <section className="panel rounded-2xl p-5">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-sm font-semibold">Stablecoin swap</h2>
            <p className="mt-1 text-[10px] text-[var(--muted)]">Powered by Circle App Kit</p>
          </div>
          <div
            className={cn(
              "rounded-full border px-2 py-1 text-[9px]",
              liveSwapEnabled
                ? "border-emerald-300/20 bg-emerald-300/[0.07] text-emerald-200"
                : "border-amber-300/15 bg-amber-300/[0.06] text-amber-200",
            )}
          >
            {liveSwapEnabled ? "Live quote" : "Preview mode"}
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-white/[0.07] bg-black/15 p-4">
          <div className="flex items-center justify-between text-[10px] text-[var(--muted)]">
            <span>You pay</span>
            <button
              onClick={() =>
                onDraftChange({ ...draft, amount: Math.max(0, balance - 0.05).toFixed(2) })
              }
              className="transition hover:text-white"
            >
              Balance: {formatNumber(balance, 2)}
            </button>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <input
              inputMode="decimal"
              value={draft.amount}
              onChange={(event) =>
                onDraftChange({
                  ...draft,
                  amount: event.target.value.replace(/[^0-9.]/g, ""),
                })
              }
              placeholder="0.00"
              className="min-w-0 flex-1 bg-transparent text-2xl font-medium outline-none placeholder:text-white/15"
            />
            <TokenPill symbol={draft.tokenIn} />
          </div>
        </div>

        <div className="relative h-3">
          <button
            aria-label="Flip tokens"
            onClick={flip}
            className="absolute left-1/2 top-1/2 z-10 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-xl border-4 border-[#101719] bg-[#1b2728] text-[var(--accent)] transition hover:rotate-180"
          >
            <ArrowDown className="size-3.5" />
          </button>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-black/15 p-4">
          <div className="text-[10px] text-[var(--muted)]">You receive</div>
          <div className="mt-3 flex items-center gap-3">
            <div className="min-w-0 flex-1 text-2xl font-medium">
              {estimating ? (
                <LoaderCircle className="size-5 animate-spin text-[var(--muted)]" />
              ) : (
                estimate?.amountOut || "0.00"
              )}
            </div>
            <TokenPill symbol={draft.tokenOut} />
          </div>
        </div>

        {estimate && (
          <div className="mt-4 space-y-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-[10px]">
            <QuoteRow
              label="Rate"
              value={`1 ${draft.tokenIn} = ${estimate.rate} ${draft.tokenOut}`}
            />
            <QuoteRow
              label="Minimum received"
              value={`${estimate.minimumReceived} ${draft.tokenOut}`}
            />
            <QuoteRow label="Slippage" value={`${estimate.slippage}%`} />
            <QuoteRow
              label="Est. network fee"
              value={`${estimate.gasFee} USDC`}
              icon
            />
          </div>
        )}

        <button
          disabled={Boolean(connected && !canSwap)}
          onClick={() => {
            if (!connected) onConnect();
            else setConfirming(true);
          }}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-xs font-semibold text-[#06100c] transition hover:bg-[var(--accent-strong)] disabled:cursor-not-allowed disabled:opacity-35"
        >
          {estimating && <RefreshCw className="size-3 animate-spin" />}
          {!connected
            ? "Connect wallet"
            : Number(draft.amount) > balance
              ? `Insufficient ${draft.tokenIn}`
              : "Review swap"}
        </button>
      </section>

      {confirming && estimate && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="panel w-full max-w-sm rounded-2xl p-6">
            <div className="mx-auto grid size-11 place-items-center rounded-full bg-emerald-300/10">
              <Check className="size-5 text-[var(--accent)]" />
            </div>
            <h3 className="mt-4 text-center text-lg font-semibold">Confirm swap</h3>
            <p className="mt-1 text-center text-[11px] text-[var(--muted)]">
              Your wallet will ask you to approve and sign.
            </p>
            <div className="my-5 rounded-xl border border-white/[0.07] bg-black/20 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">{draft.amount} {draft.tokenIn}</span>
                <ArrowDown className="size-4 text-[var(--muted)]" />
                <span className="text-sm">{estimate.amountOut} {draft.tokenOut}</span>
              </div>
              <div className="mt-4 border-t border-white/[0.06] pt-3">
                <QuoteRow label="Slippage limit" value={`${estimate.slippage}%`} />
              </div>
            </div>
            {!liveSwapEnabled && (
              <div className="mb-4 flex gap-2 rounded-xl border border-amber-300/15 bg-amber-300/[0.05] p-3 text-[10px] leading-4 text-amber-100/80">
                <Info className="mt-0.5 size-3.5 shrink-0" />
                Add a Circle Kit Key to execute this preview as a live swap.
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setConfirming(false)}
                className="rounded-xl border border-white/10 px-4 py-3 text-xs"
              >
                Cancel
              </button>
              <button
                disabled={swapping || !liveSwapEnabled}
                onClick={async () => {
                  await onSwap();
                  setConfirming(false);
                }}
                className="flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-xs font-semibold text-[#06100c] disabled:opacity-40"
              >
                {swapping && <LoaderCircle className="size-3.5 animate-spin" />}
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function TokenPill({ symbol }: { symbol: TokenSymbol }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.045] px-2.5 py-2">
      <span
        className="grid size-5 place-items-center rounded-full text-[8px] font-bold"
        style={{ background: TOKENS[symbol].color }}
      >
        {symbol[0]}
      </span>
      <span className="text-xs font-medium">{symbol}</span>
      <ChevronDown className="size-3 text-[var(--muted)]" />
    </div>
  );
}

function QuoteRow({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-[10px]">
      <span className="flex items-center gap-1 text-[var(--muted)]">
        {label}
        {icon && <Info className="size-2.5" />}
      </span>
      <span className="text-right text-white/80">{value}</span>
    </div>
  );
}
