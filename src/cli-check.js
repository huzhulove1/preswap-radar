const { analyzeMint } = require("./analyze");

const mint = process.argv[2];
if (!mint) {
  console.error("Usage: npm run check -- <SOLANA_MINT>");
  process.exit(1);
}

analyzeMint(mint)
  .then((r) => {
    console.log(r.memo);
    console.log("---");
    console.log(JSON.stringify(r, null, 2));
  })
  .catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
