// Live check of the scoring engine on real CoinGecko data (about 90 API calls).
// Run: npx tsx --env-file=.env.local scripts/check-live.ts
import { CoinGeckoClient } from "../lib/coingecko";
import { dailyIndex } from "../lib/ghost/daily";
import { findFleets } from "../lib/ghost/fleet";
import { isLongTail, MAJOR_SYMBOLS } from "../lib/ghost/majors";
import { scorePool } from "../lib/ghost/score";
import type { ScoredPool } from "../lib/ghost/types";

const HOUR = 3600_000;
const WINDOW_STARTS_H = [24, 20, 16, 12, 6, 1];
const POOLS = Number(process.env.POOLS ?? 12);

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});

async function main() {
const cg = new CoinGeckoClient(process.env.COINGECKO_API_KEY ?? "");
const now = Date.now() - 2 * 60_000;

const candidates = (await cg.topSolanaPools(2)).filter((p) => isLongTail(p.baseSymbol)).slice(0, POOLS);
const scored: ScoredPool[] = [];
for (const p of candidates) {
  const windows = [];
  for (const h of WINDOW_STARTS_H) windows.push(await cg.poolTrades(p.address, now - h * HOUR, now - (h - 1) * HOUR));
  scored.push({ ...p, score: scorePool(windows) });
}

const pct = (x: number) => `${Math.round(100 * x)}%`;
const usd = (x: number) => `$${(x / 1e6).toFixed(1)}M`;
for (const p of scored) {
  const s = p.score;
  console.log(
    `${p.name.padEnd(22)} ${s.label.padEnd(17)} circular ${pct(s.circularShare).padStart(4)} | vol24 ${usd(p.volume24hUsd)} | trades ${s.trades} | wallets ${s.wallets} | active ${s.activeWindows}/${s.totalWindows} | dust buys ${pct(s.dustBuyShare)}`,
  );
}

const d = dailyIndex(new Date().toISOString().slice(0, 10), scored);
console.log(`\nGhost Index (volume-weighted circular share): ${pct(d.ghostIndex)} over ${d.poolsScored} pools, ${usd(d.volumeUsd)}`);
console.log(`circular ${d.circularPools} (${usd(d.circularVolumeUsd)}) | bot-dominated ${d.botDominatedPools} | organic ${d.organicPools}`);

const circularWallets = scored
  .filter((p) => p.score.label === "circular")
  .slice(0, 5)
  .flatMap((p) => p.score.topWallets.slice(0, 3).map((w) => w.wallet));
const walletTokens = [];
for (const w of [...new Set(circularWallets)]) walletTokens.push({ wallet: w, tokens: await cg.walletLongTailTokens(w, MAJOR_SYMBOLS) });
const fleets = findFleets(walletTokens, 5);
console.log(`\nFleets among ${walletTokens.length} top circular-pool wallets: ${fleets.length}`);
fleets.slice(0, 3).forEach((f, i) => console.log(`  fleet ${i + 1}: ${f.wallets.length} wallets, ${f.sharedTokens.length} shared long-tail tokens`));
console.log(`\nAPI calls: ${cg.calls}`);
}
