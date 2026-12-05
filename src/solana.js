const DEFAULT_RPC =
  process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com";

async function rpc(method, params) {
  const res = await fetch(DEFAULT_RPC, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const body = await res.json();
  if (body.error) {
    const err = new Error(body.error.message || "Solana RPC error");
    err.body = body.error;
    throw err;
  }
  return body.result;
}

/** Read mint + freeze authority from SPL Token mint account (jsonParsed). */
async function getMintAuthorities(mint) {
  const result = await rpc("getAccountInfo", [
    mint,
    { encoding: "jsonParsed", commitment: "confirmed" },
  ]);
  if (!result || !result.value) {
    return { found: false, reason: "Mint account not found on Solana mainnet" };
  }
  const parsed = result.value.data?.parsed;
  if (!parsed || parsed.type !== "mint") {
    return {
      found: false,
      reason: "Account is not a standard SPL Token mint",
      owner: result.value.owner,
    };
  }
  const info = parsed.info || {};
  return {
    found: true,
    mintAuthority: info.mintAuthority ?? null,
    freezeAuthority: info.freezeAuthority ?? null,
    supply: info.supply,
    decimals: info.decimals,
    isInitialized: info.isInitialized,
    ownerProgram: result.value.owner,
  };
}

module.exports = { getMintAuthorities };
