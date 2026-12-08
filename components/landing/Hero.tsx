"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { animate, motion, useScroll, useTransform } from "motion/react";
import { money } from "./money";
import type { TickerItem } from "./Ticker";
import { INTRO } from "./intro";

const GhostScene = dynamic(() => import("./GhostScene"), { ssr: false });

const EASE = [0.22, 1, 0.36, 1] as const;
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 28, filter: "blur(10px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 1.1, delay: delay + INTRO, ease: EASE },
});

// Counts up once the lamp is on, so the first number lands with the light.
function Count({ to, delay }: { to: number; delay: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const c = animate(0, to, { duration: 2.2, delay: delay + INTRO, ease: EASE, onUpdate: setV });
    return () => c.stop();
  }, [to, delay]);
  return <>{money(v)}</>;
}

export function Hero({ volume, ghostVolume, pools, tape, day, trades }: { volume: number; ghostVolume: number; pools: number; tape: TickerItem[]; day: string; trades: number }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: leave } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textOpacity = useTransform(leave, [0, 0.55], [1, 0]);
  const textY = useTransform(leave, [0, 0.6], [0, -80]);

  return (
    <section ref={ref} className="relative h-[100svh] min-h-[620px] overflow-hidden bg-[radial-gradient(ellipse_at_72%_40%,#1c1633_0%,#0e0b1a_58%)]">
      <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.4 }}>
        <GhostScene leave={leave} />
      </motion.div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ink" />

      {/* Quiet instrument readouts in the corners, like the room is being monitored. */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: INTRO + 2.4, duration: 1 }}
        className="absolute left-6 top-6 z-10 flex flex-col gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-mist/70 sm:left-10 sm:top-8 sm:text-[11px]"
      >
        <span className="flex items-center gap-2">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-real opacity-60" />
            <span className="relative h-1.5 w-1.5 rounded-full bg-real" />
          </span>
          Updated {day} · {trades.toLocaleString("en-US")} trades read
        </span>
        <span className="hidden pl-3.5 sm:block">Solana · long-tail pools · daily</span>
      </motion.div>

      <motion.div style={{ opacity: textOpacity, y: textY }} className="absolute inset-x-0 bottom-0 z-10 mx-auto max-w-7xl px-6 pb-24 sm:px-10 sm:pb-28">
        <h1 className="max-w-[16ch] font-display font-medium tracking-[-0.045em] text-[2.6rem] leading-[1] text-cream sm:text-[clamp(3rem,5.2vw,5.6rem)] lg:max-w-[52vw]">
          <motion.span {...rise(1.3)} className="block">
            <Count to={volume} delay={1.3} /> traded today.
          </motion.span>
          <motion.span {...rise(1.6)} className="block font-serif font-normal italic tracking-[-0.01em] text-[1.08em] text-ghost">
            <span className="breathe inline-block">
              <Count to={ghostVolume} delay={1.6} /> of it was ghosts.
            </span>
          </motion.span>
        </h1>
        <motion.p {...rise(2.1)} className="mt-6 max-w-md text-base leading-relaxed text-mist sm:text-lg">
          The same wallets buying and selling back to themselves, in Solana&apos;s {pools} busiest long-tail pools. Counted every day.
        </motion.p>
        <motion.div {...rise(2.35)} className="mt-8 flex flex-wrap items-center gap-6">
          <Link
            href="/check"
            className="rounded-full bg-real px-7 py-3.5 text-sm font-semibold text-ink shadow-[0_0_48px_rgba(255,181,71,0.35)] transition hover:scale-[1.03] hover:shadow-[0_0_64px_rgba(255,181,71,0.5)]"
          >
            Check a token
          </Link>
          <Link href="/today" className="group text-sm font-medium text-cream">
            Today&apos;s index <span className="inline-block transition group-hover:translate-x-1">→</span>
          </Link>
        </motion.div>
      </motion.div>

      {/* Today's pools run along the bottom edge like a news tape. */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.8 + INTRO, duration: 1.2 }}
        className="absolute inset-x-0 bottom-0 z-10 overflow-hidden border-t border-white/[0.06] bg-ink/40 py-3.5 backdrop-blur-sm [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
      >
        <div className="marquee flex w-max gap-10">
          {[...tape, ...tape].map((p, i) => (
            <Link key={`${p.address}-${i}`} href={`/pool/${p.address}`} className="group flex items-center gap-2.5 whitespace-nowrap text-sm">
              <span className={`h-1.5 w-1.5 rounded-full ${p.ghost ? "bg-ghost shadow-[0_0_8px_rgba(201,191,255,0.9)]" : "bg-real"}`} />
              <span className="font-medium text-cream/85 transition group-hover:text-cream">{p.name}</span>
              <span className={p.ghost ? "text-ghost/70" : "text-real"}>{p.real} real</span>
            </Link>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
