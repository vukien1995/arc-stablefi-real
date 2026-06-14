"use client";

import { ChevronDown, Wallet } from "lucide-react";
import { useAppKit } from "@reown/appkit/react";
import { useAccount, useChainId, useSwitchChain } from "wagmi";
import { ARC_CHAIN_ID } from "@/lib/arc";
import { compactAddress } from "@/lib/utils";

export function WalletButton() {
  const { open } = useAppKit();
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChain } = useSwitchChain();

  if (isConnected && chainId !== ARC_CHAIN_ID) {
    return (
      <button
        onClick={() => switchChain({ chainId: ARC_CHAIN_ID })}
        className="flex items-center gap-2 rounded-xl border border-amber-300/25 bg-amber-300/10 px-4 py-2.5 text-xs font-medium text-amber-200"
      >
        Switch to Arc
      </button>
    );
  }

  return (
    <button
      onClick={() => open()}
      className="group flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.045] px-3.5 py-2.5 text-xs font-medium transition hover:border-emerald-300/25 hover:bg-emerald-300/[0.07]"
    >
      <span className="grid size-6 place-items-center rounded-lg bg-emerald-300/10">
        <Wallet className="size-3.5 text-[var(--accent)]" />
      </span>
      {isConnected ? compactAddress(address) : "Connect wallet"}
      <ChevronDown className="size-3 text-[var(--muted)]" />
    </button>
  );
}
