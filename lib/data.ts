import attestations from "@/daily/attestations.json";
import latest from "@/daily/latest.json";
import type { Snapshot } from "./ghost/snapshot";
import type { AttestationRecord } from "./onchain";

// The snapshot is read once at build time; the daily job commits a new one and the site redeploys.
export const snapshot = latest as unknown as Snapshot;

const records = attestations as unknown as AttestationRecord[];

// The record for the snapshot shown on the site, matched by day and index value (newest first, mainnet preferred).
export const latestRecord: AttestationRecord | undefined = [...records]
  .reverse()
  .sort((a, b) => (a.network === b.network ? 0 : a.network === "mainnet" ? -1 : 1))
  .find((r) => r.day === snapshot.index.day && r.ghostIndexBps === Math.round(snapshot.index.ghostIndex * 10_000));

export const allPools = [...snapshot.pools, ...(snapshot.established?.pools ?? [])];

export function poolByAddress(address: string) {
  return allPools.find((p) => p.address === address);
}

export function fleetForPool(address: string) {
  return snapshot.fleets.find((f) => f.pools.includes(address));
}
