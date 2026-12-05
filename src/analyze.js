const cg = require("./coingecko");
const { getMintAuthorities } = require("./solana");

const BASE58_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

function isValidMint(mint) {
  return typeof mint === "string" && BASE58_RE.test(mint.trim());
}

function num(x) {
  if (x == null || x === "") return null;
  const n = Number(x);
  return Number.isFinite(n) ? n : null;
}

function money(n) {
  if (n == null) return "n/a";
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  if (n >= 1) return `$${n.toFixed(2)}`;
  return `$${n.toPrecision(3)}`;
}

function buildSignals({ mintAuth, tokenAttrs, pools, coin }) {
  const signals = [];
  let score = 70; // start neutral-good; subtract for risks

  const largeListed =
    Boolean(coin) &&
    (num(coin.market_data?.market_cap?.usd) || 0) >= 50_000_000;

  // Authorities
  if (mintAuth.found) {
    if (mintAuth.mintAuthority) {
      if (largeListed) {
        signals.push({
          level: "warn",
          code: "mint_authority_live_issuer",
          title: "Mint authority is live (expected for some issuers)",
          detail:
            "This mint can still issue new tokens. For large Coingecko-listed assets (e.g. stables), that is often intentional. For unknown memes, treat it as a hard risk.",
        });
        score -= 8;
      } else {
        signals.push({
          level: "danger",
          code: "mint_authority_live",
          title: "Mint authority is still live",
          detail:
            "Someone can still mint new tokens and dilute holders. Prefer tokens where mint authority is revoked (null).",
        });
        score -= 25;
      }
    } else {
      signals.push({
        level: "ok",
        code: "mint_authority_revoked",
        title: "Mint authority revoked",
        detail: "No active mint authority on the SPL mint account.",
      });
      score += 5;
    }
    if (mintAuth.freezeAuthority) {
      signals.push({
        level: "warn",
        code: "freeze_authority_live",
        title: "Freeze authority is still live",
        detail:
          "Accounts can be frozen by the authority. Higher custody / rug risk for traders.",
      });
      score -= 15;
    } else {
      signals.push({
        level: "ok",
        code: "freeze_authority_revoked",
        title: "Freeze authority revoked",
        detail: "No freeze authority on the mint.",
      });
      score += 3;
    }
  } else {
    signals.push({
      level: "warn",
      code: "mint_unreadable",
      title: "Could not read mint account",
      detail: mintAuth.reason || "Solana RPC did not return a mint account.",
    });
    score -= 10;
  }

  const reserve = num(tokenAttrs?.total_reserve_in_usd);
  const vol24 = num(tokenAttrs?.volume_usd?.h24);
  const price = num(tokenAttrs?.price_usd);
  const mcap = num(tokenAttrs?.market_cap_usd) || num(tokenAttrs?.fdv_usd);

  if (reserve != null) {
    if (reserve < 5000) {
      signals.push({
        level: "danger",
        code: "thin_liquidity",
        title: "Very thin DEX liquidity",
        detail: `Total tracked reserves ≈ ${money(reserve)}. Easy to move the price; exits may slip hard.`,
      });
      score -= 20;
    } else if (reserve < 50000) {
      signals.push({
        level: "warn",
        code: "low_liquidity",
        title: "Low DEX liquidity",
        detail: `Total tracked reserves ≈ ${money(reserve)}. Size orders carefully.`,
      });
      score -= 10;
    } else {
      signals.push({
        level: "ok",
        code: "liquidity_ok",
        title: "Meaningful DEX liquidity",
        detail: `Total tracked reserves ≈ ${money(reserve)} across GeckoTerminal pools.`,
      });
      score += 5;
    }
  }

  if (vol24 != null && reserve != null && reserve > 0) {
    const turn = vol24 / reserve;
    if (turn > 20) {
      signals.push({
        level: "warn",
        code: "high_turnover",
        title: "Extremely high 24h turnover vs liquidity",
        detail: `24h volume ${money(vol24)} vs reserves ${money(reserve)} (≈${turn.toFixed(1)}×). Can mean hype — or wash-like churn.`,
      });
      score -= 5;
    }
  }

  const topPools = (pools || []).slice(0, 5).map((p) => {
    const a = p.attributes || {};
    return {
      name: a.name,
      address: a.address,
      reserve_usd: num(a.reserve_in_usd),
      volume_h24: num(a.volume_usd?.h24),
      dex: a.dex_id || a.dex || null,
    };
  });

  if (topPools.length === 0) {
    signals.push({
      level: "danger",
      code: "no_pools",
      title: "No Solana pools found",
      detail: "GeckoTerminal returned no pools for this mint. Do not buy blindly.",
    });
    score -= 20;
  }

  // Coingecko listing presence
  if (coin) {
    signals.push({
      level: "ok",
      code: "listed_on_coingecko",
      title: "Listed on Coingecko",
      detail: `Coin id “${coin.id}” — market data available for cross-check.`,
    });
    score += 5;
    const ch = num(coin.market_data?.price_change_percentage_24h);
    if (ch != null && Math.abs(ch) > 25) {
      signals.push({
        level: "warn",
        code: "volatile_24h",
        title: `Large 24h move (${ch.toFixed(1)}%)`,
        detail: "Price has moved sharply in the last day. Confirm the catalyst before swapping.",
      });
      score -= 5;
    }
  } else {
    signals.push({
      level: "warn",
      code: "not_on_coingecko",
      title: "Not linked to a Coingecko coin page",
      detail:
        "No Coingecko coin id from GeckoTerminal / contract lookup. Long-tail tokens need extra caution.",
    });
    score -= 5;
  }

  score = Math.max(0, Math.min(100, score));
  let verdict = "Caution";
  if (score >= 75) verdict = "Relatively safer — still DYOR";
  else if (score >= 50) verdict = "Caution — check risks below";
  else verdict = "High risk — do not ape";

  return {
    score,
    verdict,
    signals,
    metrics: {
      price_usd: price,
      reserve_usd: reserve,
      volume_h24_usd: vol24,
      market_cap_or_fdv_usd: mcap,
      top_pools: topPools,
    },
  };
}

