"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView } from "motion/react";
import { Heading } from "./Heading";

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
      <p className="mt-8 font-display font-medium tracking-[-0.04em] text-5xl text-real sm:text-6xl">{(stays * 100).toFixed(1)}%</p>
      <p className="mt-1 text-sm text-cream">{label}</p>
      <p className="text-sm text-mist">{sub}</p>
    </div>
  );
}

export function Compare({ top, established, topPools, estPools }: { top: number; established: number | null; topPools: number; estPools: number }) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-32 text-center">
      <Heading parts={["Older pools ", ["keep", "text-real"], " their volume."]} className="mx-auto max-w-3xl text-4xl leading-[1.05] sm:text-6xl" />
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
    <section className="relative overflow-hidden px-6 py-32 text-center">
      <GlyphWall />
      <div className="relative mx-auto max-w-6xl">
        <Heading parts={[`This pool says ${target}. `, ["It isn't.", "text-ghost"]]} className="text-4xl leading-[1.05] sm:text-6xl" />
        <div ref={ref} className="mt-16 flex justify-center gap-2 sm:gap-6">
          {letters.map((ch, i) => (
            <div key={i} className="flex w-[18vw] max-w-40 flex-col items-center">
              <div className="relative h-[24vw] max-h-52 w-full">
                <motion.span
                  className="absolute inset-0 flex items-center justify-center font-display font-medium tracking-[-0.04em] text-[22vw] leading-none text-cream sm:text-[11rem]"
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
      </div>
    </section>
  );
}

const GLYPHS = "ՍЅᎠТАСОЕՕΑΒΕΗΙΚΜΝΟΡΤΧΥΖаеорсухіјѕԁһӏոսᏚᎪᎬᎻ";

// Rows of letters that pass for Latin but are not, drifting slowly behind the reveal.
function GlyphWall() {
  const chars = [...GLYPHS];
  const rows = Array.from({ length: 7 }, (_, r) => [...chars.slice(r * 5), ...chars.slice(0, r * 5)].join(" "));
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-4 opacity-[0.07] [mask-image:radial-gradient(ellipse_at_center,rgba(0,0,0,0.25)_15%,black_55%,transparent_85%)]"
    >
      {rows.map((row, r) => (
        <div key={r} className={`flex w-max gap-[0.6em] whitespace-nowrap font-display text-5xl tracking-[0.25em] text-ghost sm:text-7xl ${r % 2 ? "marquee-reverse" : "marquee"}`}>
          <span>{row}</span>
          <span>{row}</span>
        </div>
      ))}
    </div>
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

// A seal ring that turns slowly around the day's number, like a stamp on a document.
function Seal({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <div className="relative mx-auto flex h-[300px] w-[300px] items-center justify-center sm:h-[380px] sm:w-[380px]">
      <div className="absolute inset-10 rounded-full bg-[radial-gradient(circle,rgba(139,124,246,0.22),transparent_70%)]" />
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full animate-[spin_70s_linear_infinite] will-change-transform motion-reduce:animate-none" aria-hidden>
        <defs>
          <path id="seal-ring" d="M200,200 m-168,0 a168,168 0 1,1 336,0 a168,168 0 1,1 -336,0" />
        </defs>
        <circle cx="200" cy="200" r="194" fill="none" stroke="rgba(201,191,255,0.2)" />
        <circle cx="200" cy="200" r="142" fill="none" stroke="rgba(201,191,255,0.16)" strokeDasharray="2 7" />
        <text className="fill-ghost/75 font-mono text-[13px] uppercase">
          <textPath href="#seal-ring" textLength={1045} lengthAdjust="spacing">
            {text + text}
          </textPath>
        </text>
      </svg>
      <div className="relative">{children}</div>
    </div>
  );
}

export function Proof({ day, index, sha, href, network }: { day: string; index: string; sha: string; href: string; network: string }) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-32 text-center">
      <Heading parts={["Written onto Solana, ", ["every day.", "text-ghost"]]} className="mx-auto max-w-4xl text-4xl leading-[1.05] sm:text-6xl" />
      <motion.p {...reveal} className="mx-auto mt-5 max-w-lg text-mist">
        Each day the number and a fingerprint of the full data are signed on-chain, so anyone can check they weren&apos;t changed later.
      </motion.p>
      <div className="mt-14">
        <Seal text={`Ghost Index · ${day} · Solana ${network} · signed daily · method v2 · `}>
          <p className="font-display text-6xl font-medium tracking-[-0.04em] text-cream sm:text-7xl">{index}</p>
          <p className="mt-2 text-sm text-mist">{day}</p>
        </Seal>
        <div className="mt-10">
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
    <section className="relative overflow-hidden px-6 pt-44 text-center">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 flex justify-center">
        <div className="absolute top-0 h-24 w-px bg-gradient-to-b from-transparent to-white/25" />
        <motion.div
          className="absolute top-24 h-3 w-16 rounded-b-full bg-[#ffe2b8] shadow-[0_0_48px_14px_rgba(255,201,135,0.5)]"
          initial={{ opacity: 0.1 }}
          whileInView={{ opacity: [0.1, 1, 0.25, 1] }}
          viewport={{ once: true, margin: "-120px" }}
          transition={{ duration: 1.3, times: [0, 0.3, 0.5, 1] }}
        />
        <motion.div
          className="absolute top-[6.6rem] h-[46rem] w-[68rem] max-w-[170vw] bg-gradient-to-b from-[rgba(255,201,135,0.17)] via-[rgba(255,201,135,0.05)] to-transparent blur-[2px] [clip-path:polygon(46.5%_0,53.5%_0,100%_100%,0_100%)]"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: [0, 1, 0.3, 1] }}
          viewport={{ once: true, margin: "-120px" }}
          transition={{ duration: 1.3, times: [0, 0.3, 0.5, 1] }}
        />
      </div>
      <motion.svg
        viewBox="0 0 60 72"
        aria-hidden
        className="relative mx-auto mb-12 h-16 w-14 drop-shadow-[0_0_24px_rgba(201,191,255,0.55)]"
        animate={{ y: [0, -10, 0], rotate: [-2, 2, -2] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        <defs>
          <linearGradient id="cta-ghost" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff3df" />
            <stop offset="1" stopColor="#cfc5ff" />
          </linearGradient>
        </defs>
        <path d="M30 2C14 2 4 14 4 30v36q4.3-8 8.7 0t8.6 0t8.7 0t8.7 0t8.6 0t8.7 0V30C56 14 46 2 30 2Z" fill="url(#cta-ghost)" />
        <ellipse cx="22" cy="29" rx="3" ry="4.5" fill="#0e0b1a" />
        <ellipse cx="38" cy="29" rx="3" ry="4.5" fill="#0e0b1a" />
      </motion.svg>
      <Heading
        parts={["Volume is the first number everyone looks at. ", ["Check it before you trust it.", "text-real"]]}
        className="relative mx-auto max-w-4xl text-5xl leading-[1.02] sm:text-7xl"
      />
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
      {/* The name, huge and half sunk into the floor, as the last thing on the page. */}
      <div aria-hidden className="pointer-events-none relative -mx-6 mt-14 select-none overflow-hidden">
        <motion.p
          initial={{ y: "45%", opacity: 0 }}
          whileInView={{ y: "16%", opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, ease: EASE }}
          className="whitespace-nowrap bg-gradient-to-b from-ghost/40 via-ghost/10 to-transparent bg-clip-text text-center font-display text-[19vw] font-medium leading-[0.85] tracking-[-0.06em] text-transparent"
        >
          Ghost Index
        </motion.p>
      </div>
    </section>
  );
}

