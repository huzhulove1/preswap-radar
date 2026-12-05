/**
 * Coingecko + GeckoTerminal client.
 * - Keyless: api.coingecko.com + api.geckoterminal.com (Public API)
 * - With Demo/Pro key: adds x-cg-demo-api-key / x-cg-pro-api-key for higher limits
 * Attribution: https://www.coingecko.com/en/api
 */

const CG_BASE = "https://api.coingecko.com/api/v3";
const GT_BASE = "https://api.geckoterminal.com/api/v2";

function apiHeaders() {
  const key = process.env.COINGECKO_API_KEY || "";
  const plan = (process.env.COINGECKO_API_PLAN || "demo").toLowerCase();
  const h = { Accept: "application/json", "User-Agent": "PreSwapRadar/1.0" };
  if (key) {
    if (plan === "pro") h["x-cg-pro-api-key"] = key;
    else h["x-cg-demo-api-key"] = key;
  }
  return h;
}

async function getJson(url, { headers = {}, retries = 2 } = {}) {
  let lastErr;
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(url, { headers: { ...apiHeaders(), ...headers } });
      if (res.status === 429) {
        await new Promise((r) => setTimeout(r, 1200 * (i + 1)));
        continue;
      }
      const text = await res.text();
      let body;
      try {
        body = JSON.parse(text);
      } catch {
        body = { raw: text };
      }
      if (!res.ok) {
        const err = new Error(`HTTP ${res.status} for ${url}`);
        err.status = res.status;
        err.body = body;
        throw err;
      }
      return body;
    } catch (e) {
      lastErr = e;
      if (i === retries) break;
      await new Promise((r) => setTimeout(r, 600 * (i + 1)));
    }
  }
  throw lastErr;
}

async function geckoTerminalToken(mint) {
  return getJson(`${GT_BASE}/networks/solana/tokens/${mint}`);
}

async function geckoTerminalTokenInfo(mint) {
  return getJson(`${GT_BASE}/networks/solana/tokens/${mint}/info`);
}

async function geckoTerminalPools(mint) {
  return getJson(
    `${GT_BASE}/networks/solana/tokens/${mint}/pools?page=1`
  );
}

async function coingeckoCoin(id) {
  return getJson(
    `${CG_BASE}/coins/${encodeURIComponent(id)}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`
  );
}

async function coingeckoSimplePrice(ids) {
  const q = ids.join(",");
  return getJson(
    `${CG_BASE}/simple/price?ids=${encodeURIComponent(q)}&vs_currencies=usd&include_24hr_change=true&include_market_cap=true&include_24hr_vol=true`
  );
}

async function coingeckoContract(mint) {
  return getJson(`${CG_BASE}/coins/solana/contract/${mint}`);
}

module.exports = {
  geckoTerminalToken,
  geckoTerminalTokenInfo,
  geckoTerminalPools,
  coingeckoCoin,
  coingeckoSimplePrice,
  coingeckoContract,
};
