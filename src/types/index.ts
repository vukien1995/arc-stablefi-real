import type { TokenSymbol } from "@/lib/arc";

export type AgentIntent =
  | { type: "balance" }
  | { type: "max_swap"; tokenIn: TokenSymbol; tokenOut: TokenSymbol }
  | { type: "estimate"; tokenIn: TokenSymbol; tokenOut: TokenSymbol; amount: number }
  | { type: "swap"; tokenIn: TokenSymbol; tokenOut: TokenSymbol; amount: number }
  | { type: "help" };

export type SwapDraft = {
  tokenIn: TokenSymbol;
  tokenOut: TokenSymbol;
  amount: string;
};

export type SwapEstimateView = {
  amountIn: string;
  amountOut: string;
  minimumReceived: string;
  rate: string;
  providerFee: string;
  gasFee: string;
  slippage: number;
  isLive: boolean;
};

export type PortfolioToken = {
  symbol: TokenSymbol;
  name: string;
  balance: number;
  valueUsd: number;
  allocation: number;
};

export type ActivityItem = {
  hash: string;
  type: "swap" | "receive" | "send";
  title: string;
  subtitle: string;
  amount: string;
  timestamp: number;
  status: "success" | "pending";
};
