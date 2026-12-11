import { readSnapshots } from "./history";
import type { PoolRow, Snapshot } from "./ghost/snapshot";

// Pools drop out of the list fast (most within a day), but the daily recaps keep linking to them. A pool page shows
// the pool from the newest snapshot that has it, so every link from an older recap still opens its evidence.
const newestFirst = readSnapshots().reverse();
const poolsOf = (s: Snapshot): PoolRow[] => [...s.pools, ...(s.established?.pools ?? [])];

export const everyPoolAddress = [...new Set(newestFirst.flatMap((s) => poolsOf(s).map((p) => p.address)))];

export function findPool(address: string): { pool: PoolRow; snap: Snapshot; isLatest: boolean } | null {
  for (const [i, snap] of newestFirst.entries()) {
    const pool = poolsOf(snap).find((p) => p.address === address);
    if (pool) return { pool, snap, isLatest: i === 0 };
  }
  return null;
}
