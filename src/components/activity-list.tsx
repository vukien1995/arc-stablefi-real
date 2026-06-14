"use client";

import { ArrowDownLeft, ArrowUpRight, ExternalLink, LoaderCircle } from "lucide-react";
import { timeAgo } from "@/lib/utils";
import type { ActivityItem } from "@/types";

export function ActivityList({
  items,
  loading,
  connected,
  explorer,
}: {
  items: ActivityItem[];
  loading: boolean;
  connected: boolean;
  explorer: string;
}) {
  return (
    <section className="panel rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold">Recent activity</h2>
          <p className="mt-1 text-[10px] text-[var(--muted)]">Verified on-chain transfers</p>
        </div>
        <a
          href={explorer}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1 text-[10px] text-[var(--muted)] transition hover:text-white"
        >
          Explorer <ExternalLink className="size-3" />
        </a>
      </div>
      <div className="mt-4 space-y-1">
        {loading && (
          <div className="grid min-h-40 place-items-center text-[var(--muted)]">
            <LoaderCircle className="size-5 animate-spin" />
          </div>
        )}
        {!loading && !connected && (
          <EmptyActivity text="Connect a wallet to load Arc activity." />
        )}
        {!loading && connected && items.length === 0 && (
          <EmptyActivity text="No recent stablecoin transfers found." />
        )}
        {!loading &&
          items.map((item) => (
            <a
              key={`${item.hash}-${item.title}`}
              href={`${explorer}/tx/${item.hash}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-xl px-2 py-3 transition hover:bg-white/[0.035]"
            >
              <div className="flex items-center gap-3">
                <div className="grid size-9 place-items-center rounded-xl border border-white/[0.07] bg-white/[0.035]">
                  {item.type === "receive" ? (
                    <ArrowDownLeft className="size-4 text-[var(--accent)]" />
                  ) : (
                    <ArrowUpRight className="size-4 text-sky-300" />
                  )}
                </div>
                <div>
                  <div className="text-xs font-medium">{item.title}</div>
                  <div className="mt-1 text-[10px] text-[var(--muted)]">
                    {item.subtitle} · {timeAgo(item.timestamp)}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-medium">{item.amount}</div>
                <div className="mt-1 text-[9px] capitalize text-emerald-300">{item.status}</div>
              </div>
            </a>
          ))}
      </div>
    </section>
  );
}

function EmptyActivity({ text }: { text: string }) {
  return (
    <div className="grid min-h-40 place-items-center rounded-xl border border-dashed border-white/[0.08] text-center">
      <p className="max-w-48 text-[11px] leading-5 text-[var(--muted)]">{text}</p>
    </div>
  );
}
