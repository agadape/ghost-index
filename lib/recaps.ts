import attestations from "@/daily/attestations.json";
import { recapFor, type DayRecap } from "./ghost/recap";
import { readSnapshots } from "./history";
import type { AttestationRecord } from "./onchain";

// Built once at build time; the daily job commits a new snapshot and the site redeploys with one more day.
const history = readSnapshots();
export const recaps: DayRecap[] = history.map((_, i) => recapFor(history, i));
export const recapByDay = (day: string) => recaps.find((r) => r.day === day);

// The day's Solana record, mainnet preferred, newest first.
export function recordFor(day: string): AttestationRecord | undefined {
  return [...(attestations as unknown as AttestationRecord[])]
    .reverse()
    .sort((a, b) => (a.network === b.network ? 0 : a.network === "mainnet" ? -1 : 1))
    .find((r) => r.day === day);
}
