import { NextResponse } from "next/server";
import { z } from "zod";
import { parseAgentIntent } from "@/lib/agent";
import type { AgentIntent } from "@/types";

const requestSchema = z.object({
  message: z.string().min(1).max(500),
});

const intentSchema = z.object({
  type: z.enum(["balance", "max_swap", "estimate", "swap", "help"]),
  tokenIn: z.enum(["USDC", "EURC"]).optional(),
  tokenOut: z.enum(["USDC", "EURC"]).optional(),
  amount: z.number().positive().optional(),
});

const systemPrompt = `You classify user requests for a stablecoin wallet on Arc Testnet.
Return only JSON with: type, tokenIn, tokenOut, amount.
Allowed types: balance, max_swap, estimate, swap, help.
Allowed tokens: USDC, EURC.
Understand English and Vietnamese. Never invent an amount. A transaction is only a draft; the user always confirms in their wallet.`;

export async function POST(request: Request) {
  try {
    const { message } = requestSchema.parse(await request.json());
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        intent: parseAgentIntent(message),
        source: "local",
      });
    }

    try {
      const response = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-5-mini",
          instructions: systemPrompt,
          input: message,
        }),
      });

      if (!response.ok) {
        return NextResponse.json({
          intent: parseAgentIntent(message),
          source: "local-fallback",
        });
      }

      const data = (await response.json()) as { output_text?: string };
      const json = data.output_text?.match(/\{[\s\S]*\}/)?.[0];
      const parsed = intentSchema.safeParse(json ? JSON.parse(json) : null);
      const intent = parsed.success
        ? normalizeIntent(parsed.data)
        : parseAgentIntent(message);

      return NextResponse.json({
        intent,
        source: parsed.success ? "ai" : "local-fallback",
      });
    } catch {
      return NextResponse.json({
        intent: parseAgentIntent(message),
        source: "local-fallback",
      });
    }
  } catch {
    return NextResponse.json({ error: "Invalid agent request." }, { status: 400 });
  }
}

function normalizeIntent(value: z.infer<typeof intentSchema>): AgentIntent {
  if (value.type === "balance") return { type: "balance" };
  if (value.type === "help") return { type: "help" };

  const tokenIn = value.tokenIn || "USDC";
  const tokenOut = value.tokenOut || (tokenIn === "USDC" ? "EURC" : "USDC");
  if (value.type === "max_swap") return { type: "max_swap", tokenIn, tokenOut };
  if (!value.amount) return { type: "help" };
  return { type: value.type, tokenIn, tokenOut, amount: value.amount };
}