function plainEnglishMemo(report) {
  const name = report.token.name || "This token";
  const lines = [];
  lines.push(
    `${name} (${report.token.symbol || "?"}) on Solana — PreSwap Radar memo.`
  );
  lines.push(`Verdict: ${report.analysis.verdict} (score ${report.analysis.score}/100).`);
  const m = report.analysis.metrics;
  lines.push(
    `Price ≈ ${m.price_usd != null ? "$" + Number(m.price_usd).toPrecision(4) : "n/a"}; tracked DEX reserves ≈ ${money(m.reserve_usd)}; 24h volume ≈ ${money(m.volume_h24_usd)}.`
  );
  const dangers = report.analysis.signals.filter((s) => s.level === "danger");
  const warns = report.analysis.signals.filter((s) => s.level === "warn");
  if (dangers.length) {
    lines.push("Hard risks: " + dangers.map((d) => d.title).join("; ") + ".");
  }
  if (warns.length) {
    lines.push("Watch-outs: " + warns.map((d) => d.title).join("; ") + ".");
  }
  lines.push(
    "Data: Coingecko / GeckoTerminal market + pool stats, plus live Solana mint/freeze authority from RPC. Not financial advice."
  );
  return lines.join(" ");
}

async function analyzeMint(rawMint) {
  const mint = String(rawMint || "").trim();
  if (!isValidMint(mint)) {
    const err = new Error("Invalid Solana mint address");
    err.status = 400;
    throw err;
  }

  const [gtTokenRes, gtInfoRes, poolsRes, mintAuth] = await Promise.all([
    cg.geckoTerminalToken(mint).catch((e) => ({ error: e })),
    cg.geckoTerminalTokenInfo(mint).catch((e) => ({ error: e })),
    cg.geckoTerminalPools(mint).catch((e) => ({ error: e })),
    getMintAuthorities(mint).catch((e) => ({
      found: false,
      reason: e.message,
    })),
  ]);

  if (gtTokenRes.error && !gtTokenRes.data) {
    const err = new Error(
      "Token not found on GeckoTerminal Solana network (or rate-limited). Try again in a minute."
    );
    err.status = gtTokenRes.error.status || 404;
    throw err;
  }

  const tokenAttrs = {
    ...(gtTokenRes.data?.attributes || {}),
    ...(gtInfoRes.data?.attributes || {}),
  };

  let coin = null;
  const cgId = tokenAttrs.coingecko_coin_id;
  if (cgId) {
    coin = await cg.coingeckoCoin(cgId).catch(() => null);
  }
  if (!coin) {
    coin = await cg.coingeckoContract(mint).catch(() => null);
  }

  const pools = poolsRes.data || [];
  const analysis = buildSignals({
    mintAuth,
    tokenAttrs,
    pools,
    coin,
  });

  const report = {
    generated_at: new Date().toISOString(),
    network: "solana",
    mint,
    token: {
      name: tokenAttrs.name || coin?.name || null,
      symbol: tokenAttrs.symbol || coin?.symbol || null,
      decimals: tokenAttrs.decimals ?? mintAuth.decimals ?? null,
      image_url: tokenAttrs.image_url || tokenAttrs.image?.large || null,
      coingecko_coin_id: cgId || coin?.id || null,
      websites: tokenAttrs.websites || coin?.links?.homepage || [],
    },
    solana_mint: mintAuth,
    coingecko: coin
      ? {
          id: coin.id,
          symbol: coin.symbol,
          categories: (coin.categories || []).slice(0, 8),
          price_usd: coin.market_data?.current_price?.usd ?? null,
          price_change_24h:
            coin.market_data?.price_change_percentage_24h ?? null,
          market_cap_usd: coin.market_data?.market_cap?.usd ?? null,
          homepage: (coin.links?.homepage || []).filter(Boolean)[0] || null,
          attribution: "Coin data by Coingecko",
        }
      : null,
    analysis,
    sources: {
      geckoterminal: "https://api.geckoterminal.com (Coingecko onchain / keyless Public API)",
      coingecko: "https://api.coingecko.com/api/v3",
      solana_rpc: process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com",
    },
  };
  report.memo = plainEnglishMemo(report);
  return report;
}

module.exports = { analyzeMint, isValidMint, money };
