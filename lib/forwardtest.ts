import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

// The pre-registered forward test: see forward-test/PREREGISTRATION.md. Nothing here may change its rules.
export const FT = {
  snapshotFile: "2026-12-10.json",
  checkpoints: [48, 72] as const,
  dir: "forward-test",
  gradePath: (h: number) => `forward-test/grade-${h}h.json`,
};

export type FtPool = {
  address: string;
  name: string;
  label: string;
  volume0: number;
  volume1: number | null;
  V: number;
  price0: number | null;
  price1: number | null;
  P: number | null;
  listed: boolean;
  missing: boolean;
};

export type FtGroup = {
  n: number;
  medianV: number | null;
  medianP: number | null;
  withPrice: number;
  listed: number;
  missing: number;
  volume0: number;
  volume1: number;
};

export type FtGrade = {
  checkpointHours: number;
  final: boolean;
  t0: string;
  checkpointAt: string;
  gradedAt: string;
  listedFile: string;
  listedFileGeneratedAt: string;
  apiCalls: number;
  tested: FtGroup;
  context: FtGroup;
  hypotheses: { id: string; text: string; value: number | null; held: boolean }[];
  pools: FtPool[];
};

export type FtRecord = {
  file: string;
  sha256: string;
  memo: string;
  network: "mainnet" | "devnet";
  signer: string;
  signature: string;
  recordedAt: string;
};

function readJson<T>(rel: string): T | null {
  const p = path.join(process.cwd(), rel);
  return existsSync(p) ? (JSON.parse(readFileSync(p, "utf8")) as T) : null;
}

export function forwardTest() {
  return {
    record: readJson<FtRecord>(`${FT.dir}/prereg-record.json`),
    grades: FT.checkpoints.map((h) => readJson<FtGrade>(FT.gradePath(h))).filter((g): g is FtGrade => g !== null),
  };
}
