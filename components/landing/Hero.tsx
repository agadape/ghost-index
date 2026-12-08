"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { animate, motion, useScroll, useTransform } from "motion/react";
import { money } from "./money";

const GhostScene = dynamic(() => import("./GhostScene"), { ssr: false });

const EASE = [0.22, 1, 0.36, 1] as const;
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 28, filter: "blur(10px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 1.1, delay, ease: EASE },
});

// Counts up once the lamp is on, so the first number lands with the light.
function Count({ to, delay }: { to: number; delay: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const c = animate(0, to, { duration: 2.2, delay, ease: EASE, onUpdate: setV });
    return () => c.stop();
  }, [to, delay]);
  return <>{money(v)}</>;
}

export function Hero({ volume, ghostVolume, pools }: { volume: number; ghostVolume: number; pools: number }) {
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

      <motion.div style={{ opacity: textOpacity, y: textY }} className="absolute inset-x-0 bottom-0 z-10 mx-auto max-w-7xl px-6 pb-14 sm:px-10 sm:pb-20">
        <h1 className="max-w-[16ch] font-serif text-[2.9rem] leading-[0.98] tracking-[-0.01em] text-cream sm:text-[clamp(3.4rem,6.2vw,6.4rem)] lg:max-w-[52vw]">
          <motion.span {...rise(1.3)} className="block">
            <Count to={volume} delay={1.3} /> traded today.
          </motion.span>
          <motion.span {...rise(1.6)} className="block italic text-ghost">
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

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3, duration: 1 }}
        className="absolute bottom-8 right-8 hidden h-14 w-px overflow-hidden bg-white/10 sm:block"
        aria-hidden
      >
        <motion.span className="absolute inset-x-0 top-0 h-1/2 bg-ghost" animate={{ y: ["-100%", "200%"] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }} />
      </motion.div>
    </section>
  );
}
