"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;
const reveal = {
  initial: { opacity: 0, y: 32, filter: "blur(8px)" },
  whileInView: { opacity: 1, y: 0, filter: "blur(0px)" },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 1, ease: EASE },
};

// One tall column per group: the amber part stays, the lilac part lifts off as a ghost.
function Column({ share, label, sub, delay }: { share: number; label: string; sub: string; delay: number }) {
  const stays = 1 - share;
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-[46svh] max-h-[440px] min-h-[280px] w-20 sm:w-28">
        <motion.div
          className="absolute inset-x-0 bottom-0 rounded-t-sm bg-real shadow-[0_0_40px_rgba(255,181,71,0.25)]"
          initial={{ height: 0 }}
          whileInView={{ height: `${stays * 100}%` }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.2, delay, ease: EASE }}
        />
        <motion.div
          className="absolute inset-x-0 rounded-t-full"
          style={{ bottom: `${stays * 100}%`, height: `${share * 100}%`, transformOrigin: "bottom" }}
          initial={{ scaleY: 0, y: 0, opacity: 1, backgroundColor: "#e9e3d6", filter: "blur(0px)" }}
          whileInView={{
            scaleY: [0, 1, 1],
            y: [0, 0, -70],
            opacity: [1, 1, 0.35],
            backgroundColor: ["#e9e3d6", "#e9e3d6", "#c9bfff"],
            filter: ["blur(0px)", "blur(0px)", "blur(3px)"],
          }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 3, delay, times: [0, 0.35, 1], ease: EASE }}
        >
          <span className="absolute left-1/2 top-9 flex -translate-x-1/2 gap-4 sm:top-12 sm:gap-6" aria-hidden>
            <span className="h-3 w-2 rounded-full bg-ink sm:h-4 sm:w-2.5" />
            <span className="h-3 w-2 rounded-full bg-ink sm:h-4 sm:w-2.5" />
          </span>
        </motion.div>
      </div>
      <p className="mt-8 font-serif text-5xl text-real sm:text-6xl">{(stays * 100).toFixed(1)}%</p>
      <p className="mt-1 text-sm text-cream">{label}</p>
      <p className="text-sm text-mist">{sub}</p>
    </div>
  );
}

export function Compare({ top, established, topPools, estPools }: { top: number; established: number | null; topPools: number; estPools: number }) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-32 text-center">
      <motion.h2 {...reveal} className="mx-auto max-w-3xl font-serif text-4xl leading-[1.05] text-cream sm:text-6xl">
        Older pools <span className="italic text-real">keep</span> their volume.
      </motion.h2>
      <motion.p {...reveal} className="mx-auto mt-5 max-w-lg text-mist">
        Same test, run on pools that have been trading for more than a week.
      </motion.p>
      <div className="mt-20 flex items-end justify-center gap-16 sm:gap-32">
        <Column share={top} label="stays real" sub={`${topPools} busiest long-tail pools`} delay={0} />
        {established !== null && <Column share={established} label="stays real" sub={`${estPools} pools older than a week`} delay={0.5} />}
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

const WORDS: Record<number, string> = { 1: "one", 2: "two", 3: "three", 4: "four", 5: "five" };

// The name reads as the real ticker, then each letter is unmasked as a character from another alphabet.
export function Lookalike({ symbol, target, volume, href }: { symbol: string; target: string; volume: string; href: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-160px" });
  const letters = [...symbol];
  return (
    <section className="mx-auto max-w-6xl px-6 py-32 text-center">
      <motion.h2 {...reveal} className="font-serif text-4xl leading-[1.05] text-cream sm:text-6xl">
        This pool says {target}. <span className="italic text-ghost">It isn&apos;t.</span>
      </motion.h2>
      <div ref={ref} className="mt-16 flex justify-center gap-2 sm:gap-6">
        {letters.map((ch, i) => (
          <div key={i} className="flex w-[18vw] max-w-40 flex-col items-center">
            <div className="relative h-[24vw] max-h-52 w-full">
              <motion.span
                className="absolute inset-0 flex items-center justify-center font-serif text-[22vw] leading-none text-cream sm:text-[11rem]"
                animate={inView ? { opacity: 0, y: -30, filter: "blur(10px)" } : {}}
                transition={{ duration: 0.8, delay: 0.8 + i * 0.45, ease: EASE }}
              >
                {target[i] ?? ch}
              </motion.span>
              <motion.span
                className="absolute inset-0 flex items-center justify-center font-serif text-[22vw] italic leading-none text-ghost [text-shadow:0_0_40px_rgba(201,191,255,0.45)] sm:text-[11rem]"
                initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
                animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
                transition={{ duration: 0.8, delay: 1 + i * 0.45, ease: EASE }}
              >
                {ch}
              </motion.span>
            </div>
            <motion.p
              className="mt-3 text-xs text-mist sm:text-sm"
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ duration: 0.6, delay: 1.3 + i * 0.45 }}
            >
              {SCRIPTS[ch] ?? "Other"}
              <span className="block font-mono text-[10px] text-mist/60 sm:text-xs">U+{ch.codePointAt(0)?.toString(16).toUpperCase().padStart(4, "0")}</span>
            </motion.p>
          </div>
        ))}
      </div>
      <motion.p {...reveal} className="mx-auto mt-14 max-w-lg text-mist">
        Letters from {WORDS[new Set(letters.map((c) => SCRIPTS[c] ?? c)).size] ?? "several"} other alphabets, reporting <span className="text-cream">{volume}</span> of volume today. Ghost Index flags look-alike names on its own.
      </motion.p>
      <motion.div {...reveal}>
        <Link href={href} className="group mt-6 inline-block text-sm font-medium text-ghost">
          See this pool <span className="inline-block transition group-hover:translate-x-1">→</span>
        </Link>
      </motion.div>
    </section>
  );
}

