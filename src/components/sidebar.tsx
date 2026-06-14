"use client";

import {
  ArrowLeftRight,
  Bot,
  CircleHelp,
  LayoutDashboard,
  Settings,
  WalletCards,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { cn } from "@/lib/utils";

const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "agent", label: "AI Agent", icon: Bot },
  { id: "swap", label: "Swap", icon: ArrowLeftRight },
  { id: "assets", label: "Assets", icon: WalletCards },
];

export function Sidebar({
  active,
  onChange,
  mobile = false,
}: {
  active: string;
  onChange: (value: string) => void;
  mobile?: boolean;
}) {
  return (
    <aside
      className={cn(
        "w-[230px] shrink-0 border-r border-white/[0.07] bg-black/10 px-4 py-6",
        mobile ? "flex h-[calc(100vh-70px)] flex-col border-r-0" : "hidden lg:flex lg:flex-col",
      )}
    >
      <div className={cn("px-2", mobile && "hidden")}>
        <Brand />
      </div>
      <nav className="mt-10 space-y-1">
        {navigation.map((item) => (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition",
              active === item.id
                ? "border border-emerald-300/10 bg-emerald-300/[0.09] text-white"
                : "border border-transparent text-[var(--muted)] hover:bg-white/[0.035] hover:text-white",
            )}
          >
            <item.icon
              className={cn("size-4", active === item.id && "text-[var(--accent)]")}
            />
            {item.label}
          </button>
        ))}
      </nav>
      <div className="mt-auto space-y-1">
        <a
          href="https://docs.arc.io"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-[var(--muted)] transition hover:bg-white/[0.035] hover:text-white"
        >
          <CircleHelp className="size-4" />
          Arc docs
        </a>
        <button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-[var(--muted)] transition hover:bg-white/[0.035] hover:text-white">
          <Settings className="size-4" />
          Settings
        </button>
        <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
          <div className="flex items-center gap-2 text-[11px] text-emerald-200">
            <span className="size-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_#8ef2c8]" />
            Arc Testnet
          </div>
          <p className="mt-2 text-[10px] leading-4 text-[var(--muted)]">
            Chain 5042002 · USDC gas
          </p>
        </div>
      </div>
    </aside>
  );
}
