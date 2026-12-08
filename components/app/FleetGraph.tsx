"use client";

import { motion } from "motion/react";
import { EASE } from "@/components/app/motion";
import { GHOST_PATH } from "@/components/GhostMark";
import { short, usd } from "@/lib/format";

export interface FleetPool {
  address: string;
  name: string;
  volume: number;
}
export interface FleetEdge {
  wi: number;
  pi: number;
  usd: number;
}

const ROW = 40;
const WX = 210;
const PX = 560;

// Wallets on the left as ghosts, the pools they traded on the right, joined by curves that draw in.
// A few sparks travel along the heaviest links, so the money visibly moves between them.
export function FleetGraph({ wallets, pools, edges, label }: { wallets: string[]; pools: FleetPool[]; edges: FleetEdge[]; label: string }) {
  const rows = Math.max(wallets.length, pools.length);
  const height = rows * ROW + 30;
  const wy = (i: number) => 24 + i * ROW + ((rows - wallets.length) * ROW) / 2;
  const py = (i: number) => 24 + i * ROW + ((rows - pools.length) * ROW) / 2;
  const maxUsd = Math.max(1, ...edges.map((e) => e.usd));
  const curve = (e: FleetEdge) => `M${WX + 14},${wy(e.wi)} C${(WX + PX) / 2},${wy(e.wi)} ${(WX + PX) / 2},${py(e.pi)} ${PX - 10},${py(e.pi)}`;
  const heavy = [...edges].sort((a, b) => b.usd - a.usd).slice(0, 6);

  return (
    <motion.svg
      viewBox={`100 0 640 ${height}`}
      className="w-full min-w-[480px] overflow-visible"
      role="img"
      aria-label={label}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
    >
      {edges.map((e, k) => (
        <motion.path
          key={k}
          d={curve(e)}
          fill="none"
          stroke="#c9bfff"
          strokeOpacity={0.18 + 0.5 * (e.usd / maxUsd)}
          strokeWidth={1 + 2 * (e.usd / maxUsd)}
          variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 1.3, delay: 0.3 + k * 0.03, ease: EASE } } }}
        />
      ))}
      {heavy.map((e, k) => (
        <circle key={`s${k}`} r={2.6} fill="#ffe2b8" opacity={0}>
          <animateMotion dur={`${2.6 + (k % 3) * 0.6}s`} begin={`${1.6 + k * 0.4}s`} repeatCount="indefinite" path={curve(e)} />
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur={`${2.6 + (k % 3) * 0.6}s`} begin={`${1.6 + k * 0.4}s`} repeatCount="indefinite" />
        </circle>
      ))}
      {wallets.map((w, i) => (
        <motion.g key={w} variants={{ hidden: { opacity: 0, x: -12 }, show: { opacity: 1, x: 0, transition: { duration: 0.6, delay: i * 0.05 } } }}>
          <g transform={`translate(${WX - 9} ${wy(i) - 11}) scale(0.3)`}>
            <path d={GHOST_PATH} fill="#c9bfff" opacity={0.9} />
            <ellipse cx="22" cy="30" rx="4" ry="6" fill="#0e0b1a" />
            <ellipse cx="38" cy="30" rx="4" ry="6" fill="#0e0b1a" />
          </g>
          <a href={`https://solscan.io/account/${w}`} target="_blank" rel="noreferrer">
            <text x={WX - 22} y={wy(i) + 4} textAnchor="end" className="fill-mist font-mono text-[12px] transition hover:fill-cream">
              {short(w)}
            </text>
          </a>
        </motion.g>
      ))}
      {pools.map((p, i) => (
        <motion.g key={p.address} variants={{ hidden: { opacity: 0, x: 12 }, show: { opacity: 1, x: 0, transition: { duration: 0.6, delay: 0.8 + i * 0.08 } } }}>
          <circle cx={PX} cy={py(i)} r={14} fill="#ffb547" opacity={0.15} />
          <circle cx={PX} cy={py(i)} r={6} fill="#ffb547" />
          <a href={`/pool/${p.address}`}>
            <text x={PX + 22} y={py(i) + 1} className="fill-cream font-display text-[15px] transition hover:fill-ghost">
              {p.name}
            </text>
            <text x={PX + 22} y={py(i) + 16} className="fill-mist font-mono text-[11px]">
              {usd(p.volume)} reported
            </text>
          </a>
        </motion.g>
      ))}
    </motion.svg>
  );
}
