# Arc StableFi AI

Arc StableFi AI is a non-custodial stablecoin dashboard and AI transaction
assistant built for Arc Testnet. It connects to a user wallet, reads live USDC
and EURC balances, indexes recent transfers, estimates stablecoin swaps through
Circle App Kit, and prepares transactions for explicit wallet approval.

## Features

- Reown AppKit / WalletConnect wallet connection
- Arc Testnet network switching
- Live USDC and EURC balances through wagmi and viem
- Recent ERC-20 transfer activity from Arc RPC logs
- USDC/EURC estimates and swaps through Circle App Kit
- Vietnamese and English AI transaction intent parsing
- OpenAI Responses API integration with a local parser fallback
- Responsive asset dashboard and transaction confirmation flow

The AI agent never signs or submits a transaction by itself. It only prepares a
draft. The connected wallet remains the sole signer.

## Stack

- Next.js 16, React 19, TypeScript
- Tailwind CSS 4
- Reown AppKit, WalletConnect
- wagmi, viem
- Circle App Kit and Viem adapter
- OpenAI Responses API (optional)

## Network

| Property | Value |
| --- | --- |
| Network | Arc Testnet |
| Chain ID | `5042002` |
| RPC | `https://rpc.testnet.arc.network` |
| Explorer | `https://testnet.arcscan.app` |
| Native gas token | USDC (18 decimals) |
| USDC ERC-20 | `0x3600000000000000000000000000000000000000` (6 decimals) |
| EURC | `0x89B50855Aa3bE2F677cD6303Cec089B5F319D72a` (6 decimals) |

The app intentionally reads USDC through its ERC-20 interface to avoid mixing
the native 18-decimal gas representation with the 6-decimal token interface.

## Local setup

Requirements: Node.js 22 or newer.

```bash
npm install
copy .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

```env
NEXT_PUBLIC_REOWN_PROJECT_ID=
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_ARC_RPC_URL=https://rpc.testnet.arc.network
NEXT_PUBLIC_CIRCLE_KIT_KEY=
OPENAI_API_KEY=
OPENAI_MODEL=gpt-5-mini
```

### Required for wallet connection

Create a project at [Reown Dashboard](https://dashboard.reown.com), add your
development and production domains, then set `NEXT_PUBLIC_REOWN_PROJECT_ID`.

### Required for live swaps

Create a free Kit Key at [Circle Console](https://console.circle.com), then set
`NEXT_PUBLIC_CIRCLE_KIT_KEY`. Without this value, swap quotes are clearly marked
as preview data and transaction execution is disabled.

### Optional AI provider

Set `OPENAI_API_KEY` to use the OpenAI Responses API for intent classification.
Without it, the application uses a deterministic local parser supporting the
included English and Vietnamese commands.

Never expose `OPENAI_API_KEY` in a `NEXT_PUBLIC_*` variable.

## Get test tokens

Use the [Circle Faucet](https://faucet.circle.com), select Arc Testnet, and
request USDC or EURC. Keep a small amount of USDC available for network fees.

## Quality checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Deploy to Vercel

1. Push this directory to your GitHub repository.
2. Import the repository into Vercel.
3. Add all production environment variables.
4. Set `NEXT_PUBLIC_APP_URL` to the final HTTPS URL.
5. Add the same domain to the Reown project allowlist.
6. Deploy.

No database or persistent server is required.

## Security notes

- No private key, seed phrase, or Circle entity secret is accepted by the app.
- Swap execution happens through the connected EIP-1193 wallet provider.
- Every transaction requires a user signature.
- Agent output is validated and converted into a constrained transaction intent.
- `.env*` secrets are excluded from Git.

## Official references

- [Arc network connection](https://docs.arc.io/arc/references/connect-to-arc)
- [Arc contract addresses](https://docs.arc.io/arc/references/contract-addresses)
- [Circle App Kit swap quickstart](https://docs.arc.io/app-kit/quickstarts/swap-tokens-same-chain)
- [Reown AppKit for Next.js](https://docs.reown.com/appkit/next/core/installation)
- [OpenAI text generation](https://developers.openai.com/api/docs/guides/text)
