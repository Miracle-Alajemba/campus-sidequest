# Campus Sidequest

Turn any public campus events page into one playful student sidequest — powered by **Firecrawl** (server-side event extraction) and **Solana Devnet** (real wallet-signed Memo completion).

## Core Flow

1. **Paste a public campus events URL** (pre-filled with `https://calendar.mit.edu/` or use a quick-pick preset) and click **Find a sidequest**.
2. **Server-side Firecrawl extraction** (`POST /api/sidequest`) scrapes up to 5 events and generates one playful sidequest with a clear action, kept visually separate from the **Original Source Event** and its clickable source link.
3. **Transparent fallback**: If `FIRECRAWL_API_KEY` is missing, Firecrawl times out, or no events are extracted, the app switches to a clearly labeled **Sample-Data Fallback** and never presents fallback data as live Firecrawl results.
4. **Solana Devnet proof**: Connect a Solana wallet (Phantom, Solflare, etc.) on **Devnet** and record completion with a real wallet-signed **Memo Program** transaction (`MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr`). Once confirmed, the app displays the transaction signature and a **Solana Explorer (Devnet)** link.

---

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables (server-side only)

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Add your Firecrawl API key in `.env.local`:

```env
FIRECRAWL_API_KEY=fc-your-real-key-here
```

> **Security:** `FIRECRAWL_API_KEY` is read strictly on the server in `src/lib/firecrawl.ts`. Never prefix it with `NEXT_PUBLIC_` or commit `.env.local`. If no key is set, the app still runs cleanly using the labeled sample-data fallback.

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Run checks

```bash
npm run typecheck
npm test
npm run lint
npm run build
```

---

## Solana Devnet Wallet & Faucet Setup

1. Install [Phantom](https://phantom.app/) or [Solflare](https://solflare.com/) browser extension.
2. Switch your wallet network to **Devnet** (Settings → Developer Settings → Testnet Mode → Solana Devnet).
3. Get free devnet SOL for transaction fees at [https://faucet.solana.com/](https://faucet.solana.com/).
4. Connect your wallet in the app and click **Complete & Stamp on Devnet**.

---

## Deploying to a Public Live URL (Vercel)

1. Push this folder (`campus-sidequest`) to a public GitHub repository.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Add `FIRECRAWL_API_KEY` in **Project Settings → Environment Variables** (Server-side).
4. Deploy.
