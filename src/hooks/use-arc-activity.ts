"use client";

import { useEffect, useState } from "react";
import { decodeEventLog, formatUnits, parseAbiItem, type Address } from "viem";
import { useAccount, usePublicClient } from "wagmi";
import { ARC_CHAIN_ID, ARC_EXPLORER, TOKENS } from "@/lib/arc";
import type { ActivityItem } from "@/types";

const transferEvent = parseAbiItem(
  "event Transfer(address indexed from, address indexed to, uint256 value)",
);

export function useArcActivity() {
  const { address } = useAccount();
  const client = usePublicClient({ chainId: ARC_CHAIN_ID });
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!address || !client) {
      return;
    }

    let cancelled = false;
    const walletAddress = address;

    async function load() {
      setIsLoading(true);
      try {
        const latest = await client!.getBlockNumber();
        const fromBlock = latest > 9_000n ? latest - 9_000n : 0n;
        const logs = await Promise.all(
          Object.values(TOKENS).flatMap((token) => [
            client!.getLogs({
              address: token.address,
              event: transferEvent,
              args: { from: walletAddress as Address },
              fromBlock,
              toBlock: "latest",
            }),
            client!.getLogs({
              address: token.address,
              event: transferEvent,
              args: { to: walletAddress as Address },
              fromBlock,
              toBlock: "latest",
            }),
          ]),
        );

        const unique = new Map<string, (typeof logs)[number][number]>();
        logs.flat().forEach((log) => unique.set(`${log.transactionHash}-${log.logIndex}`, log));
        const recent = [...unique.values()]
          .sort((a, b) => Number(b.blockNumber - a.blockNumber))
          .slice(0, 8);

        const blockTimestamps = new Map<bigint, number>();
        await Promise.all(
          [...new Set(recent.map((log) => log.blockNumber))].map(async (blockNumber) => {
            const block = await client!.getBlock({ blockNumber });
            blockTimestamps.set(blockNumber, Number(block.timestamp) * 1000);
          }),
        );

        const activity = recent.map((log): ActivityItem => {
          const token =
            Object.values(TOKENS).find(
              (item) => item.address.toLowerCase() === log.address.toLowerCase(),
            ) || TOKENS.USDC;
          const decoded = decodeEventLog({
            abi: [transferEvent],
            data: log.data,
            topics: log.topics,
          });
          const args = decoded.args as { from: Address; to: Address; value: bigint };
          const received = args.to.toLowerCase() === walletAddress.toLowerCase();
          const amount = formatUnits(args.value, token.decimals);

          return {
            hash: log.transactionHash,
            type: received ? "receive" : "send",
            title: received ? `Received ${token.symbol}` : `Sent ${token.symbol}`,
            subtitle: received
              ? `From ${args.from.slice(0, 6)}...${args.from.slice(-4)}`
              : `To ${args.to.slice(0, 6)}...${args.to.slice(-4)}`,
            amount: `${received ? "+" : "-"}${Number(amount).toFixed(2)} ${token.symbol}`,
            timestamp: blockTimestamps.get(log.blockNumber) || Date.now(),
            status: "success",
          };
        });
        if (!cancelled) setItems(activity);
      } catch {
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [address, client]);

  return { items: address ? items : [], isLoading, explorer: ARC_EXPLORER };
}
