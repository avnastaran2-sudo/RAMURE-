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
