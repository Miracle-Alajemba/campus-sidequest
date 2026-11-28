# Campus Sidequest

**Campus Sidequest** turns any public campus events page into one playful student IRL mission — powered by **Firecrawl** for server-side event extraction and **Solana Devnet** for self-reported, wallet-signed quest completion memos.

---

## What It Does

1. **Scan a public campus events page:** Enter any public campus calendar URL (pre-filled with `https://calendar.mit.edu/`, plus quick-pick presets) and click **Find a sidequest**.
2. **Server-side Firecrawl extraction:** `POST /api/sidequest` validates the URL (blocking localhost/private/link-local SSRF targets) and calls Firecrawl's `/v1/scrape` API on the server to extract up to 5 events.
3. **One playful sidequest + verified source:** The primary event is transformed into a short mission (`GENERATED SIDEQUEST` with a deterministic `CSQ-XXXXXX` ID), kept visually separate from the `ORIGINAL SOURCE EVENT` and its clickable source link.
4. **Transparent sample-data fallback:** If `FIRECRAWL_API_KEY` is not set, Firecrawl times out, or no events are extracted, the app switches to a clearly labeled **Sample-Data Fallback** banner and never presents fallback data as live Firecrawl results.
5. **On-chain completion stamp (Devnet):** Connect a Solana wallet on **Devnet** and record completion with a real wallet-signed **Memo Program** transaction (`MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr`). Once confirmed, the app displays the transaction signature and a **Solana Explorer (Devnet)** link.

---

## Integrations

### Firecrawl (Server-Side Only)
- Implemented in `src/lib/firecrawl.ts` and invoked only from `src/app/api/sidequest/route.ts`.
- Uses `process.env.FIRECRAWL_API_KEY` on the server; the key is never bundled into client code or exposed in browser responses.
- Requests `extract` (structured events) and `markdown` (lightweight heading fallback) with a 25s timeout.

### Solana Devnet
- Configured in `src/components/SolanaProviders.tsx` using `@solana/wallet-adapter-react` (Phantom, Solflare, and Wallet Standard wallets) pinned to **Devnet** (`clusterApiUrl("devnet")` or optional `NEXT_PUBLIC_SOLANA_RPC_URL`).
- Memo payload format (`src/lib/solana-memo.ts`): `campus-sidequest|v1|<questId>|<title>|<source>`.
- Waits for `confirmed` commitment via `connection.confirmTransaction` before displaying success.

---

## Prerequisites

- **Node.js** 20+ and **npm**
- *(Optional)* A **Firecrawl API key** for live crawling (without it, the app runs with the labeled sample-data fallback)
- A browser Solana wallet extension (**Phantom** or **Solflare**) switched to **Devnet** with a small amount of free devnet SOL

---

## Local Setup & Environment Variables

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**

   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` (server-side only, gitignored):

   ```env
   FIRECRAWL_API_KEY=fc-your-api-key-here

   # Optional: custom Solana Devnet RPC endpoint
   # NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
   ```

   > **Security note:** Never prefix `FIRECRAWL_API_KEY` with `NEXT_PUBLIC_` and never commit `.env.local`.

---

## Running & Testing

```bash
# Development server (http://localhost:3000)
npm run dev

# TypeScript typecheck
npm run typecheck

# Unit tests (Vitest)
npm test

# ESLint
npm run lint

# Production build & start
npm run build
npm run start
```

---

## Using the Solana Devnet Wallet Flow

1. Open [Phantom](https://phantom.app/) or [Solflare](https://solflare.com/) and switch the network to **Solana Devnet** (Settings → Developer Settings → Testnet Mode).
2. Request free test SOL from [https://faucet.solana.com/](https://faucet.solana.com/).
3. In Campus Sidequest, generate a sidequest, click **Select Wallet**, and connect your Devnet wallet.
4. Click **Complete & Stamp on Devnet** and approve the Memo transaction in your wallet.
5. Wait for Devnet confirmation to view your transaction signature and **Solana Explorer (Devnet)** link.

---

## Limitations

- **Quest completion is self-reported, not proof of attendance:** Signing the Solana Memo transaction proves that your wallet recorded the quest ID/title on Devnet; it does not verify physical presence or event check-in.
- **Devnet only:** All transactions run on Solana Devnet with test SOL (no mainnet transactions, tokens, or payments).
- **Stateless MVP:** No user accounts, database, or persistent quest history (one URL → one quest → one on-chain memo).
- **Fallback mode without API key:** Live event extraction requires a server-side `FIRECRAWL_API_KEY`; otherwise the app uses labeled sample fallback events.

---

## Demo Walkthrough

1. Open the landing page (`https://calendar.mit.edu/` is pre-filled) and click **Find a sidequest**.
2. Point out the **Live Firecrawl Extraction** (or **Sample-Data Fallback**) status banner, the **Generated Sidequest**, and the separate **Original Source Event** with its clickable source link.
3. Connect a Devnet wallet in **Record Completion on Solana**, click **Complete & Stamp on Devnet**, approve in the wallet popup, and open the confirmed **Solana Explorer (Devnet)** link.

See [DEMO_SCRIPT.md](./DEMO_SCRIPT.md) for a timed (< 3 minute) recording script.
