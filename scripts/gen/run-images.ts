// Batch image generator: calls the z-ai image API with a concurrency pool.
// Usage: bun scripts/gen/run-images.ts [--only=prefix[,prefix]] [--concurrency=4]
import fs from "node:fs";
import path from "node:path";
import ZAI from "/home/z/.bun/install/global/node_modules/z-ai-web-dev-sdk/dist/index.js";
import { assets, type AssetSpec } from "./manifest.ts";

const ROOT = "/home/z/my-project/terminal-40-assets/originals";
const LOG = "/home/z/my-project/terminal-40-assets/gen-log.jsonl";

type Args = { only: string[] | null; concurrency: number };
function parseArgs(): Args {
  const argv = process.argv.slice(2);
  let only: string[] | null = null;
  let concurrency = 4;
  for (const a of argv) {
    if (a.startsWith("--only=")) only = a.slice(7).split(",").filter(Boolean);
    if (a.startsWith("--concurrency=")) concurrency = Number(a.slice(14));
  }
  return { only, concurrency };
}

const args = parseArgs();
fs.mkdirSync(ROOT, { recursive: true });

const queue = assets.filter((a) => {
  if (args.only && !args.only.some((p) => a.id.startsWith(p))) return false;
  const file = path.join(ROOT, `${a.id}.png`);
  return !fs.existsSync(file);
});

console.log(`[images] ${assets.length} total, ${queue.length} queued, concurrency ${args.concurrency}`);

const zai = await ZAI.create();

function log(entry: Record<string, unknown>) {
  fs.appendFileSync(LOG, JSON.stringify({ t: new Date().toISOString(), ...entry }) + "\n");
}

// The image API allows roughly 10–12 generations per minute. Requests are
// spaced globally and 429s are retried with a long back-off.
const SPACING_MS = 6500;
let nextSlot = 0;
async function reserveSlot() {
  const now = Date.now();
  nextSlot = Math.max(nextSlot, now) + SPACING_MS;
  const wait = nextSlot - SPACING_MS - now;
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
}

async function generate(asset: AssetSpec, attempt = 1): Promise<void> {
  const file = path.join(ROOT, `${asset.id}.png`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const started = Date.now();
  try {
    await reserveSlot();
    const res = await zai.images.generations.create({ prompt: asset.prompt, size: asset.size });
    const b64 = res.data?.[0]?.base64;
    if (!b64) throw new Error("empty response");
    const buf = Buffer.from(b64, "base64");
    if (buf.length < 20_000) throw new Error(`suspiciously small image (${buf.length} bytes)`);
    fs.writeFileSync(file, buf);
    console.log(`  ok   ${asset.id} ${(buf.length / 1024).toFixed(0)}KB ${((Date.now() - started) / 1000).toFixed(0)}s`);
    log({ id: asset.id, ok: true, bytes: buf.length, ms: Date.now() - started, attempt });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const limited = msg.includes("429");
    console.log(`  FAIL ${asset.id} attempt ${attempt}: ${msg.slice(0, 120)}`);
    log({ id: asset.id, ok: false, error: msg.slice(0, 500), attempt });
    const maxAttempts = limited ? 20 : 5;
    if (attempt < maxAttempts) {
      await new Promise((r) => setTimeout(r, limited ? 30000 : 4000 * attempt));
      return generate(asset, attempt + 1);
    }
    throw err;
  }
}

let cursor = 0;
let failed = 0;
async function worker() {
  while (cursor < queue.length) {
    const asset = queue[cursor++];
    try {
      await generate(asset);
    } catch {
      failed++;
    }
  }
}

await Promise.all(Array.from({ length: args.concurrency }, worker));
console.log(`[images] done. failed: ${failed}`);
process.exit(failed > 0 ? 1 : 0);