const HEX = "0123456789abcdef";

// The day's fingerprint settles character by character, like a seal being pressed.
function Fingerprint({ value }: { value: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const [settled, setSettled] = useState(0);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const id = setInterval(() => {
      setSettled((s) => Math.min(value.length, s + 1));
      setTick((t) => t + 1);
    }, 28);
    return () => clearInterval(id);
  }, [inView, value.length]);
  const text = [...value].map((c, i) => (i < settled ? c : HEX[(i * i * 31 + i * 7 + tick * 13) % 16])).join("");
  return (
    <p ref={ref} className="mx-auto max-w-3xl break-all font-mono text-sm leading-relaxed text-ghost/80 sm:text-base">
      {text}
    </p>
  );
}

export function Proof({ day, index, sha, href, network }: { day: string; index: string; sha: string; href: string; network: string }) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-32 text-center">
      <motion.h2 {...reveal} className="mx-auto max-w-3xl font-serif text-4xl leading-[1.05] text-cream sm:text-6xl">
        Written onto Solana, <span className="italic text-ghost">every day.</span>
      </motion.h2>
      <motion.p {...reveal} className="mx-auto mt-5 max-w-lg text-mist">
        Each day the number and a fingerprint of the full data are signed on-chain, so anyone can check they weren&apos;t changed later.
      </motion.p>
      <div className="mt-16">
        <p className="font-serif text-6xl text-cream sm:text-7xl">{index}</p>
        <p className="mt-2 text-sm text-mist">
          Ghost Index · {day} · Solana {network}
        </p>
        <div className="mt-8">
          <Fingerprint value={sha} />
        </div>
        <a href={href} target="_blank" rel="noreferrer" className="group mt-8 inline-block text-sm font-medium text-ghost">
          Check the record yourself <span className="inline-block transition group-hover:translate-x-1">↗</span>
        </a>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="relative overflow-hidden px-6 pb-16 pt-32 text-center">
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-80 w-[42rem] max-w-full -translate-x-1/2 rounded-full bg-real/10 blur-3xl" />
      <motion.h2 {...reveal} className="relative mx-auto max-w-4xl font-serif text-5xl leading-[1.02] text-cream sm:text-7xl">
        Volume is the first number everyone looks at.
        <br />
        <span className="italic text-real">Check it before you trust it.</span>
      </motion.h2>
      <motion.div {...reveal} className="relative mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
        <Link
          href="/check"
          className="rounded-full bg-real px-8 py-4 text-sm font-semibold text-ink shadow-[0_0_48px_rgba(255,181,71,0.35)] transition hover:scale-[1.03]"
        >
          Check a token
        </Link>
        {[
          ["/today", "Today's index"],
          ["/fleets", "Wallet fleets"],
          ["/method", "How it's measured"],
        ].map(([href, text]) => (
          <Link key={href} href={href} className="text-sm font-medium text-cream/80 transition hover:text-cream">
            {text}
          </Link>
        ))}
      </motion.div>
      <p className="relative mt-32 text-xs text-mist/70">
        Data by{" "}
        <a className="underline hover:text-cream" href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer">
          CoinGecko API
        </a>
        . Organic Score cross-check by{" "}
        <a className="underline hover:text-cream" href="https://developers.jup.ag" target="_blank" rel="noreferrer">
          Jupiter
        </a>
        . Records on Solana via the Solana Attestation Service.
      </p>
    </section>
  );
}
