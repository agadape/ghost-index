"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { animate, motion, useInView } from "motion/react";

function CountUp({ to, suffix = "%", decimals = 1 }: { to: number; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 1.8, ease: [0.22, 1, 0.36, 1], onUpdate: setV });
    return () => c.stop();
  }, [inView, to]);
  return (
    <span ref={ref}>
      {v.toFixed(decimals)}
      {suffix}
    </span>
  );
}

// Top-volume pools against established pools: two bars filling to their circular share.
export function Compare({ top, established, topPools, estPools }: { top: number; established: number | null; topPools: number; estPools: number }) {
  const rows = [
    { label: "Top-volume long-tail pools", sub: `${topPools} pools, most only hours old`, v: top, color: "from-rose-400 to-rose-200", text: "text-rose-200" },
    ...(established !== null
      ? [{ label: "Established pools", sub: `${estPools} pools with ≥ $50k liquidity, ≥ 7 days old`, v: established, color: "from-emerald-400 to-emerald-200", text: "text-emerald-200" }]
      : []),
  ];
  return (
    <section className="py-16">
      <motion.h2
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="mx-auto max-w-2xl text-center font-[family-name:var(--font-display)] text-4xl font-bold leading-tight tracking-[-0.02em] text-zinc-50 sm:text-5xl"
      >
        The top of the volume chart
        <br />
        <span className="text-rose-200">is where the ghosts live</span>
      </motion.h2>
      <div className="mx-auto mt-12 max-w-3xl space-y-8">
        {rows.map((r, i) => (
          <div key={r.label}>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-lg font-semibold text-zinc-100">{r.label}</p>
                <p className="text-sm text-zinc-400">{r.sub}</p>
              </div>
              <p className={`font-[family-name:var(--font-display)] text-5xl font-bold ${r.text}`}>
                <CountUp to={r.v * 100} />
              </p>
            </div>
            <div className="mt-3 h-4 overflow-hidden rounded-full bg-white/5">
              <motion.div
                className={`h-full rounded-full bg-gradient-to-r ${r.color}`}
                initial={{ width: 0 }}
                whileInView={{ width: `${r.v * 100}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1.8, delay: i * 0.25, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        ))}
        <p className="text-center text-sm text-zinc-500">Share of 24h volume from wallets that bought and sold back to flat. Data by CoinGecko API.</p>
      </div>
    </section>
  );
}

const SCRIPTS: Record<string, string> = {
  Ս: "Armenian",
  Ѕ: "Cyrillic",
  Ꭰ: "Cherokee",
  Т: "Cyrillic",
  А: "Cyrillic",
  С: "Cyrillic",
  О: "Cyrillic",
  Օ: "Armenian",
};

// Each look-alike letter flips over to show which alphabet it really comes from.
export function Lookalike({ symbol, target, volume, href }: { symbol: string; target: string; volume: string; href: string }) {
  const letters = [...symbol];
  return (
    <section className="py-16">
      <Link href={href} className="block rounded-[2rem] bg-gradient-to-b from-rose-500/10 to-transparent p-8 ring-1 ring-rose-300/20 transition hover:ring-rose-300/40 sm:p-12">
        <p className="text-center text-xs uppercase tracking-[0.35em] text-rose-200/70">Found today</p>
        <h2 className="mx-auto mt-4 max-w-2xl text-center font-[family-name:var(--font-display)] text-3xl font-bold leading-tight tracking-[-0.02em] text-zinc-50 sm:text-5xl">
          This pool says &ldquo;{target}&rdquo;. It isn&apos;t.
        </h2>
        <p className="mt-3 text-center text-sm text-zinc-400">Every letter is borrowed from another alphabet. Real {target} is spelled {[...target].map((c) => `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`).join(" ")}.</p>
        <div className="mt-10 flex justify-center gap-3 sm:gap-5">
          {letters.map((ch, i) => (
            <div key={i} className="[perspective:800px]">
              <motion.div
                initial={{ rotateY: 0 }}
                whileInView={{ rotateY: 180 }}
                viewport={{ once: true, margin: "-120px" }}
                transition={{ duration: 0.9, delay: 0.6 + i * 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-24 w-16 [transform-style:preserve-3d] sm:h-32 sm:w-24"
              >
                <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-white/[0.06] text-5xl font-bold text-zinc-50 ring-1 ring-white/10 [backface-visibility:hidden] sm:text-7xl">
                  {target[i] ?? ch}
                </div>
                <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-rose-400/15 ring-1 ring-rose-300/40 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <span className="text-3xl text-rose-100 sm:text-5xl">{ch}</span>
                  <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-rose-200 sm:text-xs">{SCRIPTS[ch] ?? "other"}</span>
                  <span className="font-mono text-[9px] text-rose-200/60 sm:text-[11px]">U+{ch.codePointAt(0)?.toString(16).toUpperCase().padStart(4, "0")}</span>
                </div>
              </motion.div>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-10 max-w-xl text-center text-zinc-300">
          Spelled with letters from three other alphabets, and reporting <span className="font-semibold text-rose-200">{volume}</span> of 24h volume. Ghost
          Index flags look-alike symbols automatically. <span className="text-zinc-100 underline">See the evidence →</span>
        </p>
      </Link>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="relative py-24 text-center">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-300/10 blur-3xl" />
      <motion.h2
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="relative mx-auto max-w-2xl font-[family-name:var(--font-display)] text-4xl font-bold leading-tight tracking-[-0.02em] text-zinc-50 sm:text-5xl"
      >
        Volume is the first number everyone looks at.
        <br />
        <span className="text-emerald-200">Check it before you trust it.</span>
      </motion.h2>
      <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.4, duration: 0.8 }} className="relative mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/check" className="rounded-full bg-emerald-200 px-6 py-3 text-sm font-semibold text-zinc-950 shadow-[0_0_40px_rgba(167,243,208,0.35)] transition hover:scale-[1.03]">
          Check a token
        </Link>
        <Link href="/today" className="rounded-full px-6 py-3 text-sm font-semibold text-zinc-100 ring-1 ring-white/20 hover:bg-white/5">
          Today&apos;s index
        </Link>
        <Link href="/fleets" className="rounded-full px-6 py-3 text-sm font-semibold text-zinc-100 ring-1 ring-white/20 hover:bg-white/5">
          Wallet fleets
        </Link>
        <Link href="/method" className="rounded-full px-6 py-3 text-sm font-semibold text-zinc-100 ring-1 ring-white/20 hover:bg-white/5">
          How it&apos;s measured
        </Link>
      </motion.div>
    </section>
  );
}
