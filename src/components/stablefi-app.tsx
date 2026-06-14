"use client";

import { Bell, Menu, ShieldCheck, X } from "lucide-react";
import { useCallback, useState } from "react";
import { useAppKit } from "@reown/appkit/react";
import { ActivityList } from "@/components/activity-list";
import { AgentChat } from "@/components/agent-chat";
import { Brand } from "@/components/brand";
import { PortfolioCard } from "@/components/portfolio-card";
import { Sidebar } from "@/components/sidebar";
import { SwapCard } from "@/components/swap-card";
import { WalletButton } from "@/components/wallet-button";
import { useArcActivity } from "@/hooks/use-arc-activity";
import { usePortfolio } from "@/hooks/use-portfolio";
import { useSwap } from "@/hooks/use-swap";
import type { SwapDraft } from "@/types";

export function StableFiApp() {
  const { open } = useAppKit();
  const [active, setActive] = useState("overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [draft, setDraft] = useState<SwapDraft>({
    tokenIn: "USDC",
    tokenOut: "EURC",
    amount: "50",
  });
  const portfolio = usePortfolio();
  const activity = useArcActivity();
  const swap = useSwap(() => {
    portfolio.refetch();
    setDraft((value) => ({ ...value, amount: "" }));
  });
  const { estimateSwap, executeSwap } = swap;

  const estimateCurrent = useCallback(
    () => estimateSwap(draft),
    [draft, estimateSwap],
  );

  function openSwap(nextDraft: SwapDraft) {
    setDraft(nextDraft);
    setActive("swap");
    window.setTimeout(() => {
      document.getElementById("swap-panel")?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  }

  const pageTitle =
    active === "agent"
      ? "AI Agent"
      : active === "swap"
        ? "Stablecoin Swap"
        : active === "assets"
          ? "Your Assets"
          : "Good morning";

  return (
    <main className="flex min-h-screen">
      <Sidebar active={active} onChange={setActive} />
      {mobileNav && (
        <div className="fixed inset-0 z-40 flex bg-black/75 backdrop-blur-sm lg:hidden">
          <div className="w-[250px] bg-[#090e10]">
            <div className="flex items-center justify-between px-6 pt-6">
              <Brand />
              <button onClick={() => setMobileNav(false)}>
                <X className="size-4" />
              </button>
            </div>
            <div onClick={() => setMobileNav(false)}>
              <Sidebar active={active} onChange={setActive} mobile />
            </div>
          </div>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-white/[0.07] bg-[#080c0e]/85 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileNav(true)}
              className="grid size-9 place-items-center rounded-xl border border-white/[0.08] lg:hidden"
            >
              <Menu className="size-4" />
            </button>
            <div>
              <h1 className="text-sm font-semibold sm:text-base">{pageTitle}</h1>
              <p className="hidden text-[10px] text-[var(--muted)] sm:block">
                Manage stablecoins with live on-chain intelligence.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="relative hidden size-9 place-items-center rounded-xl border border-white/[0.08] text-[var(--muted)] sm:grid">
              <Bell className="size-3.5" />
              <span className="absolute right-2 top-2 size-1.5 rounded-full bg-[var(--accent)]" />
            </button>
            <WalletButton />
          </div>
        </header>

        <div className="mx-auto max-w-[1400px] p-4 sm:p-7">
          {!process.env.NEXT_PUBLIC_REOWN_PROJECT_ID && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-300/15 bg-amber-300/[0.05] px-4 py-3 text-[10px] text-amber-100/80">
              <ShieldCheck className="size-3.5 shrink-0" />
              Demo configuration detected. Add your Reown Project ID in `.env.local` before connecting a wallet.
            </div>
          )}

          <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,.85fr)]">
            <div className="space-y-4">
              {(active === "overview" || active === "assets") && (
                <PortfolioCard
                  total={portfolio.totalValue}
                  tokens={portfolio.tokens}
                  connected={portfolio.isConnected}
                  onConnect={() => open()}
                />
              )}
              {(active === "overview" || active === "agent") && (
                <AgentChat
                  connected={portfolio.isConnected}
                  usdcBalance={portfolio.usdcBalance}
                  eurcBalance={portfolio.eurcBalance}
                  totalValue={portfolio.totalValue}
                  onConnect={() => open()}
                  onDraft={openSwap}
                  getEstimate={estimateSwap}
                />
              )}
              {active === "assets" && (
                <ActivityList
                  items={activity.items}
                  loading={activity.isLoading}
                  connected={portfolio.isConnected}
                  explorer={activity.explorer}
                />
              )}
            </div>

            <div className="space-y-4">
              <div id="swap-panel">
                <SwapCard
                  draft={draft}
                  onDraftChange={setDraft}
                  estimate={swap.estimate}
                  balance={
                    draft.tokenIn === "USDC"
                      ? portfolio.usdcBalance
                      : portfolio.eurcBalance
                  }
                  connected={portfolio.isConnected}
                  liveSwapEnabled={swap.liveSwapEnabled}
                  estimating={swap.isEstimating}
                  swapping={swap.isSwapping}
                  onEstimate={estimateCurrent}
                  onSwap={() => executeSwap(draft)}
                  onConnect={() => open()}
                />
              </div>
              {active !== "assets" && (
                <ActivityList
                  items={activity.items.slice(0, 4)}
                  loading={activity.isLoading}
                  connected={portfolio.isConnected}
                  explorer={activity.explorer}
                />
              )}
              <div className="rounded-2xl border border-emerald-300/10 bg-emerald-300/[0.035] p-4">
                <div className="flex gap-3">
                  <div className="grid size-8 shrink-0 place-items-center rounded-xl bg-emerald-300/10">
                    <ShieldCheck className="size-4 text-[var(--accent)]" />
                  </div>
                  <div>
                    <h3 className="text-xs font-medium">Non-custodial by design</h3>
                    <p className="mt-1 text-[10px] leading-4 text-[var(--muted)]">
                      StableFi reads public chain data. Your connected wallet remains the only transaction signer.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