export type FlipRow = { name: string; href: string; reported: string; real: string };

// The trending list everyone reads, next to the same pools ordered by what is left once the round trips are out.
export function Flip({ claimed, real, overlap }: { claimed: FlipRow[]; real: FlipRow[]; overlap: number }) {
  const col = (title: string, rows: FlipRow[], tone: "ghost" | "real") => (
    <div className="text-left">
      <p className={`font-mono text-xs uppercase tracking-[0.2em] ${tone === "real" ? "text-real" : "text-ghost"}`}>{title}</p>
      <ol className="mt-5 space-y-3">
        {rows.map((r, i) => (
          <motion.li key={r.href} {...reveal} transition={{ ...reveal.transition, delay: 0.1 * i }} className="flex items-baseline gap-4 border-b border-white/[0.06] pb-3">
            <span className="w-5 font-mono text-xs text-mist/60">{i + 1}</span>
            <Link href={r.href} className="flex-1 truncate font-display text-xl tracking-[-0.02em] text-cream hover:text-ghost">
              {r.name}
            </Link>
            <span className="text-right font-mono text-sm">
              <span className={tone === "real" ? "text-mist/60" : "text-cream"}>{r.reported}</span>
              <span className="mx-2 text-mist/40">→</span>
              <span className="text-real">{r.real}</span>
            </span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
  return (
    <section className="mx-auto max-w-5xl px-6 py-32 text-center">
      <Heading parts={["Sort by what's real ", ["and the list turns over.", "text-real"]]} className="mx-auto max-w-3xl text-4xl leading-[1.05] sm:text-6xl" />
      <motion.p {...reveal} className="mx-auto mt-5 max-w-xl text-mist">
        Volume is the number everyone uses to decide what is busy. Of the 10 pools with the most reported volume today,{" "}
        <span className="text-cream">{overlap === 0 ? "none" : overlap}</span> {overlap === 1 ? "is" : "are"} still in the top 10 once the round trips are taken out.
        Reported volume, then real volume:
      </motion.p>
      <div className="mt-16 grid gap-14 sm:grid-cols-2">
        {col("Ranked by reported volume", claimed, "ghost")}
        {col("Ranked by real volume", real, "real")}
      </div>
    </section>
  );
}
