import { confidence } from "@/lib/ghost/confidence";

const STYLE = {
  high: { text: "High confidence", bars: 3 },
  medium: { text: "Medium confidence", bars: 2 },
  low: { text: "Low confidence", bars: 1 },
} as const;

// How much the label rests on: three bars, with the reasons in the tooltip (and spelled out when `detailed`).
export function ConfidenceChip({
  pool,
  detailed = false,
}: {
  pool: { sampledTrades: number; sampledWallets: number; usedLatestTrades: boolean };
  detailed?: boolean;
}) {
  const c = confidence(pool);
  const s = STYLE[c.level];
  const why = c.reasons.length ? c.reasons.join(", ") : `${pool.sampledTrades} trades from ${pool.sampledWallets} wallets, spread over the day`;
  return (
    <span
      title={`${s.text}: ${why}`}
      aria-label={`${s.text}: ${why}`}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs ${c.level === "low" ? "text-ghost" : "text-mist"}`}
    >
      <span className="inline-flex items-end gap-[2px]" aria-hidden>
        {[1, 2, 3].map((b) => (
          <span key={b} className={`w-[3px] rounded-sm ${b <= s.bars ? "bg-current" : "bg-white/[0.08]"}`} style={{ height: 4 + b * 3 }} />
        ))}
      </span>
      {detailed ? (
        <span>
          {s.text}
          <span className="text-mist/60"> · {why}</span>
        </span>
      ) : (
        <span className="sr-only">{s.text}</span>
      )}
    </span>
  );
}
