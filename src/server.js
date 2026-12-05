const http = require("http");
const fs = require("fs");
const path = require("path");
const { analyzeMint } = require("./analyze");

const PORT = Number(process.env.PORT || 8787);
const PUBLIC = path.join(__dirname, "..", "public");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

function send(res, status, body, type = "application/json; charset=utf-8") {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(body);
  res.writeHead(status, {
    "Content-Type": type,
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*",
  });
  res.end(buf);
}

function serveStatic(req, res) {
  let urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (urlPath === "/") urlPath = "/index.html";
  const file = path.normalize(path.join(PUBLIC, urlPath));
  if (!file.startsWith(PUBLIC)) {
    send(res, 403, "Forbidden", "text/plain");
    return;
  }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    send(res, 404, "Not found", "text/plain");
    return;
  }
  const ext = path.extname(file);
  send(res, 200, fs.readFileSync(file), MIME[ext] || "application/octet-stream");
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (req.method === "OPTIONS") {
      res.writeHead(204, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      });
      return res.end();
    }

    if (req.method === "GET" && url.pathname === "/api/health") {
      return send(
        res,
        200,
        JSON.stringify({
          ok: true,
          service: "PreSwap Radar",
          has_coingecko_key: Boolean(process.env.COINGECKO_API_KEY),
        })
      );
    }

    if (req.method === "GET" && url.pathname === "/api/check") {
      const mint = url.searchParams.get("mint") || "";
      try {
        const report = await analyzeMint(mint);
        return send(res, 200, JSON.stringify(report, null, 2));
      } catch (e) {
        return send(
          res,
          e.status || 500,
          JSON.stringify({ error: e.message, detail: e.body || null })
        );
      }
    }

    if (req.method === "GET") return serveStatic(req, res);
    send(res, 405, "Method not allowed", "text/plain");
  } catch (e) {
    send(res, 500, JSON.stringify({ error: e.message }));
  }
});

server.listen(PORT, () => {
  console.log(`PreSwap Radar → http://127.0.0.1:${PORT}`);
});
