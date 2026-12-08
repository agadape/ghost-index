"use client";

import { animate, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { pct, usd } from "@/lib/format";

export const EASE = [0.22, 1, 0.36, 1] as const;

// Fades a block up into place the first time it scrolls into view.
export function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

// Counts up to a number when it comes into view. kind picks the format, since functions can't cross from server pages.
export function CountUp({ to, kind = "int", digits = 0, delay = 0 }: { to: number; kind?: "int" | "usd" | "pct"; digits?: number; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 1.8, delay, ease: EASE, onUpdate: setV });
    return () => c.stop();
  }, [inView, to, delay]);
  const text = kind === "usd" ? usd(v) : kind === "pct" ? pct(v, digits) : Math.round(v).toLocaleString("en-US");
  return (
    <span ref={ref} className="tabular-nums">
      {text}
    </span>
  );
}

// One bar, the landing's language: amber is volume that stayed real, lilac is volume that went in a circle.
export function Meter({ ghost, className = "h-2", delay = 0 }: { ghost: number; className?: string; delay?: number }) {
  const real = Math.max(0, Math.min(1, 1 - ghost));
  return (
    <div className={`relative flex w-full overflow-hidden rounded-full bg-white/[0.05] ${className}`} role="img" aria-label={`${pct(ghost)} circular, ${pct(real)} real`}>
      <motion.span
        className="h-full bg-real shadow-[0_0_14px_rgba(255,181,71,0.55)]"
        initial={{ width: 0 }}
        whileInView={{ width: `${real * 100}%` }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, delay, ease: EASE }}
      />
      <motion.span
        className="h-full bg-gradient-to-r from-ghost/90 to-ghost/40"
        initial={{ width: 0 }}
        whileInView={{ width: `${ghost * 100}%` }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, delay: delay + 0.15, ease: EASE }}
      />
    </div>
  );
}
