"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { animate, motion, useInView } from "motion/react";
import { Heading } from "./Heading";
import { PoweredBy } from "@/components/PoweredBy";

const EASE = [0.22, 1, 0.36, 1] as const;
const GHOST_PATH = "M30 2C14 2 4 14 4 30v36q4.3-8 8.7 0t8.6 0t8.7 0t8.7 0t8.6 0t8.7 0V30C56 14 46 2 30 2Z";
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

function CountTo({ to, format, start }: { to: number; format: (n: number) => string; start: boolean }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!start) return;
    const c = animate(0, to, { duration: 1.8, ease: EASE, onUpdate: setV });
    return () => c.stop();
  }, [start, to]);
  return <>{format(v)}</>;
}

// Money leaves the wallet along the top arc and comes back along the bottom one, over and over.
function Loop({ wallet, pool }: { wallet: string; pool: string }) {
  const dots = [0, 0.6, 1.2, 1.8];
  return (
    <svg viewBox="0 0 520 380" className="w-full" role="img" aria-label={`Wallet ${wallet} buying from ${pool} and selling back`}>
      <defs>
        <path id="loop-buy" d="M156 172C228 52 292 52 364 172" />
        <path id="loop-sell" d="M364 208C292 328 228 328 156 208" />
        <radialGradient id="loop-glow">
          <stop offset="0" stopColor="rgba(139,124,246,0.35)" />
          <stop offset="1" stopColor="rgba(139,124,246,0)" />
        </radialGradient>
      </defs>
      <circle cx="260" cy="190" r="190" fill="url(#loop-glow)" />
      <use href="#loop-buy" fill="none" stroke="rgba(255,181,71,0.35)" strokeDasharray="3 6" />
      <use href="#loop-sell" fill="none" stroke="rgba(201,191,255,0.35)" strokeDasharray="3 6" />
      <text x="260" y="70" textAnchor="middle" className="fill-real font-mono text-[12px] uppercase tracking-[0.2em]">
        buys
      </text>
      <text x="260" y="326" textAnchor="middle" className="fill-ghost font-mono text-[12px] uppercase tracking-[0.2em]">
        sells back
      </text>

      {dots.map((d) => (
        <g key={`b${d}`}>
          <circle r="5" fill="#ffb547" opacity="0">
            <animateMotion dur="2.4s" begin={`${d}s`} repeatCount="indefinite">
              <mpath href="#loop-buy" />
            </animateMotion>
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.85;1" dur="2.4s" begin={`${d}s`} repeatCount="indefinite" />
          </circle>
          <circle r="5" fill="#c9bfff" opacity="0">
            <animateMotion dur="2.4s" begin={`${d + 1.2}s`} repeatCount="indefinite">
              <mpath href="#loop-sell" />
            </animateMotion>
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.85;1" dur="2.4s" begin={`${d + 1.2}s`} repeatCount="indefinite" />
          </circle>
        </g>
      ))}

      <circle cx="110" cy="190" r="48" fill="rgba(201,191,255,0.08)" stroke="rgba(201,191,255,0.45)" />
      <g transform="translate(92 168) scale(0.6)">
        <path d={GHOST_PATH} fill="#efeaff" />
        <ellipse cx="22" cy="29" rx="3.5" ry="5" fill="#0e0b1a" />
        <ellipse cx="38" cy="29" rx="3.5" ry="5" fill="#0e0b1a" />
      </g>
      <text x="110" y="266" textAnchor="middle" className="fill-mist font-mono text-[12px]">
        {wallet}
      </text>

      <circle cx="410" cy="190" r="48" fill="rgba(255,181,71,0.08)" stroke="rgba(255,181,71,0.5)" />
      <text x="410" y="196" textAnchor="middle" className="fill-real font-display text-[15px] font-medium">
        {pool.split(" / ")[0]}
      </text>
      <text x="410" y="266" textAnchor="middle" className="fill-mist font-mono text-[12px]">
        {pool}
      </text>
    </svg>
  );
}

