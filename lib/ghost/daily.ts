import type { DailyIndex, ScoredPool } from "./types";

// Ghost Index = volume-weighted circular share across the scored pools, using each pool's 24h volume.
export function dailyIndex(day: string, pools: ScoredPool[]): DailyIndex {
  const scored = pools.filter((p) => p.score.label !== "insufficient_data");
  const volumeUsd = scored.reduce((s, p) => s + p.volume24hUsd, 0);
  const weighted = scored.reduce((s, p) => s + p.score.circularShare * p.volume24hUsd, 0);
  const circular = scored.filter((p) => p.score.label === "circular");
  return {
    day,
    poolsScored: scored.length,
    volumeUsd,
    ghostIndex: volumeUsd > 0 ? weighted / volumeUsd : 0,
    circularPools: circular.length,
    circularVolumeUsd: circular.reduce((s, p) => s + p.volume24hUsd, 0),
    dustPools: scored.filter((p) => p.score.label === "dust").length,
    botDominatedPools: scored.filter((p) => p.score.label === "bot_dominated").length,
    organicPools: scored.filter((p) => p.score.label === "organic").length,
  };
}
