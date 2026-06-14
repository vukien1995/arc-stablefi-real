"use client";

import { useMemo } from "react";
import { formatUnits } from "viem";
import { useAccount, useReadContracts } from "wagmi";
import { TOKENS, tokenAbi } from "@/lib/arc";
import type { PortfolioToken } from "@/types";

const EUR_USD_RATE = 1.08;

export function usePortfolio() {
  const { address, isConnected } = useAccount();
  const contracts = Object.values(TOKENS).map((token) => ({
    address: token.address,
    abi: tokenAbi,
    functionName: "balanceOf" as const,
    args: [address!],
  }));

  const query = useReadContracts({
    contracts,
    query: {
      enabled: Boolean(address),
      refetchInterval: 12_000,
    },
  });

  const tokens = useMemo<PortfolioToken[]>(() => {
    const balances = Object.values(TOKENS).map((token, index) => {
      const result = query.data?.[index]?.result as bigint | undefined;
      const balance = result ? Number(formatUnits(result, token.decimals)) : 0;
      const valueUsd = token.symbol === "EURC" ? balance * EUR_USD_RATE : balance;
      return {
        symbol: token.symbol,
        name: token.name,
        balance,
        valueUsd,
        allocation: 0,
      };
    });
    const total = balances.reduce((sum, token) => sum + token.valueUsd, 0);
    return balances.map((token) => ({
      ...token,
      allocation: total > 0 ? (token.valueUsd / total) * 100 : 0,
    }));
  }, [query.data]);

  return {
    address,
    isConnected,
    tokens,
    totalValue: tokens.reduce((sum, token) => sum + token.valueUsd, 0),
    isLoading: query.isLoading,
    refetch: query.refetch,
    usdcBalance: tokens.find((token) => token.symbol === "USDC")?.balance || 0,
    eurcBalance: tokens.find((token) => token.symbol === "EURC")?.balance || 0,
  };
}