export interface WalletStory {
  wallet: string;
  pool: string;
  poolHref: string;
  buy: number;
  sell: number;
  trades: number;
}

export function OneWallet({ story }: { story: WalletStory }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const net = story.sell - story.buy;
  const rows = [
    { label: "Bought", value: story.buy, tone: "text-real", fmt: usd },
    { label: "Sold back", value: story.sell, tone: "text-ghost", fmt: usd },
    { label: "Trades in 24h", value: story.trades, tone: "text-cream", fmt: (n: number) => `${Math.round(n)}` },
  ];
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 py-32 lg:grid-cols-[1fr_1.1fr]">
      <div ref={ref}>
        <Heading parts={["Follow ", ["one wallet.", "text-ghost"]]} className="text-4xl leading-[1.05] sm:text-6xl" />
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
          className="mt-6 max-w-md text-lg leading-relaxed text-mist"
        >
          On {story.pool} today, this wallet kept buying and selling the same token back. Every trade added to the volume. None of it went anywhere.
        </motion.p>
        <dl className="mt-10 max-w-md divide-y divide-white/[0.07]">
          {rows.map((r) => (
            <div key={r.label} className="flex items-baseline justify-between py-4">
              <dt className="text-sm text-mist">{r.label}</dt>
              <dd className={`font-display text-3xl font-medium tabular-nums tracking-[-0.03em] sm:text-4xl ${r.tone}`}>
                <CountTo to={r.value} format={r.fmt} start={inView} />
              </dd>
            </div>
          ))}
          <div className="flex items-baseline justify-between py-4">
            <dt className="text-sm text-mist">Where it ended</dt>
            <dd className="text-right text-base text-cream sm:text-lg">
              {net < 0 ? "−" : "+"}
              {usd(Math.abs(net))} · back where it started
            </dd>
          </div>
        </dl>
        <PoweredBy className="mt-4" />
      </div>
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1.2, ease: EASE }}
      >
        <Loop wallet={story.wallet} pool={story.pool} />
        <Link href={story.poolHref} className="group mt-2 block text-center text-sm font-medium text-ghost">
          See this pool&apos;s wallets <span className="inline-block transition group-hover:translate-x-1">→</span>
        </Link>
      </motion.div>
    </section>
  );
}

// Seeded so the constellation is drawn the same way on every visit.
function links(tokens: number, wallets: number) {
  const out: [number, number][] = [];
  for (let t = 0; t < tokens; t++) {
    const a = t % wallets;
    const b = (t * 3 + 1) % wallets;
    out.push([t, a]);
    if (b !== a) out.push([t, b]);
    if (t % 3 === 0) {
      const c = (t * 5 + 2) % wallets;
      if (c !== a && c !== b) out.push([t, c]);
    }
  }
  return out;
}

// Rounded so the server and the browser print the same coordinates.
const r2 = (n: number) => Math.round(n * 100) / 100;

