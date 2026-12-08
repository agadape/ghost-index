import type { PoolRow } from "./ghost/snapshot";

// How our labels line up with Jupiter's Organic Score on the same tokens.
export const JUP_LOW = 20;
export const JUP_HIGH = 50;

export interface CrossCheck {
  circularWithScore: number;
  circularJupLow: number;
  organicWithScore: number;
  organicJupHigh: number;
  disagreements: { pool: PoolRow; reason: string }[];
}

export function crossCheck(pools: PoolRow[]): CrossCheck {
  const scored = pools.filter((p) => p.jupiterOrganicScore !== null && p.label !== "insufficient_data");
  const circular = scored.filter((p) => p.label === "circular");
  const organic = scored.filter((p) => p.label === "organic");
  const disagreements: CrossCheck["disagreements"] = [];
  for (const p of scored) {
    const j = p.jupiterOrganicScore as number;
    if (p.label === "circular" && j >= JUP_LOW) disagreements.push({ pool: p, reason: `Jupiter rates it ${Math.round(j)}, but ${Math.round(100 * p.circularShare)}% of sampled volume is wallets trading back to flat` });
    if (p.label === "bot_dominated" && j >= JUP_HIGH) disagreements.push({ pool: p, reason: `Jupiter rates it ${Math.round(j)} organic, while ${Math.round(100 * p.circularShare)}% of sampled volume comes from a few repeat wallets` });
    if (p.label === "organic" && j < JUP_LOW) disagreements.push({ pool: p, reason: `we see mostly one-way trading, Jupiter rates it ${Math.round(j)}` });
  }
  return {
    circularWithScore: circular.length,
    circularJupLow: circular.filter((p) => (p.jupiterOrganicScore as number) < JUP_LOW).length,
    organicWithScore: organic.length,
    organicJupHigh: organic.filter((p) => (p.jupiterOrganicScore as number) >= JUP_HIGH).length,
    disagreements: disagreements.sort((a, b) => b.pool.volume24hUsd - a.pool.volume24hUsd),
  };
}
