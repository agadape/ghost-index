import type { PoolRow, Snapshot } from "./snapshot";

// What changed from one daily snapshot to the next. Pure: takes snapshots, returns numbers.
export interface DayRecap {
  day: string;
  prevDay: string | null;
  nextDay: string | null;
  ghostIndex: number;
  deltaPoints: number | null;
  volumeUsd: number;
  poolsScored: number;
  circularPools: number;
  established: number | null;
  establishedPools: number;
  medianAgeHours: number | null;
  poolsUnderADay: number;
  // Overnight churn: how many of the previous day's listed pools are still in today's list.
  carried: { previous: number; stillListed: number; goneVolumeUsd: number } | null;
  fleets: { count: number; wallets: number; seenBefore: number } | null;
  lookalikes: { address: string; lookalikeOf: string; volumeUsd: number; trades: number; daysRunning: number }[];
  top: Pick<PoolRow, "address" | "name" | "label" | "circularShare" | "volume24hUsd" | "lookalikeOf">[];
}

const median = (xs: number[]) => {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

// history: every snapshot in day order. Returns the recap for history[i].
export function recapFor(history: Snapshot[], i: number): DayRecap {
  const s = history[i];
  const prev = i > 0 ? history[i - 1] : null;
  const at = Date.parse(s.generatedAt);
  const ages = s.pools.filter((p) => p.createdAt).map((p) => (at - Date.parse(p.createdAt!)) / 3600_000);
  const today = new Set(s.pools.map((p) => p.address));

  const carried = prev
    ? {
        previous: prev.pools.length,
        stillListed: prev.pools.filter((p) => today.has(p.address)).length,
        goneVolumeUsd: prev.pools.filter((p) => !today.has(p.address)).reduce((sum, p) => sum + p.volume24hUsd, 0),
      }
    : null;

  const wallets = [...new Set(s.fleets.flatMap((f) => f.wallets))];
  const before = new Set(history.slice(0, i).flatMap((h) => h.fleets.flatMap((f) => f.wallets)));
  const fleets = s.fleets.length > 0 ? { count: s.fleets.length, wallets: wallets.length, seenBefore: wallets.filter((w) => before.has(w)).length } : null;

  // A look-alike's run: consecutive days, ending today, on which the same pool was listed.
  const lookalikes = s.pools
    .filter((p) => p.lookalikeOf)
    .sort((a, b) => b.volume24hUsd - a.volume24hUsd)
    .map((p) => {
      let run = 1;
      for (let j = i - 1; j >= 0 && history[j].pools.some((q) => q.address === p.address); j--) run++;
      return { address: p.address, lookalikeOf: p.lookalikeOf!, volumeUsd: p.volume24hUsd, trades: p.sampledTrades, daysRunning: run };
    });

  const est = s.established && s.established.index.poolsScored > 0 ? s.established.index.ghostIndex : null;

  return {
    day: s.index.day,
    prevDay: prev?.index.day ?? null,
    nextDay: history[i + 1]?.index.day ?? null,
    ghostIndex: s.index.ghostIndex,
    deltaPoints: prev ? (s.index.ghostIndex - prev.index.ghostIndex) * 100 : null,
    volumeUsd: s.index.volumeUsd,
    poolsScored: s.index.poolsScored,
    circularPools: s.index.circularPools,
    established: est,
    establishedPools: s.established?.index.poolsScored ?? 0,
    medianAgeHours: median(ages),
    poolsUnderADay: ages.filter((h) => h < 24).length,
    carried,
    fleets,
    lookalikes,
    top: s.pools
      .filter((p) => p.label !== "insufficient_data")
      .sort((a, b) => b.volume24hUsd - a.volume24hUsd)
      .slice(0, 5)
      .map(({ address, name, label, circularShare, volume24hUsd, lookalikeOf }) => ({ address, name, label, circularShare, volume24hUsd, lookalikeOf })),
  };
}

const money = (x: number) => (x >= 1e9 ? `$${(x / 1e9).toFixed(2)}B` : x >= 1e6 ? `$${(x / 1e6).toFixed(1)}M` : `$${Math.round(x / 1e3)}k`);
const share = (x: number) => `${(100 * x).toFixed(1)}%`;
export const dayShort = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { day: "numeric", month: "short", timeZone: "UTC" });
export const dayName = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

// A draft X thread for the day, in plain objective wording. The site only drafts it; a person posts it.
export function threadFor(r: DayRecap, site: string): string[] {
  const posts = [
    `${dayShort(r.day)}: ${share(r.ghostIndex)} of the ${money(r.volumeUsd)} traded in Solana's ${r.poolsScored} busiest long-tail pools was the same wallets buying and selling back to where they started.\n\nGhost Index, built on @coingecko_api data. ${site}/day/${r.day}`,
  ];
  if (r.carried && r.carried.previous > 0)
    posts.push(
      `Overnight, ${r.carried.previous - r.carried.stillListed} of yesterday's ${r.carried.previous} pools dropped out of the top list. ${money(r.carried.goneVolumeUsd)} of yesterday's reported volume sat in pools that are no longer in it.${
        r.medianAgeHours !== null ? ` The median pool in today's list is ${Math.round(r.medianAgeHours)} hours old.` : ""
      }`,
    );
  for (const l of r.lookalikes.slice(0, 1))
    posts.push(
      `A pool whose symbol imitates "${l.lookalikeOf}" with letters from other alphabets reported ${money(l.volumeUsd)} of 24h volume from ${l.trades} sampled trades.${
        l.daysRunning > 1 ? ` Day ${l.daysRunning} in a row in the top list.` : ""
      } It is not ${l.lookalikeOf}.`,
    );
  if (r.established !== null)
    posts.push(
      `Pools that have held liquidity for at least a week: ${share(r.established)} circular.\n\nCheck a token or a whole wallet before you trust its volume: ${site}/wallet`,
    );
  return posts;
}
