"use client";

import { ArrowUpRight, Eye, EyeOff, Plus } from "lucide-react";
import { useState } from "react";
import { CIRCLE_FAUCET, TOKENS } from "@/lib/arc";
import { formatCurrency, formatNumber } from "@/lib/utils";
import type { PortfolioToken } from "@/types";

export function PortfolioCard({
  total,
  tokens,
  connected,
  onConnect,
}: {
  total: number;
  tokens: PortfolioToken[];
  connected: boolean;
  onConnect: () => void;
}) {
  const [visible, setVisible] = useState(true);

  return (
    <section className="panel relative overflow-hidden rounded-2xl p-5 sm:p-6">
      <div className="absolute -right-16 -top-20 size-48 rounded-full bg-emerald-300/[0.06] blur-3xl" />
      <div className="relative flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
            Total portfolio value
            <button
              aria-label="Toggle balance visibility"
              onClick={() => setVisible((value) => !value)}
              className="text-[var(--muted)] transition hover:text-white"
            >
              {visible ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
            </button>
          </div>
          <div className="mt-2 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
            {visible ? formatCurrency(total) : "••••••"}
          </div>
          <div className="mt-2 flex items-center gap-1 text-[11px] text-emerald-300">
            <ArrowUpRight className="size-3" />
            Live on Arc Testnet
          </div>
        </div>
        <button
          onClick={
            connected
              ? () => window.open(CIRCLE_FAUCET, "_blank", "noopener,noreferrer")
              : onConnect
          }
          className="flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[#07110d] transition hover:bg-[var(--accent-strong)]"
        >
          <Plus className="size-3.5" />
          {connected ? "Get test USDC" : "Connect"}
        </button>
      </div>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {tokens.map((token) => (
          <div
            key={token.symbol}
            className="rounded-xl border border-white/[0.07] bg-black/15 p-3.5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className="grid size-8 place-items-center rounded-full text-[10px] font-bold text-white"
                  style={{ background: TOKENS[token.symbol].color }}
                >
                  {token.symbol[0]}
                </div>
                <div>
                  <div className="text-xs font-medium">{token.symbol}</div>
                  <div className="text-[10px] text-[var(--muted)]">{token.name}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-medium">
                  {visible ? formatNumber(token.balance, 2) : "••••"}
                </div>
                <div className="text-[10px] text-[var(--muted)]">
                  {formatCurrency(token.valueUsd)}
                </div>
              </div>
            </div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.05]">
              <div
                className="h-full rounded-full bg-[var(--accent)]"
                style={{ width: `${connected ? token.allocation : 0}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
