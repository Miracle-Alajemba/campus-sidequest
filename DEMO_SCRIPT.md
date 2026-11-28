# Campus Sidequest — Demo Script & Capture Plan (< 3 Minutes)

**Target runtime:** ~2:15 (under 3:00)  
**Golden rule:** Show a live Firecrawl extraction if `FIRECRAWL_API_KEY` is configured; otherwise explicitly demonstrate the labeled **Sample-Data Fallback**. Never fake a Firecrawl response or a Solana transaction.

---

## Pre-Recording Checklist

- [ ] Browser window at `1280x800` (desktop) + optional mobile preview (`390x844`).
- [ ] Wallet extension (Phantom or Solflare) unlocked and switched to **Solana Devnet**.
- [ ] At least `0.05` devnet SOL in the demo wallet (from `https://faucet.solana.com/`).
- [ ] Hide `.env.local` and any API keys from screen/tabs.

---

## Shot-by-Shot Script

### 1. Hook & Problem (0:00 – 0:25)
- **Visual:** Landing page of Campus Sidequest (`http://localhost:3000` or live Vercel URL) with `https://calendar.mit.edu/` pre-filled.
- **Voiceover:**
  > "Campus calendars are walls of text, so students scroll past them and miss out. Campus Sidequest turns any public campus events page into one playful IRL mission — powered by Firecrawl on the server and stamped on Solana devnet."

### 2. Live Firecrawl Extraction OR Labeled Fallback (0:25 – 1:05)
- **Action:** Click **Find a sidequest**.
- **Visual:** Loading spinner (`Scanning...`) → Result appears.
- **Voiceover (if `LIVE FIRECRAWL EXTRACTION` badge appears):**
  > "Firecrawl scraped the live calendar server-side—never exposing our API key—and extracted real upcoming events. Notice how the generated sidequest is clearly separated from the original extracted event and includes a direct clickable source link."
- **Voiceover (if `SAMPLE-DATA FALLBACK` badge appears):**
  > "Because no Firecrawl key is set in this environment, the app transparently shows the Sample-Data Fallback banner and explains why, rather than pretending fallback data is live."
- **Action:** Click **Open Source Link** briefly (or hover) to show provenance, and point out "Also spotted on this calendar".

### 3. Solana Devnet Wallet & Memo Proof (1:05 – 2:00)
- **Action:** Scroll to **Record Completion on Solana**. Point out the `DEVNET` badge and the Memo payload preview (`campus-sidequest|v1|CSQ-...`).
- **Action:** Click **Select Wallet** → connect Phantom/Solflare on Devnet → show live SOL balance.
- **Action:** Click **Complete & Stamp on Devnet** → approve in wallet popup.
- **Visual:** Button shows `Approve in wallet...` → `Confirming on devnet...` → green confirmation card with `Sidequest stamped on Solana Devnet!` + signature.
- **Voiceover:**
  > "We don't claim success until devnet confirms the transaction. Here is our real Memo-program transaction signature."
- **Action:** Click **View on Solana Explorer (Devnet)** to show the confirmed Memo instruction on `explorer.solana.com/?cluster=devnet`.

### 4. Mobile & Wrap-up (2:00 – 2:20)
- **Visual:** Resize or switch to mobile view (`390px`) to show responsive layout, then return to landing view.
- **Voiceover:**
  > "One URL, one sidequest, one verifiable on-chain stamp. No accounts, no database, no private keys. Thanks for checking out Campus Sidequest!"
