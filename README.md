# SOLA Game Frontend

SOLA is a Next.js + Solana wallet web app with:
- Landing page for the project and token
- `/play` game route with Unity WebGL embed
- Wallet sign-in flow (message signature)
- Token-gated game access via SPL token transfer
- Backend-integrated auth, leaderboard, and game config

## Stack

- Next.js 16 (App Router)
- React 19 + TypeScript
- Tailwind CSS v4
- Solana Wallet Adapter (Phantom)
- `@solana/web3.js` and `@solana/spl-token`

## Project Structure

- `app/page.tsx`: landing page
- `app/play/page.tsx`: play route
- `components/GamePageClient.tsx`: purchase + game launch flow
- `components/play/usePlayAuthSession.ts`: wallet connect/sign/auth session
- `components/play/api.ts`: backend API client
- `components/play/config.ts`: runtime config/env mapping
- `app/providers/SolanaProvider.tsx`: Solana connection + wallet provider
- `public/WebGL/`: Unity WebGL build assets

## How The Play Flow Works

1. User connects Phantom wallet.
2. User signs a login message.
3. App calls `POST /api/v1/game/register` to get access token.
4. App loads game config (`/api/v1/game/games`) and balance.
5. User buys entry + powerups with SPL token transfer.
6. On success, game access is enabled and Unity loads.

## Requirements

- Node.js 20+
- npm 10+

## Local Setup

```bash
cd solagame
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts

```bash
npm run dev        # start dev server
npm run build      # production build
npm run start      # run production server
npm run lint       # eslint
npm run typecheck  # typescript checks
npm run check      # lint + typecheck
```

## Environment Variables

Use `.env.local` for local development. A safe template is included in `.env.example`.

Required for core play flow:
- `NEXT_PUBLIC_API_BASE_URL`
- `NEXT_PUBLIC_GAME_UUID`
- `NEXT_PUBLIC_TOKEN_MINT_ADDRESS`
- `NEXT_PUBLIC_TREASURY_WALLET`

Optional:
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SOLANA_CLUSTER`
- `NEXT_PUBLIC_SOLANA_RPC_URL`
- `NEXT_PUBLIC_BUY_URL`
- `NEXT_PUBLIC_X_URL`
- `NEXT_PUBLIC_TELEGRAM_URL`
- `NEXT_PUBLIC_CHART_URL`
- `NEXT_PUBLIC_YOUTUBE_VIDEO_URL`

Backward compatibility:
- `NEXT_PUBLIC_BASE_API_URL` is accepted if `NEXT_PUBLIC_API_BASE_URL` is unset.

## Backend Contract (Used By Frontend)

- `POST /api/v1/game/register`
  - body: `{ wallet_id, message, signature }`
  - returns access token for game session

- `GET /api/v1/game/games?game_uuid=...`
  - returns game entry fee and powerups config

- `GET /api/v1/game/leaderboard`
  - returns leaderboard list

- `POST /api/v1/game/transactions/validate`
  - transaction validation endpoint used by frontend API client

## Deploy / GitHub Notes

- Never commit real secrets or production keys.
- Commit `.env.example` only (placeholders).
- Keep `.env.local` in `.gitignore`.
- For Vercel or similar platforms, set the same `NEXT_PUBLIC_*` variables in project environment settings.

## Troubleshooting

- Wallet connects but login fails:
  - verify `NEXT_PUBLIC_API_BASE_URL`
  - verify backend CORS and `/register` response format

- Cannot purchase / token errors:
  - verify `NEXT_PUBLIC_TOKEN_MINT_ADDRESS`
  - verify `NEXT_PUBLIC_TREASURY_WALLET`
  - ensure user wallet has enough SPL token + SOL for network fees

- Game config not loading:
  - verify `NEXT_PUBLIC_GAME_UUID`
  - check `/api/v1/game/games` response
