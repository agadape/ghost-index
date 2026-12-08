import type { HistoryPoint } from "@/lib/history";

const W = 720;
const H = 220;
const PAD = { l: 44, r: 16, t: 12, b: 28 };

export function TrendChart({ points }: { points: HistoryPoint[] }) {
  if (points.length < 2) {
    return (
      <p className="text-sm text-zinc-400">
        History starts on {points[0]?.day ?? "the first snapshot"}. A new point is added every day at 00:30 UTC.
      </p>
    );
  }
  const x = (i: number) => PAD.l + (i * (W - PAD.l - PAD.r)) / (points.length - 1);
  const y = (v: number) => PAD.t + (1 - v) * (H - PAD.t - PAD.b);
  const line = (vals: (number | null)[]) =>
    vals
      .map((v, i) => (v === null ? null : `${x(i)},${y(v)}`))
      .filter(Boolean)
      .join(" ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Ghost Index by day, top-volume pools versus established pools">
      {[0, 0.25, 0.5, 0.75, 1].map((g) => (
        <g key={g}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(g)} y2={y(g)} stroke="rgb(255 255 255 / 0.08)" />
          <text x={PAD.l - 8} y={y(g) + 4} textAnchor="end" className="fill-zinc-500 text-[11px]">
            {g * 100}%
          </text>
        </g>
      ))}
      <polyline points={line(points.map((p) => p.ghostIndex))} fill="none" stroke="rgb(253 164 175)" strokeWidth={2.5} />
      <polyline points={line(points.map((p) => p.established))} fill="none" stroke="rgb(110 231 183)" strokeWidth={2.5} />
      {points.map((p, i) => (
        <g key={p.day}>
          <circle cx={x(i)} cy={y(p.ghostIndex)} r={3.5} fill="rgb(253 164 175)">
            <title>{`${p.day}: ${(100 * p.ghostIndex).toFixed(1)}% top-volume`}</title>
          </circle>
          {p.established !== null && (
            <circle cx={x(i)} cy={y(p.established)} r={3.5} fill="rgb(110 231 183)">
              <title>{`${p.day}: ${(100 * p.established).toFixed(1)}% established`}</title>
            </circle>
          )}
          <text x={x(i)} y={H - 8} textAnchor="middle" className="fill-zinc-500 text-[11px]">
            {p.day.slice(5)}
          </text>
        </g>
      ))}
    </svg>
  );
}
