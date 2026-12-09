// Stress-tests the daily method on live CoinGecko data and writes only derived numbers to validation/.
// Run: npx tsx --env-file=<env file> scripts/validate.mts   (roughly 1,000–2,000 API calls)
//
// 1. Sample depth: the daily run reads the first 300 trades of each one-hour window. Here every window is
//    read to the end with cursor pagination (up to MAX_PAGES pages) and both results are compared.
// 2. Anomalous trades: CoinGecko drops trades it flags as anomalous by default. The first page of each window
//    is read again with include_anomalous=true.
// 3. Threshold: the share is recomputed with the "ended flat" tolerance at 5%, 10%, 20% (the method) and 30%.
// 4. Speed: how much of the circular volume comes from wallets whose trades all fall within 60 seconds,
//    the footprint of arbitrage and sandwich bots rather than slower round-trips.
// 5. Control: pools CoinGecko itself rates well (GT Score of at least 75, listed on CoinGecko) are run through
//    the exact daily method, to see how often the method calls a well-rated pool circular.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CoinGeckoClient } from "../lib/coingecko";
import { isLongTail } from "../lib/ghost/majors";
import { isFlat, labelFor, scorePool, THRESHOLDS, walletFlows } from "../lib/ghost/score";
import { samplePool, WINDOW_STARTS_H, type Snapshot } from "../lib/ghost/snapshot";
import type { Trade } from "../lib/ghost/types";

const HOUR = 3600_000;
const MAX_PAGES = Number(process.env.MAX_PAGES ?? 6);
const ANOMALOUS_POOLS = 20;
const CONTROL_PAGES = 2;
const TOLERANCES = [0.05, 0.1, 0.2, 0.3];
const FAST_SECONDS = 60;

const snap = JSON.parse(readFileSync("daily/latest.json", "utf8")) as Snapshot;
const cg = new CoinGeckoClient(process.env.COINGECKO_API_KEY ?? "");
const now = Date.now() - 2 * 60_000;
const windows = WINDOW_STARTS_H.map((h) => [now - h * HOUR, now - (h - 1) * HOUR] as const);

