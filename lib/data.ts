import latest from "@/daily/latest.json";
import type { Snapshot } from "./ghost/snapshot";

// The snapshot is read once at build time; the daily job commits a new one and the site redeploys.
export const snapshot = latest as unknown as Snapshot;

export function poolByAddress(address: string) {
  return snapshot.pools.find((p) => p.address === address);
}

export function fleetForPool(address: string) {
  return snapshot.fleets.find((f) => f.pools.includes(address));
}
