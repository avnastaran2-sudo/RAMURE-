# RAMURE

Telegram collectibles marketplace foundation.

## Current structure
- Frontend: GitHub Pages at https://avnastaran2-sudo.github.io/RAMURE-/
- API: Node.js + Express in `server/`
- Database: PostgreSQL schema in `server/schema.sql`
- Categories: Gifts, Usernames, Numbers, Collections, NFT
- TON Connect manifest: `/tonconnect-manifest.json`

## Deploy the API on Render
1. Create a PostgreSQL database in Render.
2. Create a Web Service from this repository. Render can use the included `render.yaml`.
3. Set `DATABASE_URL` to the Render database internal URL and keep `DATABASE_SSL=true`.
4. Set `TELEGRAM_BOT_TOKEN` and a random `TELEGRAM_WEBHOOK_SECRET` in Render Environment. Never commit secrets.
5. Apply `server/schema.sql` to the database.
6. After deployment, verify `https://YOUR-SERVICE.onrender.com/health`.

## Important safety status
The API scaffold is not a live exchange yet. Listing creation, escrow, asset ownership verification, order fulfillment, refunds, and on-chain transfer are intentionally not enabled. Telegram payment updates are not fulfilled until an order-verification flow is implemented. Do not accept real customer funds yet.

TON Connect requires a deployed HTTPS manifest. The manifest URL is:
`https://avnastaran2-sudo.github.io/RAMURE-/tonconnect-manifest.json`

GRAM payments remain disabled until the official network and Jetton master contract address are independently verified. Never ask users for seed phrases or private keys.


## Telegram Mini App listing flow

The public catalog reads active rows from Supabase. New submissions are sent to the `telegram-market-api` Edge Function and remain `pending` until a configured Telegram administrator approves them. The function validates Telegram `initData` server-side; never trust `initDataUnsafe`.

### Required Edge Function secrets

In Supabase Dashboard → Project Settings → Edge Functions → Secrets, add:

- `TELEGRAM_BOT_TOKEN`: the token for `@RAMUREBOT` from BotFather. Keep it private; never place it in GitHub or the browser.
- `TELEGRAM_ADMIN_IDS`: comma-separated numeric Telegram user IDs authorized to approve/reject listings.

Supabase provides `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions. Do not add the service-role key to frontend code. After saving secrets, reopen the Mini App from Telegram.

### Wallet and payment status

TON Connect currently opens the wallet connection flow only; it does not submit transactions or transfer collectibles. Telegram Stars and TON are listing quote currencies only until checkout and settlement verification are implemented. GRAM remains disabled until its official jetton contract and network are verified. No seed phrase or private key is ever required.
