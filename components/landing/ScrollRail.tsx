"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";

// Stands in for the hidden scrollbar: a hairline on the right edge with a small ghost riding down it.
export function ScrollRail() {
  const { scrollYProgress } = useScroll();
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const top = useTransform(p, (v) => `${v * 100}%`);
  const fill = useTransform(p, (v) => `scaleY(${v})`);
  return (
    <div aria-hidden className="pointer-events-none fixed right-3 top-1/2 z-50 hidden h-[44vh] w-px -translate-y-1/2 bg-white/10 sm:right-5 sm:block">
      <motion.div className="absolute inset-0 origin-top bg-gradient-to-b from-ghost/70 to-real/70" style={{ transform: fill }} />
      <motion.svg viewBox="0 0 60 72" className="absolute left-1/2 h-4 w-3.5 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_8px_rgba(201,191,255,0.8)]" style={{ top }}>
        <path d="M30 2C14 2 4 14 4 30v36q4.3-8 8.7 0t8.6 0t8.7 0t8.7 0t8.6 0t8.7 0V30C56 14 46 2 30 2Z" fill="#efeaff" />
        <ellipse cx="22" cy="29" rx="4" ry="6" fill="#0e0b1a" />
        <ellipse cx="38" cy="29" rx="4" ry="6" fill="#0e0b1a" />
      </motion.svg>
    </div>
  );
}
