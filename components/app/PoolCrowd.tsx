"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { EASE } from "@/components/app/motion";
import { GHOST_PATH } from "@/components/GhostMark";
import { LABEL_COLOR, LABEL_TEXT, usd } from "@/lib/format";

export interface CrowdPool {
  address: string;
  name: string;
  label: string;
  volume: number;
}

const ORDER = ["circular", "dust", "bot_dominated", "organic"];

// Every scored pool as one small figure, sized by its volume and coloured by its pattern.
// The crowd makes the share obvious before anyone reads a number.
export function PoolCrowd({ pools }: { pools: CrowdPool[] }) {
  const max = Math.max(...pools.map((p) => p.volume));
  const sorted = [...pools].sort((a, b) => ORDER.indexOf(a.label) - ORDER.indexOf(b.label) || b.volume - a.volume);
  const counts = ORDER.map((l) => [l, pools.filter((p) => p.label === l).length] as const).filter(([, c]) => c > 0);

  return (
    <div>
      <motion.ul
        className="flex flex-wrap items-end gap-x-1 gap-y-2 sm:gap-x-1.5 sm:gap-y-3"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
        transition={{ staggerChildren: 0.012 }}
      >
        {sorted.map((p) => {
          const size = Math.round(16 + Math.sqrt(p.volume / max) * 34);
          const color = LABEL_COLOR[p.label] ?? LABEL_COLOR.insufficient_data;
          const ghostly = p.label === "circular" || p.label === "dust";
          return (
            <motion.li
              key={p.address}
              className="group relative"
              variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}
            >
              <Link href={`/pool/${p.address}`} aria-label={`${p.name}: ${LABEL_TEXT[p.label]}, ${usd(p.volume)}`} className="block">
                <svg
                  viewBox="0 0 60 70"
                  style={{ "--s": `${size}px`, color, filter: `drop-shadow(0 0 ${ghostly ? 6 : 4}px ${color}66)` } as React.CSSProperties}
                  className={`aspect-[60/70] w-[calc(var(--s)*0.5)] transition duration-300 group-hover:-translate-y-1 sm:w-[var(--s)] ${ghostly ? "opacity-80" : ""}`}
                >
                  {ghostly ? <path d={GHOST_PATH} fill="currentColor" /> : <rect x="6" y="4" width="48" height="66" rx="6" fill="currentColor" />}
                  {ghostly && (
                    <>
                      <ellipse cx="22" cy="30" rx="4" ry="6" fill="#0e0b1a" />
                      <ellipse cx="38" cy="30" rx="4" ry="6" fill="#0e0b1a" />
                    </>
                  )}
                </svg>
              </Link>
              <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink-deep/95 px-3 py-1 text-xs text-cream opacity-0 ring-1 ring-white/10 transition group-hover:opacity-100">
                {p.name} · {usd(p.volume)}
              </span>
            </motion.li>
          );
        })}
      </motion.ul>
      <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-mist">
        {counts.map(([l, c]) => (
          <span key={l} className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ background: LABEL_COLOR[l] }} />
            <span className="font-display text-base text-cream">{c}</span> {LABEL_TEXT[l].toLowerCase()}
          </span>
        ))}
        <span className="text-mist/60">· ghosts are pools whose volume mostly went in a circle · size is 24h volume</span>
      </p>
    </div>
  );
}
