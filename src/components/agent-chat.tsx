"use client";

import { Bot, CornerDownLeft, LoaderCircle, Send, Sparkles, User } from "lucide-react";
import { useState } from "react";
import type { AgentIntent, SwapDraft, SwapEstimateView } from "@/types";
import { formatCurrency, formatNumber } from "@/lib/utils";

type Message = {
  id: string;
  role: "agent" | "user";
  content: string;
  action?: { label: string; draft: SwapDraft };
};

const suggestions = [
  "Check my wallet balance",
  "Swap 50 USDC to EURC",
  "How much USDC can I swap?",
  "Estimate 100 USDC to EURC",
];

export function AgentChat({
  connected,
  usdcBalance,
  eurcBalance,
  totalValue,
  onConnect,
  onDraft,
  getEstimate,
}: {
  connected: boolean;
  usdcBalance: number;
  eurcBalance: number;
  totalValue: number;
  onConnect: () => void;
  onDraft: (draft: SwapDraft) => void;
  getEstimate: (draft: SwapDraft) => Promise<SwapEstimateView | null>;
}) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "agent",
      content:
        "I can read your Arc stablecoin balances, estimate a USDC/EURC swap, and prepare a transaction for your approval.",
    },
  ]);

  async function submit(value = input) {
    const message = value.trim();
    if (!message || loading) return;
    setInput("");
    setMessages((items) => [
      ...items,
      { id: crypto.randomUUID(), role: "user", content: message },
    ]);
    setLoading(true);

    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = (await response.json()) as { intent?: AgentIntent };
      const reply = await resolveIntent(data.intent || { type: "help" });
      setMessages((items) => [...items, reply]);
    } catch {
      setMessages((items) => [
        ...items,
        {
          id: crypto.randomUUID(),
          role: "agent",
          content: "I could not process that request. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function resolveIntent(intent: AgentIntent): Promise<Message> {
    const id = crypto.randomUUID();
    if (!connected && intent.type !== "help") {
      return {
        id,
        role: "agent",
        content: "Connect your wallet first so I can use live Arc data.",
      };
    }

    if (intent.type === "balance") {
      return {
        id,
        role: "agent",
        content: `Your portfolio is worth approximately ${formatCurrency(totalValue)}: ${formatNumber(usdcBalance, 2)} USDC and ${formatNumber(eurcBalance, 2)} EURC.`,
      };
    }

    if (intent.type === "max_swap") {
      const balance = intent.tokenIn === "USDC" ? usdcBalance : eurcBalance;
      const max = Math.max(0, balance - (intent.tokenIn === "USDC" ? 0.05 : 0));
      const draft: SwapDraft = {
        tokenIn: intent.tokenIn,
        tokenOut: intent.tokenOut,
        amount: max.toFixed(2),
      };
      return {
        id,
        role: "agent",
        content: `You can prepare up to ${formatNumber(max, 2)} ${intent.tokenIn}. I reserved 0.05 USDC when relevant for network fees.`,
        action: { label: "Open max swap", draft },
      };
    }

    if (intent.type === "swap" || intent.type === "estimate") {
      const balance = intent.tokenIn === "USDC" ? usdcBalance : eurcBalance;
      if (intent.amount > balance) {
        return {
          id,
          role: "agent",
          content: `That exceeds your ${formatNumber(balance, 2)} ${intent.tokenIn} balance.`,
        };
      }
      const draft: SwapDraft = {
        tokenIn: intent.tokenIn,
        tokenOut: intent.tokenOut,
        amount: intent.amount.toString(),
      };
      const estimate = await getEstimate(draft);
      if (!estimate) {
        return {
          id,
          role: "agent",
          content: "I could not retrieve a quote for that swap.",
        };
      }
      return {
        id,
        role: "agent",
        content: `${intent.amount} ${intent.tokenIn} is estimated at ${estimate.amountOut} ${intent.tokenOut}. Minimum received: ${estimate.minimumReceived} ${intent.tokenOut}, slippage: ${estimate.slippage}%. ${estimate.isLive ? "This is a live Circle quote." : "This is a preview quote until a Circle Kit Key is configured."}`,
        action: {
          label: intent.type === "swap" ? "Review transaction" : "Open swap",
          draft,
        },
      };
    }

    return {
      id,
      role: "agent",
      content:
        'Try “Swap 50 USDC to EURC”, “Check my balance”, or “How much USDC can I swap?”.',
    };
  }

  return (
    <section className="panel flex min-h-[520px] flex-col overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="relative grid size-9 place-items-center rounded-xl bg-emerald-300/10">
            <Bot className="size-4 text-[var(--accent)]" />
            <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full border-2 border-[#101719] bg-emerald-300" />
          </div>
          <div>
            <h2 className="text-sm font-semibold">StableFi Agent</h2>
            <p className="mt-0.5 text-[10px] text-[var(--muted)]">
              On-chain context · User-approved execution
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-emerald-300/15 bg-emerald-300/[0.05] px-2 py-1 text-[9px] text-emerald-200">
          <Sparkles className="size-2.5" />
          AI ready
        </div>
      </div>

      <div className="dot-grid flex-1 space-y-5 overflow-y-auto p-5">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.role === "user" ? "justify-end" : ""}`}
          >
            {message.role === "agent" && (
              <div className="grid size-7 shrink-0 place-items-center rounded-lg bg-emerald-300/10">
                <Sparkles className="size-3 text-[var(--accent)]" />
              </div>
            )}
            <div
              className={`max-w-[82%] rounded-2xl px-4 py-3 text-[11px] leading-5 ${
                message.role === "user"
                  ? "rounded-tr-sm bg-[var(--accent)] text-[#07110d]"
                  : "rounded-tl-sm border border-white/[0.07] bg-[#11191b] text-white/80"
              }`}
            >
              {message.content}
              {message.action && (
                <button
                  onClick={() => onDraft(message.action!.draft)}
                  className="mt-3 flex items-center gap-1.5 rounded-lg border border-emerald-300/20 bg-emerald-300/[0.08] px-3 py-2 text-[10px] font-medium text-emerald-200"
                >
                  {message.action.label}
                  <CornerDownLeft className="size-3" />
                </button>
              )}
            </div>
            {message.role === "user" && (
              <div className="grid size-7 shrink-0 place-items-center rounded-lg bg-white/[0.06]">
                <User className="size-3 text-white/70" />
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-3">
            <div className="grid size-7 place-items-center rounded-lg bg-emerald-300/10">
              <Sparkles className="size-3 text-[var(--accent)]" />
            </div>
            <div className="rounded-2xl rounded-tl-sm border border-white/[0.07] bg-[#11191b] px-4 py-3">
              <LoaderCircle className="size-3.5 animate-spin text-[var(--muted)]" />
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-white/[0.07] p-4">
        {messages.length < 3 && (
          <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => submit(suggestion)}
                className="shrink-0 rounded-full border border-white/[0.08] bg-white/[0.025] px-3 py-1.5 text-[9px] text-[var(--muted)] transition hover:border-emerald-300/20 hover:text-white"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
        <div className="flex items-end gap-2 rounded-xl border border-white/[0.09] bg-black/20 p-2 focus-within:border-emerald-300/20">
          <textarea
            rows={1}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                submit();
              }
            }}
            placeholder={
              connected ? "Ask StableFi to check, estimate, or swap..." : "Connect wallet to use live data..."
            }
            className="max-h-24 min-h-9 flex-1 resize-none bg-transparent px-2 py-2 text-[11px] outline-none placeholder:text-white/20"
          />
          <button
            onClick={connected ? () => submit() : onConnect}
            className="grid size-9 shrink-0 place-items-center rounded-lg bg-[var(--accent)] text-[#07110d] transition hover:bg-[var(--accent-strong)]"
          >
            <Send className="size-3.5" />
          </button>
        </div>
        <p className="mt-2 text-center text-[8px] text-[var(--muted)]">
          StableFi never signs transactions. Review every action in your wallet.
        </p>
      </div>
    </section>
  );
}
