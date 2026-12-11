// Serves index.html and proxies Meshy so the API key stays on the server
// and the GLB arrives from the same origin (no CORS).
// Run: node server.js  →  open http://localhost:3000
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

try { process.loadEnvFile(path.join(__dirname, ".env")); } catch {}
const KEY = process.env.MESHY_API_KEY;
if (!KEY) { console.error("MESHY_API_KEY is missing from .env"); process.exit(1); }

const PORT = process.env.PORT || 3000;
const MESHY = "https://api.meshy.ai/openapi/v2";
const ASSET_HOST = "assets.meshy.ai";
const MAX_BODY = 20 * 1024 * 1024; // captured images are sent as data URLs

const send = (res, status, body, type = "application/json") => {
  res.writeHead(status, { "Content-Type": type });
  res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
};

const readBody = (req) => new Promise((resolve, reject) => {
  const chunks = []; let size = 0;
  req.on("data", (c) => {
    size += c.length;
    if (size > MAX_BODY) { reject(new Error("Request too large")); req.destroy(); }
    else chunks.push(c);
  });
  req.on("end", () => resolve(Buffer.concat(chunks)));
  req.on("error", reject);
});

// Forward a request to the Meshy API with the server's key
async function meshy(res, method, apiPath, body) {
  const r = await fetch(MESHY + apiPath, {
    method,
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body,
  });
  send(res, r.status, await r.text(), r.headers.get("content-type") || "application/json");
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    // Start an Image to 3D task
    if (req.method === "POST" && url.pathname === "/api/image-to-3d") {
      return await meshy(res, "POST", "/image-to-3d", await readBody(req));
    }

    // Check a task's status
    const task = url.pathname.match(/^\/api\/tasks\/([\w-]+)$/);
    if (req.method === "GET" && task) {
      return await meshy(res, "GET", `/tasks/${task[1]}`);
    }

    // Download a finished GLB from Meshy's file host and pass it on
    if (req.method === "GET" && url.pathname === "/api/model") {
      let target;
      try { target = new URL(url.searchParams.get("url")); } catch {}
      if (!target || target.protocol !== "https:" || target.hostname !== ASSET_HOST) {
        return send(res, 400, { message: "Only Meshy asset URLs are allowed" });
      }
      const r = await fetch(target);
      if (!r.ok) return send(res, r.status, { message: `Asset download failed: HTTP ${r.status}` });
      return send(res, 200, Buffer.from(await r.arrayBuffer()), "model/gltf-binary");
    }

    // The page itself
    if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
      return send(res, 200, fs.readFileSync(path.join(__dirname, "index.html")), "text/html; charset=utf-8");
    }

    send(res, 404, { message: "Not found" });
  } catch (err) {
    console.error(err);
    send(res, 502, { message: err.message });
  }
});

server.listen(PORT, () => console.log(`Open http://localhost:${PORT}`));