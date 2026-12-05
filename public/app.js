const form = document.getElementById("check-form");
const mintInput = document.getElementById("mint");
const statusEl = document.getElementById("status");
const resultEl = document.getElementById("result");

function money(n) {
  if (n == null) return "n/a";
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  if (n >= 1) return `$${n.toFixed(2)}`;
  return `$${Number(n).toPrecision(3)}`;
}

function showStatus(html, isError) {
  statusEl.classList.remove("hidden");
  statusEl.innerHTML = html;
  statusEl.style.borderColor = isError ? "rgba(251,113,133,.5)" : "";
}

function scoreColor(score) {
  if (score >= 75) return "#34d399";
  if (score >= 50) return "#fbbf24";
  return "#fb7185";
}

function render(report) {
  resultEl.classList.remove("hidden");
  const a = report.analysis;
  const t = report.token;
  const img = t.image_url
    ? `<img src="${t.image_url}" alt="" />`
    : `<div style="width:48px;height:48px;border-radius:50%;background:#233"></div>`;

  const signals = a.signals
    .map(
      (s) => `<li class="${s.level}"><span class="lvl ${s.level}">${s.level}</span><strong>${s.title}</strong><div>${s.detail}</div></li>`
    )
    .join("");

  const pools = (a.metrics.top_pools || [])
    .map(
      (p) =>
        `<tr><td>${p.name || "—"}</td><td>${money(p.reserve_usd)}</td><td>${money(p.volume_h24)}</td></tr>`
    )
    .join("");

  const auth = report.solana_mint || {};
  resultEl.innerHTML = `
    <div class="token-head">
      ${img}
      <div>
        <h2 style="margin:0">${t.name || "Unknown"} <span style="color:var(--muted);font-weight:500">(${(t.symbol || "").toUpperCase()})</span></h2>
        <div style="color:var(--muted);font-size:.85rem;word-break:break-all">${report.mint}</div>
      </div>
    </div>
    <div class="score-row" style="margin-top:1rem">
      <div class="score-ring" style="border-color:${scoreColor(a.score)}">${a.score}</div>
      <div>
        <div style="font-size:1.15rem;font-weight:700">${a.verdict}</div>
        <div style="color:var(--muted);font-size:.9rem">Mint auth: <code>${auth.mintAuthority === null ? "revoked" : auth.mintAuthority || "n/a"}</code>
        · Freeze: <code>${auth.freezeAuthority === null ? "revoked" : auth.freezeAuthority || "n/a"}</code></div>
      </div>
    </div>
    <div class="memo"><strong>Plain-English memo</strong><br/>${report.memo}</div>
    <div class="metrics">
      <div class="metric"><span>Price</span><b>${a.metrics.price_usd != null ? "$" + Number(a.metrics.price_usd).toPrecision(4) : "n/a"}</b></div>
      <div class="metric"><span>DEX reserves</span><b>${money(a.metrics.reserve_usd)}</b></div>
      <div class="metric"><span>24h volume</span><b>${money(a.metrics.volume_h24_usd)}</b></div>
      <div class="metric"><span>Mcap / FDV</span><b>${money(a.metrics.market_cap_or_fdv_usd)}</b></div>
    </div>
    <h3>Risk signals</h3>
    <ul class="signals">${signals}</ul>
    <h3 style="margin-top:1.25rem">Top Solana pools</h3>
    <table class="pools"><thead><tr><th>Pool</th><th>Reserves</th><th>Vol 24h</th></tr></thead><tbody>${pools || "<tr><td colspan=3>No pools</td></tr>"}</tbody></table>
    <p class="fine" style="margin-top:1rem">
      ${report.coingecko ? `Coingecko id: <code>${report.coingecko.id}</code> · ` : ""}
      Market data by Coingecko · Solana RPC for authorities · Generated ${report.generated_at}
    </p>
  `;
}

async function runCheck(mint) {
  mintInput.value = mint;
  resultEl.classList.add("hidden");
  showStatus("Checking Coingecko / GeckoTerminal + Solana RPC…");
  try {
    const res = await fetch(`/api/check?mint=${encodeURIComponent(mint)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Request failed");
    showStatus("Live report ready.");
    render(data);
  } catch (e) {
    showStatus(`Failed: ${e.message}`, true);
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  runCheck(mintInput.value.trim());
});

document.querySelectorAll("[data-mint]").forEach((btn) => {
  btn.addEventListener("click", () => runCheck(btn.dataset.mint));
});

const q = new URLSearchParams(location.search).get("mint");
if (q) runCheck(q);
