import type { Metadata } from "next";
import { headers } from "next/headers";
import { AppProviders } from "@/components/providers/app-providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Arc StableFi AI",
  description: "AI-native stablecoin portfolio and swap interface on Arc.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const cookie = (await headers()).get("cookie");

  return (
    <html lang="en">
      <body>
        <AppProviders cookies={cookie}>{children}</AppProviders>
      </body>
    </html>
  );
}
