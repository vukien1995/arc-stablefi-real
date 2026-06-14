import { defineChain, erc20Abi, type Address } from "viem";

export const ARC_CHAIN_ID = 5_042_002;
export const ARC_RPC_URL =
  process.env.NEXT_PUBLIC_ARC_RPC_URL || "https://rpc.testnet.arc.network";

export const arcTestnet = defineChain({
  id: ARC_CHAIN_ID,
  name: "Arc Testnet",
  nativeCurrency: {
    name: "USDC",
    symbol: "USDC",
    decimals: 18,
  },
  rpcUrls: {
    default: { http: [ARC_RPC_URL], webSocket: ["wss://rpc.testnet.arc.network"] },
  },
  blockExplorers: {
    default: { name: "ArcScan", url: "https://testnet.arcscan.app" },
  },
  testnet: true,
});

export const TOKENS = {
  USDC: {
    symbol: "USDC",
    name: "USD Coin",
    address: "0x3600000000000000000000000000000000000000" as Address,
    decimals: 6,
    color: "#2775ca",
    fiat: "USD",
  },
  EURC: {
    symbol: "EURC",
    name: "Euro Coin",
    address: "0x89B50855Aa3bE2F677cD6303Cec089B5F319D72a" as Address,
    decimals: 6,
    color: "#005239",
    fiat: "EUR",
  },
} as const;

export type TokenSymbol = keyof typeof TOKENS;

export const tokenAbi = erc20Abi;

export const ARC_EXPLORER = "https://testnet.arcscan.app";
export const CIRCLE_FAUCET = "https://faucet.circle.com";
