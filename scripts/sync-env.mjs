import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const envPath = fs.existsSync(path.join(rootDir, ".env"))
  ? path.join(rootDir, ".env")
  : path.join(rootDir, ".env.example");

if (!fs.existsSync(envPath)) {
  console.error("Neither .env nor .env.example was found.");
  process.exit(1);
}

const raw = fs.readFileSync(envPath, "utf8");
const parsed = {};

for (const line of raw.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eqIndex = trimmed.indexOf("=");
  if (eqIndex === -1) continue;
  const key = trimmed.slice(0, eqIndex).trim();
  const value = trimmed.slice(eqIndex + 1).trim();
  if (value === "true") parsed[key] = true;
  else if (value === "false") parsed[key] = false;
  else if (value !== "" && !Number.isNaN(Number(value))) parsed[key] = Number(value);
  else parsed[key] = value;
}

const output = `(function (global) {
  "use strict";

  // Generated from ${path.basename(envPath)} via scripts/sync-env.mjs
  global.KUMBHA_ENV = ${JSON.stringify(parsed, null, 2)};
})(window);
`;

fs.writeFileSync(path.join(rootDir, "env.config.js"), output, "utf8");
console.log("Synced env.config.js from", path.basename(envPath));
