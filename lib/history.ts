import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Snapshot } from "./ghost/snapshot";

export interface HistoryPoint {
  day: string;
  ghostIndex: number;
  established: number | null;
  volumeUsd: number;
}

// Read once at build time from the committed daily snapshots.
export function readHistory(): HistoryPoint[] {
  const dir = path.join(process.cwd(), "daily");
  return readdirSync(dir)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .sort()
    .map((f) => {
      const s = JSON.parse(readFileSync(path.join(dir, f), "utf8")) as Snapshot;
      return {
        day: s.index.day,
        ghostIndex: s.index.ghostIndex,
        established: s.established && s.established.index.poolsScored > 0 ? s.established.index.ghostIndex : null,
        volumeUsd: s.index.volumeUsd,
      };
    });
}

// Every committed daily snapshot, oldest first, read once at build time.
export function readSnapshots(): Snapshot[] {
  const dir = path.join(process.cwd(), "daily");
  return readdirSync(dir)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .sort()
    .map((f) => JSON.parse(readFileSync(path.join(dir, f), "utf8")) as Snapshot);
}
