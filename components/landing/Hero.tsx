"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "motion/react";

const GhostScene = dynamic(() => import("./GhostScene"), { ssr: false });

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24, filter: "blur(8px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] as const },
});

export function Hero({ day, ghostIndex, volume }: { day: string; ghostIndex: string; volume: string }) {
  return (
    <section className="relative flex min-h-[100svh] flex-col items-center justify-end overflow-hidden pb-14 text-center">
      <motion.div className="absolute inset-x-0 top-0 h-[68svh] min-h-[420px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}>
        <GhostScene />
      </motion.div>
      <div className="pointer-events-none absolute inset-x-0 top-[56svh] h-[13svh] min-h-[90px] bg-gradient-to-t from-[#05070a] to-transparent" />

      <div className="relative z-10 px-4">
        <motion.p {...rise(1.5)} className="text-xs uppercase tracking-[0.35em] text-emerald-200/70">
          Ghost Index · {day}
        </motion.p>
        <motion.h1
          {...rise(1.7)}
          className="mx-auto mt-4 max-w-4xl font-[family-name:var(--font-display)] text-5xl font-bold leading-[0.98] tracking-[-0.03em] text-zinc-50 sm:text-7xl"
        >
          {ghostIndex} of the hype
          <br />
          is{" "}
          <span className="bg-gradient-to-b from-emerald-100 to-emerald-300 bg-clip-text text-transparent [text-shadow:0_0_40px_rgba(110,231,183,0.35)]">
            ghosts
          </span>
          .
        </motion.h1>
        <motion.p {...rise(1.95)} className="mx-auto mt-5 max-w-xl text-base text-zinc-300 sm:text-lg">
          Of the {volume} traded today in Solana&apos;s top long-tail pools, almost all came from the same wallets buying and selling back.
        </motion.p>
        <motion.div {...rise(2.15)} className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/check"
            className="rounded-full bg-emerald-200 px-6 py-3 text-sm font-semibold text-zinc-950 shadow-[0_0_40px_rgba(167,243,208,0.35)] transition hover:scale-[1.03] hover:bg-emerald-100"
          >
            Check a token before you buy
          </Link>
          <Link href="/today" className="rounded-full px-6 py-3 text-sm font-semibold text-zinc-100 ring-1 ring-white/20 transition hover:bg-white/5">
            See today&apos;s index →
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
