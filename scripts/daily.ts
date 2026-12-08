// Builds today's snapshot and writes it to daily/<day>.json plus daily/latest.json.
// Run: npx tsx --env-file=.env.local scripts/daily.ts   (about 650 CoinGecko API calls)
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CoinGeckoClient } from "../lib/coingecko";
import { buildSnapshot } from "../lib/ghost/snapshot";

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});

async function main() {
  const cg = new CoinGeckoClient(process.env.COINGECKO_API_KEY ?? "");
  const started = Date.now();
  const snap = await buildSnapshot(cg, { pages: Number(process.env.PAGES ?? 5) });
  const dir = path.join(process.cwd(), "daily");
  mkdirSync(dir, { recursive: true });
  const body = JSON.stringify(snap, null, 1);
  writeFileSync(path.join(dir, `${snap.index.day}.json`), body);
  writeFileSync(path.join(dir, "latest.json"), body);
  const i = snap.index;
  const pct = (x: number) => `${(100 * x).toFixed(1)}%`;
  console.log(`day ${i.day} | Ghost Index ${pct(i.ghostIndex)} | pools ${i.poolsScored} | 24h volume $${(i.volumeUsd / 1e6).toFixed(1)}M`);
  console.log(`circular ${i.circularPools} ($${(i.circularVolumeUsd / 1e6).toFixed(1)}M) | bot-dominated ${i.botDominatedPools} | organic ${i.organicPools}`);
  console.log(`fleets ${snap.fleets.length} | jupiter scores ${snap.pools.filter((p) => p.jupiterOrganicScore !== null).length}/${snap.pools.length}`);
  const fileHash = createHash("sha256").update(body).digest("hex");
  console.log(`file sha256 ${fileHash} | API calls ${snap.apiCalls} | ${((Date.now() - started) / 1000).toFixed(0)}s`);
}
