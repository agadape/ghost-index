import { createHash } from "node:crypto";
import type { CoinGeckoClient } from "../coingecko";
import { jupiterScores } from "../jupiter";
import { dailyIndex } from "./daily";
import { findFleets } from "./fleet";
import { isLongTail, MAJOR_SYMBOLS } from "./majors";
import { lookalikeOf } from "./lookalike";
import { METHOD_VERSION, scorePool, THRESHOLDS } from "./score";
import type { DailyIndex, PoolMeta, PoolScore, ScoredPool, Trade } from "./types";

export const WINDOW_STARTS_H = [24, 20, 16, 12, 6, 1];
const HOUR = 3600_000;

// Only derived numbers are stored: labels, shares, wallet totals. Raw trades are never written out.
export interface PoolRow {
  address: string;
  name: string;
  baseSymbol?: string;
  baseTokenAddress?: string;
  dex?: string;
  volume24hUsd: number;
  reserveUsd: number;
  createdAt?: string;
  label: string;
  circularShare: number;
  top5Share: number;
  dustBuyShare: number;
  activeWindows: number;
  totalWindows: number;
  sampledTrades: number;
  sampledWallets: number;
  usedLatestTrades: boolean;
  lookalikeOf: string | null;
  topWallets: { wallet: string; buyUsd: number; sellUsd: number; trades: number }[];
  jupiterOrganicScore: number | null;
  jupiterOrganicLabel: string | null;
}

export interface FleetRow {
  wallets: string[];
  sharedTokenCount: number;
  pools: string[];
}

export interface Snapshot {
  methodVersion: string;
  generatedAt: string;
  index: DailyIndex;
  pools: PoolRow[];
  fleets: FleetRow[];
  // Comparison set: pools with at least $50k liquidity, at least 7 days old and $100k+ 24h volume.
  established?: { index: DailyIndex; pools: PoolRow[] };
  apiCalls: number;
}

export const ESTABLISHED_FILTER = { reserve_in_usd_min: 50_000, pool_created_hour_min: 168, h24_volume_usd_min: 100_000 } as const;

// Six one-hour windows; if they hold too few trades (bursty pools), the latest 24h trades are added as a fallback.
export async function samplePool(cg: CoinGeckoClient, address: string, nowMs: number): Promise<PoolScore & { fallback: boolean }> {
  const windows: Trade[][] = [];
  for (const h of WINDOW_STARTS_H) windows.push(await cg.poolTrades(address, nowMs - h * HOUR, nowMs - (h - 1) * HOUR));
  const inWindows = windows.reduce((s, w) => s + w.length, 0);
  if (inWindows >= THRESHOLDS.minTrades) return { ...scorePool(windows), fallback: false };
  const seen = new Set(windows.flat().map((t) => `${t.timestamp}|${t.wallet}|${t.usd}`));
  const recent = (await cg.recentPoolTrades(address)).filter((t) => !seen.has(`${t.timestamp}|${t.wallet}|${t.usd}`));
  const score = scorePool([...windows, recent]);
  return { ...score, activeWindows: windows.filter((w) => w.length > 0).length, totalWindows: windows.length, fallback: true };
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

type Sampled = ScoredPool & { fallback: boolean };

async function sampleSet(cg: CoinGeckoClient, pools: PoolMeta[], now: number): Promise<Sampled[]> {
  const sampled = await mapLimit(pools, 3, async (p) => ({ meta: p, s: await samplePool(cg, p.address, now) }));
  return sampled.map(({ meta, s }) => ({ ...meta, score: s, fallback: s.fallback }));
}

export async function buildSnapshot(
  cg: CoinGeckoClient,
  opts: { pages?: number; fleetPools?: number; establishedPages?: number } = {},
): Promise<Snapshot> {
  const now = Date.now() - 2 * 60_000;
  const day = new Date(now).toISOString().slice(0, 10);
  const pools = (await cg.topSolanaPools(opts.pages ?? 5)).filter((p) => isLongTail(p.baseSymbol));
  const scored = await sampleSet(cg, pools, now);

  const establishedMeta = (await cg.topSolanaPools(opts.establishedPages ?? 2, { ...ESTABLISHED_FILTER })).filter((p) =>
    isLongTail(p.baseSymbol),
  );
  const established = await sampleSet(cg, establishedMeta, now);

  const jup = await jupiterScores([
    ...new Set([...scored, ...established].map((p) => p.baseTokenAddress).filter(Boolean) as string[]),
  ]);
  const toRow = (p: Sampled): PoolRow => {
    const j = p.baseTokenAddress ? jup.get(p.baseTokenAddress) : undefined;
    return {
      address: p.address,
      name: p.name,
      baseSymbol: p.baseSymbol,
      baseTokenAddress: p.baseTokenAddress,
      dex: p.dex,
      volume24hUsd: p.volume24hUsd,
      reserveUsd: p.reserveUsd,
      createdAt: p.createdAt,
      label: p.score.label,
      circularShare: p.score.circularShare,
      top5Share: p.score.top5Share,
      dustBuyShare: p.score.dustBuyShare,
      activeWindows: p.score.activeWindows,
      totalWindows: p.score.totalWindows,
      sampledTrades: p.score.trades,
      sampledWallets: p.score.wallets,
      usedLatestTrades: p.fallback,
      lookalikeOf: lookalikeOf(p.baseSymbol) ?? lookalikeOf(p.name.split(" / ")[1]),
      topWallets: p.score.topWallets.map((w) => ({ wallet: w.wallet, buyUsd: w.buyUsd, sellUsd: w.sellUsd, trades: w.trades })),
      jupiterOrganicScore: j?.organicScore ?? null,
      jupiterOrganicLabel: j?.organicScoreLabel ?? null,
    };
  };

  const circular = scored.filter((p) => p.score.label === "circular").slice(0, opts.fleetPools ?? 10);
  const walletPools = new Map<string, Set<string>>();
  for (const p of circular)
    for (const w of p.score.topWallets.slice(0, 3)) {
      if (!walletPools.has(w.wallet)) walletPools.set(w.wallet, new Set());
      walletPools.get(w.wallet)!.add(p.address);
    }
  const walletTokens = await mapLimit([...walletPools.keys()], 4, async (wallet) => ({
    wallet,
    tokens: await cg.walletLongTailTokens(wallet, MAJOR_SYMBOLS),
  }));
  const fleets = findFleets(walletTokens, 5).map((f) => ({
    wallets: f.wallets,
    sharedTokenCount: f.sharedTokens.length,
    pools: [...new Set(f.wallets.flatMap((w) => [...(walletPools.get(w) ?? [])]))],
  }));

  return {
    methodVersion: METHOD_VERSION,
    generatedAt: new Date().toISOString(),
    index: dailyIndex(day, scored),
    pools: scored.map(toRow),
    fleets,
    established: { index: dailyIndex(day, established), pools: established.map(toRow) },
    apiCalls: cg.calls,
  };
}

export function snapshotHash(s: Snapshot): string {
  return createHash("sha256").update(JSON.stringify(s)).digest("hex");
}
