# Superteam Earn — submission pack (ready to paste)

## Target

- **Hackathon:** Long Tail — a Coingecko API Hackathon on Solana  
- **Track:** Consumer Apps with Coingecko Data  
- **Official URL:** https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data  
- **Hackathon hub:** https://superteam.fun/earn/hackathon/long-tail  
- **Submission deadline:** 2026-12-15 23:59:59 UTC  
- **Winners announced:** 2026-12-22 (sponsor schedule)  
- **Cash prizes (USDC):** 1st $3,000 / 2nd $2,000 / 3rd $1,250 (+ API plan value on top)  
- **Payout:** External sponsor (Coingecko) via Superteam Earn → USDC to the Solana wallet linked on the winner’s Earn profile (FAQ: external sponsors pay the associated wallet; Superteam/Solana-sponsored listings additionally require KYC). China is **not** on Coingecko’s Excluded Countries list (verified https://support.coingecko.com/articles/1193865412-excluded-countries-list).

## Suggested submission fields

**Title:** PreSwap Radar — Check a Solana token before you swap

**One-liner:** Paste a mint, get plain-English liquidity + mint/freeze authority + Coingecko context before you buy.

**Project description (paste):**

PreSwap Radar is a consumer pre-trade check for Solana. People paste a token mint and get a short risk memo before swapping — not another ten-tab dashboard.

It combines three live sources:
1. Coingecko GeckoTerminal pools (price, reserves, top Solana pools)
2. Coingecko coin market data when a coin id exists
3. Solana RPC mint account (mint authority / freeze authority)

The UI explains risks in plain English and scores the token so a newer crypto user can decide whether to proceed.

**How Coingecko API is used:** GeckoTerminal Public API for onchain Solana token + pools; Coingecko `/coins/{id}` and `/coins/solana/contract/{mint}` for market context. Optional Demo/Pro key via env for higher limits. Attribution shown in-app and README.

**How Solana is used:** User inputs a Solana mint; app reads SPL mint authorities from mainnet RPC and lists Solana DEX pools for that mint.

**Demo video script (≤3 min) — record on Loom/YouTube:**
1. Open local app (or deployed URL). Show homepage cover message.
2. Click example **Bonk** → show score, memo, revoked authorities, pool table.
3. Paste another mint (or USDC) → show different signals (issuer mint authority warning).
4. Open README sections “How Coingecko API is used” / “How Solana is used”.
5. Close: “Built for Long Tail Consumer Apps — market data by Coingecko.”

**Links to attach when submitting:**
- Public GitHub repo URL (user must create + push — see USER_CHECKLIST.md)
- Live demo URL (local video is OK if repo runs with `npm start`; deploy optional)
- Demo video URL
- Cover image: `assets/preswap-radar-cover.jpg`

## Submission text (Chinese note for user)

上架/提交时用上面的英文标题与描述即可；评委界面为英文。
