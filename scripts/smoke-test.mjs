import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const TEST_PORT = 4189;
const BASE = `http://127.0.0.1:${TEST_PORT}`;

const jsFiles = fs
  .readdirSync(ROOT)
  .filter((f) => f.endsWith(".js") || f.endsWith(".mjs"))
  .concat(
    fs.existsSync(path.join(ROOT, "scripts"))
      ? fs
          .readdirSync(path.join(ROOT, "scripts"))
          .filter((f) => f.endsWith(".js") || f.endsWith(".mjs"))
          .map((f) => path.join("scripts", f))
      : []
  );

console.log(`Checking syntax of ${jsFiles.length} JS/MJS files...`);
for (const file of jsFiles) {
  execFileSync(process.execPath, ["--check", path.join(ROOT, file)], { stdio: "inherit" });
}

const hadDataDir = fs.existsSync(path.join(ROOT, "data"));
const serverProc = spawn(process.execPath, [path.join(ROOT, "server.mjs")], {
  env: Object.assign({}, process.env, { PORT: String(TEST_PORT) }),
  stdio: "pipe"
});

async function waitForHealth() {
  for (let i = 0; i < 20; i++) {
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.ok) return await res.json();
    } catch {
      await new Promise((r) => setTimeout(r, 150));
    }
  }
  throw new Error("Server did not become healthy in time");
}

try {
  const health = await waitForHealth();
  if (!health.ok) throw new Error("Health payload not ok");

  const pages = [
    "/index.html",
    "/customer-login.html",
    "/customer.html",
    "/admin-login.html",
    "/admin.html",
    "/recipes.html",
    "/quality.html",
    "/gifting.html",
    "/tests.html"
  ];

  for (const p of pages) {
    const res = await fetch(`${BASE}${p}`);
    if (res.status !== 200) {
      throw new Error(`Expected 200 for ${p}, got ${res.status}`);
    }
  }

  const smokeId = "KD-SMOKE-0001";
  const postRes = await fetch(`${BASE}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: smokeId, total: 195, status: "Scheduled for 10:00 PM Clay Set" })
  });
  if (postRes.status !== 201) throw new Error(`Expected 201 on POST /api/orders, got ${postRes.status}`);

  const patchRes = await fetch(`${BASE}/api/orders/${smokeId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "Delivered" })
  });
  if (patchRes.status !== 200) throw new Error(`Expected 200 on PATCH /api/orders, got ${patchRes.status}`);
  const patched = await patchRes.json();
  if (patched.order.status !== "Delivered") throw new Error("Order patch did not persist");

  console.log(`Smoke test passed (${jsFiles.length} JS checks, ${pages.length} pages, API roundtrip).`);
} finally {
  serverProc.kill();
  if (!hadDataDir && fs.existsSync(path.join(ROOT, "data"))) {
    fs.rmSync(path.join(ROOT, "data"), { recursive: true, force: true });
  }
}
