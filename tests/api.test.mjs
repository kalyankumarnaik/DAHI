import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PORT = 4195;
const BASE = `http://127.0.0.1:${PORT}`;

test("Node API server handles health, orders CRUD, reviews, and 404s", async () => {
  const hadDataDir = fs.existsSync(path.join(ROOT, "data"));
  const proc = spawn(process.execPath, [path.join(ROOT, "server.mjs")], {
    env: Object.assign({}, process.env, { PORT: String(PORT) }),
    stdio: "pipe"
  });

  try {
    let healthy = false;
    for (let i = 0; i < 20; i++) {
      try {
        const res = await fetch(`${BASE}/api/health`);
        if (res.ok) {
          healthy = true;
          break;
        }
      } catch {
        await new Promise((r) => setTimeout(r, 120));
      }
    }
    assert.equal(healthy, true, "Server failed health check");

    for (const privatePath of ["/.env", "/.git/config", "/data/store.json", "/server.mjs", "/package.json", "/tests/api.test.mjs"]) {
      const response = await fetch(`${BASE}${privatePath}`);
      assert.equal(response.status, 403, privatePath);
    }
    assert.equal((await fetch(`${BASE}/index.html`)).status, 200);

    const orderId = "KD-TEST-8844";
    const createRes = await fetch(`${BASE}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: orderId, total: 360, status: "Scheduled for 10:00 PM Clay Set" })
    });
    assert.equal(createRes.status, 201);

    const missingIdRes = await fetch(`${BASE}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ total: 360 })
    });
    assert.equal(missingIdRes.status, 400, "Orders without an ID must be rejected");
    const missingIdBody = await missingIdRes.json();
    assert.equal(missingIdBody.error, "Missing order id");

    const malformedOrderRes = await fetch(`${BASE}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: '{"id":'
    });
    assert.equal(malformedOrderRes.status, 400, "Malformed order JSON must be rejected");


    const listRes = await fetch(`${BASE}/api/orders`);
    assert.equal(listRes.status, 200);
    const listData = await listRes.json();
    assert.equal(listData.orders.some((o) => o.id === orderId), true);

    const patchRes = await fetch(`${BASE}/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Delivered" })
    });
    assert.equal(patchRes.status, 200);
    const patched = await patchRes.json();
    assert.equal(patched.order.status, "Delivered");

    const missRes = await fetch(`${BASE}/api/orders/NONEXISTENT`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Delivered" })
    });
    assert.equal(missRes.status, 404);

    const revRes = await fetch(`${BASE}/api/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: "Test User", rating: 5, note: "Velvety clay curd!" })
    });
    assert.equal(revRes.status, 201);
  } finally {
    proc.kill();
    if (!hadDataDir && fs.existsSync(path.join(ROOT, "data"))) {
      fs.rmSync(path.join(ROOT, "data"), { recursive: true, force: true });
    }
  }
});
