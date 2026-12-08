"use client";

import { motion } from "motion/react";
import { EASE } from "@/components/app/motion";
import type { HistoryPoint } from "@/lib/history";

const W = 760;
const H = 240;
const PAD = { l: 44, r: 20, t: 16, b: 32 };
const GHOST = "#c9bfff";
const REAL = "#ffb547";

// The index by day: lilac for the top-volume pools, amber for established ones. Lines draw themselves in on view.
export function TrendChart({ points }: { points: HistoryPoint[] }) {
  const n = points.length;
  // With only a day or two of history the points sit on the left, and the rest of the axis waits for the days to come.
  const slots = Math.max(n, 7);
  const x = (i: number) => PAD.l + (i * (W - PAD.l - PAD.r)) / (slots - 1);
  const y = (v: number) => PAD.t + (1 - v) * (H - PAD.t - PAD.b);
  const path = (vals: (number | null)[]) =>
    vals
      .map((v, i) => (v === null ? null : `${x(i)},${y(v)}`))
      .filter(Boolean)
      .map((pt, i) => `${i ? "L" : "M"}${pt}`)
      .join(" ");
  const area = (vals: number[]) => `${path(vals)} L${x(vals.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;
  const last = points[n - 1];

  return (
    <motion.svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full overflow-visible"
      role="img"
      aria-label="Ghost Index by day, top-volume pools versus established pools"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
    >
      <defs>
        <linearGradient id="trend-ghost" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={GHOST} stopOpacity="0.28" />
          <stop offset="1" stopColor={GHOST} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 0.25, 0.5, 0.75, 1].map((g) => (
        <g key={g}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(g)} y2={y(g)} stroke="rgba(255,255,255,0.06)" strokeDasharray={g === 0 ? undefined : "2 5"} />
          <text x={PAD.l - 10} y={y(g) + 4} textAnchor="end" className="fill-mist/60 font-mono text-[10px]">
            {g * 100}%
          </text>
        </g>
      ))}
      {Array.from({ length: slots }, (_, i) => (
        <text key={i} x={x(i)} y={H - 10} textAnchor="middle" className={`font-mono text-[10px] ${i < n ? "fill-mist" : "fill-mist/25"}`}>
          {i < n ? points[i].day.slice(5) : `+${i - n + 1}d`}
        </text>
      ))}

      {n > 1 && (
        <>
          <motion.path d={area(points.map((p) => p.ghostIndex))} fill="url(#trend-ghost)" variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 1.2, delay: 0.6 } } }} />
          <motion.path
            d={path(points.map((p) => p.ghostIndex))}
            fill="none"
            stroke={GHOST}
            strokeWidth={2.5}
            variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 1.6, ease: EASE } } }}
          />
          <motion.path
            d={path(points.map((p) => p.established))}
            fill="none"
            stroke={REAL}
            strokeWidth={2.5}
            variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 1.6, delay: 0.2, ease: EASE } } }}
          />
        </>
      )}

      {points.map((p, i) => (
        <motion.g key={p.day} variants={{ hidden: { opacity: 0, scale: 0.4 }, show: { opacity: 1, scale: 1, transition: { delay: 0.3 + i * 0.05, duration: 0.5 } } }} style={{ transformOrigin: `${x(i)}px ${y(p.ghostIndex)}px` }}>
          <circle cx={x(i)} cy={y(p.ghostIndex)} r={9} fill={GHOST} opacity={0.15} />
          <circle cx={x(i)} cy={y(p.ghostIndex)} r={4} fill={GHOST}>
            <title>{`${p.day}: ${(100 * p.ghostIndex).toFixed(1)}% top-volume`}</title>
          </circle>
          {p.established !== null && (
            <>
              <circle cx={x(i)} cy={y(p.established)} r={9} fill={REAL} opacity={0.15} />
              <circle cx={x(i)} cy={y(p.established)} r={4} fill={REAL}>
                <title>{`${p.day}: ${(100 * p.established).toFixed(1)}% established`}</title>
              </circle>
            </>
          )}
        </motion.g>
      ))}

      {last && (
        <motion.g variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { delay: 0.9, duration: 0.8 } } }}>
          <text x={x(n - 1) + 16} y={y(last.ghostIndex) + 5} className="fill-ghost font-display text-[15px]">
            {(100 * last.ghostIndex).toFixed(1)}% top-volume
          </text>
          {last.established !== null && (
            <text x={x(n - 1) + 16} y={y(last.established) + 5} className="fill-real font-display text-[15px]">
              {(100 * last.established).toFixed(1)}% established
            </text>
          )}
        </motion.g>
      )}
    </motion.svg>
  );
}