export function Fleet({ wallets, featured, tokens, pools }: { wallets: number; featured: string; tokens: number; pools: number }) {
  const cx = 400;
  const cy = 280;
  const walletPos = Array.from({ length: wallets }, (_, i) =>
    i === 0 ? [cx, cy] : [r2(cx + Math.cos((i / (wallets - 1)) * Math.PI * 2 - Math.PI / 2) * 92), r2(cy + Math.sin((i / (wallets - 1)) * Math.PI * 2 - Math.PI / 2) * 92)],
  );
  const tokenPos = Array.from({ length: tokens }, (_, j) => {
    const a = (j / tokens) * Math.PI * 2;
    const wobble = 1 + ((j * 37) % 11) / 60;
    return [r2(cx + Math.cos(a) * 340 * wobble), r2(cy + Math.sin(a) * 225 * wobble)];
  });
  const edges = links(tokens, wallets);

  return (
    <section className="relative px-6 py-32 text-center">
      <Heading parts={["It isn't ", ["alone.", "text-ghost"]]} className="text-4xl leading-[1.05] sm:text-6xl" />
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
        className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-mist"
      >
        That wallet is one of {wallets} that trade the same {tokens} long-tail tokens between them. Ghost Index finds groups like this every day.
      </motion.p>

      {/* The constellation turns as one composited layer (the rotation sits on the <svg> itself, which
          the GPU can spin without repainting ~300 shapes). The clip box matches the old SVG viewport. */}
      <div className="relative mx-auto mt-8 w-full max-w-5xl overflow-hidden">
      <motion.svg
        viewBox="0 0 800 560"
        className="block w-full animate-[spin_240s_linear_infinite] will-change-transform motion-reduce:animate-none"
        role="img"
        aria-label={`${wallets} wallets connected to ${tokens} tokens`}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
      >
        <defs>
          <radialGradient id="fleet-glow">
            <stop offset="0" stopColor="rgba(139,124,246,0.4)" />
            <stop offset="1" stopColor="rgba(139,124,246,0)" />
          </radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r="200" fill="url(#fleet-glow)" />
        <g>
          {edges.map(([t, w], k) => (
            <motion.line
              key={k}
              x1={walletPos[w][0]}
              y1={walletPos[w][1]}
              x2={tokenPos[t][0]}
              y2={tokenPos[t][1]}
              stroke={w === 0 ? "rgba(255,181,71,0.35)" : "rgba(201,191,255,0.16)"}
              strokeWidth="1"
              variants={{ hidden: { pathLength: 0, opacity: 0 }, show: { pathLength: 1, opacity: 1, transition: { duration: 1.4, delay: 0.4 + (t / tokens) * 1.6, ease: EASE } } }}
            />
          ))}
          {tokenPos.map(([x, y], j) => (
            <motion.circle
              key={j}
              cx={x}
              cy={y}
              r={3.5}
              fill="#ffb547"
              variants={{ hidden: { opacity: 0, scale: 0 }, show: { opacity: 0.85, scale: 1, transition: { duration: 0.5, delay: 0.9 + (j / tokens) * 1.6 } } }}
            />
          ))}
          {walletPos.map(([x, y], i) => (
            <motion.g key={i} variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.6, delay: 0.1 * i } } }}>
              <circle cx={x} cy={y} r={i === 0 ? 20 : 13} fill={i === 0 ? "rgba(255,181,71,0.18)" : "rgba(201,191,255,0.12)"} stroke={i === 0 ? "#ffb547" : "rgba(201,191,255,0.6)"} />
              <g transform={`translate(${x - (i === 0 ? 9 : 6)} ${y - (i === 0 ? 11 : 7.5)}) scale(${i === 0 ? 0.3 : 0.2})`}>
                <path d={GHOST_PATH} fill="#efeaff" />
              </g>
            </motion.g>
          ))}
        </g>
      </motion.svg>
      <svg viewBox="0 0 800 560" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        <text x={cx} y={cy + 44} textAnchor="middle" className="fill-real font-mono text-[12px]">
          {featured}
        </text>
      </svg>
      </div>

      <div className="mt-4 flex flex-wrap items-baseline justify-center gap-x-10 gap-y-3 text-mist">
        <p>
          <span className="font-display text-3xl font-medium text-cream">{wallets}</span> wallets
        </p>
        <p>
          <span className="font-display text-3xl font-medium text-real">{tokens}</span> shared tokens
        </p>
        <p>
          <span className="font-display text-3xl font-medium text-ghost">{pools}</span> of today&apos;s top pools
        </p>
      </div>
      <PoweredBy className="mt-4" />
      <Link href="/fleets" className="group mt-8 inline-block text-sm font-medium text-ghost">
        See every fleet <span className="inline-block transition group-hover:translate-x-1">→</span>
      </Link>
    </section>
  );
}
