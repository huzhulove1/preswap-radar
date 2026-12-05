# PreSwap Radar

**Check a Solana token before you swap.**

Paste a mint address → get a plain-English risk memo built from:

1. **Coingecko / GeckoTerminal** — price, market context, DEX reserves, top Solana pools  
2. **Solana RPC** — live mint authority + freeze authority on the SPL mint account  

Built for the **Coingecko Long Tail** hackathon on Superteam Earn — **Consumer Apps** track (1–15 Dec 2026).

> Market data by [Coingecko](https://www.coingecko.com/en/api). Not financial advice.

## Demo

```bash
node src/server.js
# open http://127.0.0.1:8787
```

CLI one-shot:

```bash
npm run check -- DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263
```

## How Coingecko API is used

| Data | Source |
|------|--------|
| Token price, FDV/mcap, total DEX reserves, top pools | GeckoTerminal Public API (`api.geckoterminal.com`) — Coingecko onchain keyless Public API |
| Coin categories, 24h change, market cap, homepage | Coingecko coins API (`api.coingecko.com/api/v3/coins/{id}` and `/coins/solana/contract/{mint}`) |
| Optional higher limits / Pro onchain | Set `COINGECKO_API_KEY` (+ `COINGECKO_API_PLAN=demo\|pro`) |

Hackathon builders should claim complimentary Analyst access (form deadline **12 Dec 2026 23:59 UTC**) for higher limits and exclusive endpoints.

## How Solana is used

- Input is a **Solana mint address** (base58).
- App calls Solana JSON-RPC `getAccountInfo` with `jsonParsed` encoding on mainnet.
- Reads `mintAuthority` and `freezeAuthority` from the SPL Token mint account — the two on-chain levers that most matter before a retail swap.
- Surfaces top **Solana** DEX pools from GeckoTerminal for the same mint.

No private keys. No custody. Read-only.

## Setup

Requirements: Node.js 18+.

```bash
cp .env.example .env   # optional API key
npm start              # http://127.0.0.1:8787
```

Environment:

| Var | Meaning |
|-----|---------|
| `COINGECKO_API_KEY` | Optional Demo/Pro key |
| `COINGECKO_API_PLAN` | `demo` (default) or `pro` |
| `SOLANA_RPC_URL` | Defaults to public mainnet RPC |
| `PORT` | Defaults to `8787` |

## Project layout

```
public/           UI
src/analyze.js    scoring + memo
src/coingecko.js  Coingecko + GeckoTerminal client
src/solana.js     mint authority reader
src/server.js     zero-dependency HTTP server
assets/           cover + sample reports
submission/       Superteam submit pack
```

## What was built from 1 Dec 2026

Greenfield project for this hackathon: PreSwap Radar web app + CLI, scoring engine, sample reports, cover art, and Superteam submission copy.

## Screenshots / assets

- Cover: `assets/preswap-radar-cover.jpg` (also `assets/cover.svg`)
- Sample live reports: `assets/sample-report-bonk.json`, `assets/sample-report-wsol.json`

## License

MIT — see `LICENSE`.
