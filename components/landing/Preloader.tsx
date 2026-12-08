"use client";

import { useEffect, useState } from "react";
import { animate, AnimatePresence, motion } from "motion/react";
import { INTRO } from "./intro";

// The opening curtain: counts through what was read today, then lifts to reveal the lamp switching on.
export function Preloader({ pools, trades, wallets, day }: { pools: number; trades: number; wallets: number; day: string }) {
  const [done, setDone] = useState(false);
  const [n, setN] = useState(0);

  useEffect(() => {
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const count = animate(0, 100, { duration: INTRO - 0.45, ease: [0.65, 0, 0.35, 1], onUpdate: setN });
    const lift = setTimeout(() => {
      setDone(true);
      root.style.overflow = "";
    }, (INTRO - 0.25) * 1000);
    return () => {
      count.stop();
      clearTimeout(lift);
      root.style.overflow = "";
    };
  }, []);

  const lines = [`${pools} pools`, `${trades.toLocaleString("en-US")} trades`, `${wallets.toLocaleString("en-US")} wallets`];
  const step = Math.min(lines.length - 1, Math.floor(n / 34));

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="curtain"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.95, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink-deep"
        >
          <motion.svg
            viewBox="0 0 60 72"
            aria-hidden
            className="h-14 w-12 drop-shadow-[0_0_22px_rgba(201,191,255,0.55)]"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          >
            <path d="M30 2C14 2 4 14 4 30v36q4.3-8 8.7 0t8.6 0t8.7 0t8.7 0t8.6 0t8.7 0V30C56 14 46 2 30 2Z" fill="#efeaff" />
            <ellipse cx="22" cy="29" rx="3" ry="4.5" fill="#08060f" />
            <ellipse cx="38" cy="29" rx="3" ry="4.5" fill="#08060f" />
          </motion.svg>
          <p className="mt-8 font-display text-7xl font-medium tabular-nums tracking-[-0.05em] text-cream sm:text-8xl">{Math.round(n)}</p>
          <div className="mt-4 h-5 overflow-hidden text-sm text-mist">
            <AnimatePresence mode="wait">
              <motion.p
                key={step}
                initial={{ y: 18, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -18, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                Reading {lines[step]}
              </motion.p>
            </AnimatePresence>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-px bg-white/10">
            <div className="h-full bg-gradient-to-r from-ghost to-real" style={{ width: `${n}%` }} />
          </div>
          <p className="absolute bottom-6 left-6 font-mono text-[11px] uppercase tracking-[0.2em] text-mist/60">Ghost Index · {day}</p>
          <p className="absolute bottom-6 right-6 font-mono text-[11px] uppercase tracking-[0.2em] text-mist/60">Data · CoinGecko API</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
