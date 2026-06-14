"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createAppKit } from "@reown/appkit/react";
import { WagmiProvider, cookieToInitialState, type Config } from "wagmi";
import { Toaster } from "sonner";
import { useState, type ReactNode } from "react";
import { arcTestnet } from "@/lib/arc";
import { projectId, wagmiAdapter, wagmiConfig } from "@/lib/wagmi";

const metadata = {
  name: "Arc StableFi AI",
  description: "AI-native stablecoin portfolio on Arc",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  icons: [],
};

createAppKit({
  adapters: [wagmiAdapter],
  networks: [arcTestnet],
  defaultNetwork: arcTestnet,
  projectId,
  metadata,
  features: {
    analytics: true,
    email: false,
    socials: [],
  },
  themeMode: "dark",
  themeVariables: {
    "--w3m-accent": "#8ef2c8",
    "--w3m-border-radius-master": "2px",
  },
});

export function AppProviders({
  children,
  cookies,
}: {
  children: ReactNode;
  cookies: string | null;
}) {
  const [queryClient] = useState(() => new QueryClient());
  const initialState = cookieToInitialState(wagmiConfig as Config, cookies);

  return (
    <WagmiProvider config={wagmiConfig as Config} initialState={initialState}>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#101719",
              border: "1px solid rgba(255,255,255,.1)",
              color: "#f4f7f6",
            },
          }}
        />
      </QueryClientProvider>
    </WagmiProvider>
  );
}
