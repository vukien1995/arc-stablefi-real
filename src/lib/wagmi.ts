import { http } from "wagmi";
import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";
import { arcTestnet } from "@/lib/arc";

export const projectId =
  process.env.NEXT_PUBLIC_REOWN_PROJECT_ID || "demo-project-id";

export const wagmiAdapter = new WagmiAdapter({
  networks: [arcTestnet],
  projectId,
  ssr: true,
  transports: {
    [arcTestnet.id]: http(arcTestnet.rpcUrls.default.http[0]),
  },
});

export const wagmiConfig = wagmiAdapter.wagmiConfig;
