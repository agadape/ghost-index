// Checks that the headline is not one pool's story: the same index without the largest pool, the index with
// every pool counted once (not by volume), and how many pools were circular. Pools with too few trades to judge
// (look-alikes among them) are outside the index to begin with, and are counted here so the page can say so.
type P = { label: string; volume24hUsd: number; circularShare: number };

export type Robustness = {
  scored: number;
  circularPools: number;
  largestShareOfVolume: number;
  withoutLargest: number;
  equalWeight: number;
  leftOut: number;
  leftOutVolumeUsd: number;
};

export function robustness(pools: P[]): Robustness | null {
  const scored = pools.filter((p) => p.label !== "insufficient_data");
  if (scored.length < 2) return null;
  const total = scored.reduce((s, p) => s + p.volume24hUsd, 0);
  const circ = scored.reduce((s, p) => s + p.volume24hUsd * p.circularShare, 0);
  const top = scored.reduce((a, b) => (b.volume24hUsd > a.volume24hUsd ? b : a));
  const left = pools.filter((p) => p.label === "insufficient_data");
  return {
    scored: scored.length,
    circularPools: scored.filter((p) => p.label === "circular").length,
    largestShareOfVolume: top.volume24hUsd / total,
    withoutLargest: (circ - top.volume24hUsd * top.circularShare) / (total - top.volume24hUsd),
    equalWeight: scored.reduce((s, p) => s + p.circularShare, 0) / scored.length,
    leftOut: left.length,
    leftOutVolumeUsd: left.reduce((s, p) => s + p.volume24hUsd, 0),
  };
}
