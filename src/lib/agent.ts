import type { AgentIntent } from "@/types";

export function parseAgentIntent(message: string): AgentIntent {
  const normalized = message.toLowerCase().replace(",", ".");
  const tokenIn = normalized.includes("eurc") && !normalized.match(/(?:to|sang)\s+eurc/)
    ? "EURC"
    : "USDC";
  const tokenOut = tokenIn === "USDC" ? "EURC" : "USDC";
  const number = normalized.match(/(\d+(?:\.\d+)?)/);
  const amount = number ? Number(number[1]) : 0;

  if (
    normalized.includes("balance") ||
    normalized.includes("số dư") ||
    normalized.includes("portfolio") ||
    normalized.includes("tài sản")
  ) {
    return { type: "balance" };
  }
  if (normalized.includes("max") || normalized.includes("tối đa")) {
    return { type: "max_swap", tokenIn, tokenOut };
  }
  if (
    normalized.includes("estimate") ||
    normalized.includes("ước tính") ||
    normalized.includes("quote") ||
    normalized.includes("nhận được")
  ) {
    return amount > 0
      ? { type: "estimate", tokenIn, tokenOut, amount }
      : { type: "help" };
  }
  if (
    normalized.includes("swap") ||
    normalized.includes("đổi") ||
    normalized.includes("convert")
  ) {
    return amount > 0
      ? { type: "swap", tokenIn, tokenOut, amount }
      : { type: "help" };
  }
  return { type: "help" };
}
