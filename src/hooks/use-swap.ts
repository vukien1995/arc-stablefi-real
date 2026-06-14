"use client";

import { useCallback, useState } from "react";
import { useAppKitProvider } from "@reown/appkit/react";
import { AppKit } from "@circle-fin/app-kit";
import { createViemAdapterFromProvider } from "@circle-fin/adapter-viem-v2";
import type { EIP1193Provider } from "viem";
import { toast } from "sonner";
import type { SwapDraft, SwapEstimateView } from "@/types";

const kit = new AppKit({ disableErrorReporting: true });
const FALLBACK_RATE = 0.9234;

type RawEstimate = {
  estimatedOutput?: { amount?: string };
  stopLimit?: { amount?: string };
  fees?: Array<{ type?: string; amount?: string; token?: string }>;
};

export function useSwap(onSuccess?: () => void) {
  const { walletProvider } = useAppKitProvider<"eip155">("eip155");
  const [estimate, setEstimate] = useState<SwapEstimateView | null>(null);
  const [isEstimating, setIsEstimating] = useState(false);
  const [isSwapping, setIsSwapping] = useState(false);
  const kitKey = process.env.NEXT_PUBLIC_CIRCLE_KIT_KEY;

  const getParams = useCallback(
    async (draft: SwapDraft) => {
      if (!walletProvider) throw new Error("Connect your wallet first.");
      const adapter = await createViemAdapterFromProvider({
        provider: walletProvider as unknown as EIP1193Provider,
      });
      return {
        from: { adapter, chain: "Arc_Testnet" as const },
        tokenIn: draft.tokenIn,
        tokenOut: draft.tokenOut,
        amountIn: draft.amount,
        config: {
          kitKey: kitKey!,
          slippageBps: 50,
        },
      };
    },
    [kitKey, walletProvider],
  );

  const estimateSwap = useCallback(
    async (draft: SwapDraft) => {
      const amount = Number(draft.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        setEstimate(null);
        return null;
      }
      setIsEstimating(true);
      try {
        if (!kitKey || !walletProvider) {
          const rate =
            draft.tokenIn === "USDC" ? FALLBACK_RATE : 1 / FALLBACK_RATE;
          const amountOut = amount * rate;
          const preview: SwapEstimateView = {
            amountIn: amount.toFixed(2),
            amountOut: amountOut.toFixed(2),
            minimumReceived: (amountOut * 0.995).toFixed(2),
            rate: rate.toFixed(4),
            providerFee: (amount * 0.0002).toFixed(4),
            gasFee: "0.02",
            slippage: 0.5,
            isLive: false,
          };
          setEstimate(preview);
          return preview;
        }

        const params = await getParams(draft);
        const raw = (await kit.estimateSwap(params)) as RawEstimate;
        const amountOut = Number(raw.estimatedOutput?.amount || 0);
        const providerFee =
          raw.fees?.find((fee) => fee.type === "provider")?.amount || "0";
        const gasFee = raw.fees?.find((fee) => fee.type === "gas")?.amount || "0";
        const liveEstimate: SwapEstimateView = {
          amountIn: amount.toFixed(2),
          amountOut: amountOut.toFixed(6),
          minimumReceived: raw.stopLimit?.amount || (amountOut * 0.995).toFixed(6),
          rate: amountOut > 0 ? (amountOut / amount).toFixed(6) : "0",
          providerFee,
          gasFee,
          slippage: 0.5,
          isLive: true,
        };
        setEstimate(liveEstimate);
        return liveEstimate;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Could not estimate swap.";
        toast.error(message);
        setEstimate(null);
        return null;
      } finally {
        setIsEstimating(false);
      }
    },
    [getParams, kitKey, walletProvider],
  );

  const executeSwap = useCallback(
    async (draft: SwapDraft) => {
      if (!kitKey) {
        toast.error("Add NEXT_PUBLIC_CIRCLE_KIT_KEY to enable live swaps.");
        return null;
      }
      setIsSwapping(true);
      try {
        const params = await getParams(draft);
        const result = await kit.swap(params);
        toast.success("Swap completed on Arc Testnet.");
        onSuccess?.();
        return result;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Swap failed.";
        toast.error(message);
        return null;
      } finally {
        setIsSwapping(false);
      }
    },
    [getParams, kitKey, onSuccess],
  );

  return {
    estimate,
    isEstimating,
    isSwapping,
    estimateSwap,
    executeSwap,
    liveSwapEnabled: Boolean(kitKey && walletProvider),
  };
}