async function pool<T, R>(items: T[], limit: number, fn: (x: T, i: number) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

// All pages of one window, kept per page so "first page only" can be rebuilt from the same fetch.
async function windowPages(address: string, from: number, to: number) {
  const pages: Trade[][] = [];
  let cursor: string | undefined;
  let complete = false;
  for (let i = 0; i < MAX_PAGES; i++) {
    const r = await cg.poolTradesPage(address, from, to, { cursor });
    pages.push(r.trades);
    if (!r.next) {
      complete = true;
      break;
    }
    cursor = r.next;
  }
  return { pages, complete };
}

function shareAt(trades: Trade[], tolerance: number) {
  const flows = walletFlows(trades);
  const total = flows.reduce((s, w) => s + w.buyUsd + w.sellUsd, 0);
  const flat = flows.filter((w) => isFlat(w, tolerance)).reduce((s, w) => s + w.buyUsd + w.sellUsd, 0);
  return total > 0 ? flat / total : 0;
}

// Share of circular volume from wallets whose trades in the sample all sit within FAST_SECONDS.
function fastShare(trades: Trade[]) {
  const byWallet = new Map<string, Trade[]>();
  for (const t of trades) byWallet.set(t.wallet, [...(byWallet.get(t.wallet) ?? []), t]);
  let flatUsd = 0;
  let fastUsd = 0;
  for (const w of walletFlows(trades).filter((f) => isFlat(f))) {
    const ts = byWallet.get(w.wallet)!.map((t) => Date.parse(t.timestamp));
    const usd = w.buyUsd + w.sellUsd;
    flatUsd += usd;
    if ((Math.max(...ts) - Math.min(...ts)) / 1000 <= FAST_SECONDS) fastUsd += usd;
  }
  return { flatUsd, fastUsd };
}

// Volume-weighted index over the pools that have enough trades under a given variant.
function index(rows: { volume: number; share: number | null }[]) {
  const ok = rows.filter((r) => r.share !== null) as { volume: number; share: number }[];
  const vol = ok.reduce((s, r) => s + r.volume, 0);
  return { pools: ok.length, volumeUsd: vol, ghostIndex: vol > 0 ? ok.reduce((s, r) => s + r.share * r.volume, 0) / vol : 0 };
}

async function main() {
  const started = Date.now();
  const targets = snap.pools.filter((p) => p.label !== "insufficient_data");
  console.log(`depth test on ${targets.length} pools, up to ${MAX_PAGES} pages per window`);

  const depth = await pool(targets, 3, async (p) => {
    const ws = [];
    for (const [from, to] of windows) ws.push(await windowPages(p.address, from, to));
    const first = ws.map((w) => w.pages[0] ?? []);
    const full = ws.map((w) => w.pages.flat());
    const a = scorePool(first);
    const b = scorePool(full);
    const allTrades = full.flat();
    const fast = fastShare(allTrades);
    return {
      address: p.address,
      name: p.name,
      volume24hUsd: p.volume24hUsd,
      firstPage: { trades: a.trades, share: a.circularShare, label: a.label },
      allPages: { trades: b.trades, share: b.circularShare, label: b.label, complete: ws.every((w) => w.complete) },
      byTolerance: Object.fromEntries(TOLERANCES.map((t) => [String(t), allTrades.length >= THRESHOLDS.minTrades ? shareAt(allTrades, t) : null])),
      fast,
    };
  });

  // include_anomalous on the first page of each window, for the largest pools by reported volume.
  const anomTargets = [...targets].sort((a, b) => b.volume24hUsd - a.volume24hUsd).slice(0, ANOMALOUS_POOLS);
  const anomalous = await pool(anomTargets, 3, async (p) => {
    const def = [];
    const inc = [];
    for (const [from, to] of windows) {
      def.push((await cg.poolTradesPage(p.address, from, to)).trades);
      inc.push((await cg.poolTradesPage(p.address, from, to, { includeAnomalous: true })).trades);
    }
    const a = scorePool(def);
    const b = scorePool(inc);
    return {
      address: p.address,
      name: p.name,
      volume24hUsd: p.volume24hUsd,
      excluded: { trades: a.trades, share: a.circularShare },
      included: { trades: b.trades, share: b.circularShare },
    };
  });

  // Control set: CoinGecko's own quality filters, scored with the exact daily method.
  const controlMeta = (await cg.topSolanaPools(CONTROL_PAGES, { checks: "good_gt_score,on_coingecko" })).filter(
    (p, i, all) => all.findIndex((q) => q.address === p.address) === i,
  );
  const control = await pool(controlMeta, 3, async (p) => {
    const s = await samplePool(cg, p.address, now);
    return {
      address: p.address,
      name: p.name,
      longTail: isLongTail(p.baseSymbol),
      volume24hUsd: p.volume24hUsd,
      trades: s.trades,
      share: s.circularShare,
      label: s.label,
    };
  });

  const enough = (n: number) => n >= THRESHOLDS.minTrades;
  const both = depth.filter((d) => enough(d.firstPage.trades) && enough(d.allPages.trades));
  const flatUsd = depth.reduce((s, d) => s + d.fast.flatUsd, 0);
  const fastUsd = depth.reduce((s, d) => s + d.fast.fastUsd, 0);
  const labelCount = (rows: { label: string }[]) => rows.reduce<Record<string, number>>((m, r) => ((m[r.label] = (m[r.label] ?? 0) + 1), m), {});

  const result = {
    day: snap.index.day,
    ranAt: new Date().toISOString(),
    methodVersion: snap.methodVersion,
    publishedIndex: snap.index.ghostIndex,
    depth: {
      maxPages: MAX_PAGES,
      pools: both.length,
      tradesFirstPage: both.reduce((s, d) => s + d.firstPage.trades, 0),
      tradesAllPages: both.reduce((s, d) => s + d.allPages.trades, 0),
      poolsFullyRead: both.filter((d) => d.allPages.complete).length,
      sameLabel: both.filter((d) => d.firstPage.label === d.allPages.label).length,
      meanAbsShareDiff: both.reduce((s, d) => s + Math.abs(d.firstPage.share - d.allPages.share), 0) / (both.length || 1),
      indexFirstPage: index(both.map((d) => ({ volume: d.volume24hUsd, share: d.firstPage.share }))),
      indexAllPages: index(both.map((d) => ({ volume: d.volume24hUsd, share: d.allPages.share }))),
      changedLabels: both
        .filter((d) => d.firstPage.label !== d.allPages.label)
        .map((d) => ({ address: d.address, name: d.name, from: d.firstPage.label, to: d.allPages.label, firstShare: d.firstPage.share, allShare: d.allPages.share })),
    },
    tolerance: TOLERANCES.map((t) => ({
      tolerance: t,
      ...index(depth.map((d) => ({ volume: d.volume24hUsd, share: d.byTolerance[String(t)] }))),
      circularPools: depth.filter((d) => d.byTolerance[String(t)] !== null && labelFor(d.byTolerance[String(t)]!, d.allPages.trades) === "circular").length,
    })),
    speed: { seconds: FAST_SECONDS, circularUsd: flatUsd, fastUsd, fastShare: flatUsd > 0 ? fastUsd / flatUsd : 0 },
    anomalous: {
      pools: anomalous.length,
      tradesExcluded: anomalous.reduce((s, a) => s + a.excluded.trades, 0),
      tradesIncluded: anomalous.reduce((s, a) => s + a.included.trades, 0),
      indexExcluded: index(anomalous.map((a) => ({ volume: a.volume24hUsd, share: enough(a.excluded.trades) ? a.excluded.share : null }))),
      indexIncluded: index(anomalous.map((a) => ({ volume: a.volume24hUsd, share: enough(a.included.trades) ? a.included.share : null }))),
    },
    control: {
      filter: "megafilter checks=good_gt_score,on_coingecko, Solana, top by 24h volume",
      pools: control.length,
      labels: labelCount(control),
      longTailLabels: labelCount(control.filter((c) => c.longTail)),
      rows: control.map((c) => ({ ...c, share: Math.round(c.share * 1000) / 1000 })),
    },
    apiCalls: cg.calls,
  };

  const dir = path.join(process.cwd(), "validation");
  mkdirSync(dir, { recursive: true });
  const body = JSON.stringify(result, null, 1);
  writeFileSync(path.join(dir, `${result.day}.json`), body);
  writeFileSync(path.join(dir, "latest.json"), body);

  const pct = (x: number) => `${(100 * x).toFixed(1)}%`;
  const d = result.depth;
  console.log(`depth: ${d.pools} pools, ${d.tradesFirstPage} -> ${d.tradesAllPages} trades, fully read ${d.poolsFullyRead}`);
  console.log(`  index first page ${pct(d.indexFirstPage.ghostIndex)} vs all pages ${pct(d.indexAllPages.ghostIndex)}; same label ${d.sameLabel}/${d.pools}; mean |diff| ${pct(d.meanAbsShareDiff)}`);
  for (const t of result.tolerance) console.log(`tolerance ${pct(t.tolerance)}: index ${pct(t.ghostIndex)} over ${t.pools} pools, circular ${t.circularPools}`);
  console.log(`speed: ${pct(result.speed.fastShare)} of circular volume from wallets done within ${FAST_SECONDS}s`);
  const an = result.anomalous;
  console.log(`anomalous: trades ${an.tradesExcluded} -> ${an.tradesIncluded}; index ${pct(an.indexExcluded.ghostIndex)} -> ${pct(an.indexIncluded.ghostIndex)}`);
  console.log(`control: ${result.control.pools} pools`, result.control.labels, "long tail", result.control.longTailLabels);
  console.log(`API calls ${cg.calls} | ${((Date.now() - started) / 1000).toFixed(0)}s`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
