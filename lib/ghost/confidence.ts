// How much a pool's label rests on. A reading, not part of the label itself: it never changes a label or the index.
// Low:    fewer than 100 trades or fewer than 10 wallets were read.
// High:   at least 300 trades and 20 wallets, all from the six one-hour windows spread over the day.
// Medium: anything in between, including pools whose windows were thin and needed the latest trades added.
export type Confidence = "low" | "medium" | "high";

export const CONFIDENCE_RULES = { lowTrades: 100, lowWallets: 10, highTrades: 300, highWallets: 20 } as const;

type Sample = { sampledTrades: number; sampledWallets: number; usedLatestTrades: boolean; label?: string };

export function confidence(p: Sample): { level: Confidence; reasons: string[] } {
  const r = CONFIDENCE_RULES;
  const reasons: string[] = [];
  if (p.sampledTrades < r.lowTrades) reasons.push(`only ${p.sampledTrades} trades read`);
  if (p.sampledWallets < r.lowWallets) reasons.push(`only ${p.sampledWallets} wallets`);
  if (reasons.length) return { level: "low", reasons };

  if (p.sampledTrades < r.highTrades) reasons.push(`${p.sampledTrades} trades read`);
  if (p.sampledWallets < r.highWallets) reasons.push(`${p.sampledWallets} wallets`);
  if (p.usedLatestTrades) reasons.push("leans on the latest trades, not the whole day");
  return { level: reasons.length ? "medium" : "high", reasons };
}
