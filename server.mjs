import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const PORT = Number(process.env.PORT || 8000);
const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml"
};

function readStore() {
  try {
    if (!fs.existsSync(STORE_PATH)) return { orders: [], reviews: [] };
    return JSON.parse(fs.readFileSync(STORE_PATH, "utf8"));
  } catch {
    return { orders: [], reviews: [] };
  }
}

function writeStore(data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), "utf8");
}

function sendJson(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = urlObj.pathname;

  if (pathname === "/api/health" && req.method === "GET") {
    return sendJson(res, 200, { ok: true, service: "kumbha-dahi", time: new Date().toISOString() });
  }

  if (pathname === "/api/orders" && req.method === "GET") {
    return sendJson(res, 200, { orders: readStore().orders || [] });
  }

  if (pathname === "/api/orders" && req.method === "POST") {
    try {
      const body = await parseJsonBody(req);
      if (!body || !body.id) return sendJson(res, 400, { error: "Missing order id" });
      const store = readStore();
      if ((store.orders || []).some((order) => order.id === body.id)) {
        return sendJson(res, 409, { error: "Order id already exists" });
      }
      store.orders = [body, ...(store.orders || [])];
      writeStore(store);
      return sendJson(res, 201, { order: body });
    } catch {
      return sendJson(res, 400, { error: "Invalid JSON payload" });
    }
  }

  if (pathname.startsWith("/api/orders/") && req.method === "PATCH") {
    try {
      const id = decodeURIComponent(pathname.slice("/api/orders/".length));
      const patch = await parseJsonBody(req);
      const store = readStore();
      const target = (store.orders || []).find((o) => o.id === id);
      if (!target) return sendJson(res, 404, { error: "Order not found" });
      Object.assign(target, patch);
      writeStore(store);
      return sendJson(res, 200, { order: target });
    } catch {
      return sendJson(res, 400, { error: "Invalid JSON payload" });
    }
  }

  if (pathname === "/api/reviews" && req.method === "GET") {
    return sendJson(res, 200, { reviews: readStore().reviews || [] });
  }

  if (pathname === "/api/reviews" && req.method === "POST") {
    try {
      const body = await parseJsonBody(req);
      if (!body || !body.author || !body.note) return sendJson(res, 400, { error: "Invalid review" });
      const store = readStore();
      store.reviews = [body, ...(store.reviews || [])];
      writeStore(store);
      return sendJson(res, 201, { review: body });
    } catch {
      return sendJson(res, 400, { error: "Invalid JSON payload" });
    }
  }

  // Static File Serving
  const requested = pathname === "/" ? "/index.html" : pathname;
  const publicAsset = /^\/[a-zA-Z0-9_-]+\.(?:html|css|js|webmanifest|xml|txt|png|jpg|svg)$/.test(requested);
  const safePath = path.resolve(ROOT, "." + requested);
  if (!publicAsset || path.dirname(safePath) !== ROOT) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(safePath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Not Found");
    }
    const ext = path.extname(safePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    return res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`Kumbha Dahi server running at http://localhost:${PORT}/index.html`);
});
