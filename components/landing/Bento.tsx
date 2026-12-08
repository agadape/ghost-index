"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export interface BentoData {
  pool: { name: string; label: string; circular: string; volume: string; address: string };
  wallets: { wallet: string; buy: number; sell: number }[];
  record: { day: string; bps: number; sha: string; network: string } | null;
}

const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`;
const money = (x: number) => (x >= 1e6 ? `$${(x / 1e6).toFixed(1)}M` : x >= 1e3 ? `$${(x / 1e3).toFixed(1)}k` : `$${x.toFixed(0)}`);

const card = {
  hidden: { opacity: 0, y: 40 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.8, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] as const } }),
};

function Card({ i, tag, title, children, className = "" }: { i: number; tag: string; title: string; children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      custom={i}
      variants={card}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 ring-1 ring-white/10 ${className}`}
    >
      <span className="inline-block rounded-full bg-emerald-300/10 px-3 py-1 text-xs font-medium text-emerald-200 ring-1 ring-emerald-300/20">{tag}</span>
      <h3 className="mt-3 max-w-xs font-[family-name:var(--font-display)] text-2xl font-semibold leading-tight tracking-tight text-zinc-50">{title}</h3>
      <div className="mt-5">{children}</div>
    </motion.div>
  );
}

// A phone that plays the Check-a-token flow on a loop.
function PhoneCheck({ pool }: { pool: BentoData["pool"] }) {
  const [step, setStep] = useState(0);
  const typed = pool.address.slice(0, Math.min(44, Math.max(0, (step - 1) * 9)));
  useEffect(() => {
    const id = setInterval(() => setStep((s) => (s + 1) % 14), 550);
    return () => clearInterval(id);
  }, []);
  const checking = step >= 7 && step < 9;
  const done = step >= 9;
  return (
    <div className="mx-auto w-[230px] rounded-[2.4rem] bg-zinc-900 p-2 shadow-[0_30px_80px_-20px_rgba(110,231,183,0.25)] ring-1 ring-white/15">
      <div className="relative h-[430px] overflow-hidden rounded-[2rem] bg-[#070a0d] px-4 pt-9">
        <div className="absolute left-1/2 top-2 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
        <p className="text-[11px] uppercase tracking-[0.2em] text-emerald-200/70">Ghost Index</p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-zinc-50">Check a token</p>
        <div className="mt-4 overflow-hidden whitespace-nowrap rounded-xl bg-white/5 px-3 py-2 font-mono text-[10px] text-zinc-300 ring-1 ring-white/10">
          {typed || <span className="text-zinc-500">Paste a mint or pool…</span>}
          {step < 7 && <span className="ml-0.5 inline-block h-3 w-px animate-pulse bg-emerald-200 align-middle" />}
        </div>
        <motion.div animate={{ scale: step === 6 ? 0.94 : 1 }} className="mt-3 rounded-xl bg-emerald-200 py-2 text-center text-xs font-semibold text-zinc-950">
          {checking ? "Checking…" : "Check"}
        </motion.div>
        <AnimatePresence>
          {done && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="mt-4 rounded-2xl bg-rose-400/10 p-4 ring-1 ring-rose-300/25"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-zinc-50">{pool.name}</span>
                <span className="rounded-full bg-rose-400/20 px-2 py-0.5 text-[10px] text-rose-200">Circular</span>
              </div>
              <p className="mt-3 font-mono text-4xl text-rose-200">{pool.circular}</p>
              <p className="mt-1 text-[11px] leading-snug text-zinc-400">of its volume is wallets trading with themselves. Reported 24h volume {pool.volume}.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// Trades from today's busiest circular pool streaming in: the same wallets keep buying and selling.
function TradeFeed({ wallets }: { wallets: BentoData["wallets"] }) {
  const rows = wallets.flatMap((w) => [
    { wallet: w.wallet, kind: "buy", usd: w.buy },
    { wallet: w.wallet, kind: "sell", usd: w.sell },
  ]);
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setN((x) => x + 1), 1100);
    return () => clearInterval(id);
  }, []);
  const visible = Array.from({ length: 4 }, (_, k) => ({ ...rows[(n + k) % rows.length], key: n + k })).reverse();
  return (
    <div className="space-y-2">
      <AnimatePresence initial={false} mode="popLayout">
        {visible.map((r) => (
          <motion.div
            key={r.key}
            layout
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.45 }}
            className="flex items-center justify-between rounded-xl bg-white/[0.04] px-3 py-2 font-mono text-xs ring-1 ring-white/5"
          >
            <span className="text-zinc-300">{short(r.wallet)}</span>
            <span className={r.kind === "buy" ? "text-emerald-300" : "text-rose-300"}>{r.kind}</span>
            <span className="text-zinc-400">{money(r.usd)}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// One wallet's buys and sells filling up to the same height: a round trip, so no new demand.
function RoundTrip({ wallet }: { wallet: BentoData["wallets"][number] }) {
  const max = Math.max(wallet.buy, wallet.sell);
  return (
    <div className="space-y-3">
      <p className="font-mono text-xs text-zinc-400">wallet {short(wallet.wallet)}</p>
      {[
        { label: "Bought", v: wallet.buy, c: "bg-emerald-300" },
        { label: "Sold", v: wallet.sell, c: "bg-rose-300" },
      ].map((b, i) => (
        <div key={b.label}>
          <div className="flex justify-between text-xs text-zinc-400">
            <span>{b.label}</span>
            <span className="font-mono">{money(b.v)}</span>
          </div>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-white/5">
            <motion.div
              className={`h-full rounded-full ${b.c}`}
              initial={{ width: 0 }}
              whileInView={{ width: `${(b.v / max) * 100}%` }}
              viewport={{ once: false }}
              transition={{ duration: 1.4, delay: 0.3 + i * 0.5, ease: "easeOut" }}
            />
          </div>
        </div>
      ))}
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ delay: 2.2, duration: 0.6 }}
        className="rounded-xl bg-rose-400/10 px-3 py-2 text-sm text-rose-100 ring-1 ring-rose-300/20"
      >
        Back where it started. That volume was a ghost.
      </motion.p>
    </div>
  );
}

// The day's record as it sits on Solana: the hash types out, then the stamp lands.
function Receipt({ record }: { record: NonNullable<BentoData["record"]> }) {
  const [chars, setChars] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setChars((c) => (c >= record.sha.length + 30 ? 0 : c + 1)), 45);
    return () => clearInterval(id);
  }, [record.sha.length]);
  const stamped = chars >= record.sha.length;
  return (
    <div className="relative rounded-2xl bg-black/40 p-4 font-mono text-xs ring-1 ring-white/10">
      <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-zinc-400">
        <span>schema</span>
        <span className="text-zinc-200">GhostIndexDaily v1</span>
        <span>day</span>
        <span className="text-zinc-200">{record.day}</span>
        <span>ghost_index_bps</span>
        <span className="text-zinc-200">{record.bps}</span>
        <span>snapshot_sha256</span>
        <span className="break-all text-emerald-200">{record.sha.slice(0, chars)}</span>
      </div>
      <AnimatePresence>
        {stamped && (
          <motion.div
            initial={{ opacity: 0, scale: 1.6, rotate: -14 }}
            animate={{ opacity: 1, scale: 1, rotate: -8 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="absolute bottom-3 right-3 rounded-lg border-2 border-emerald-300 px-3 py-1 font-[family-name:var(--font-display)] text-sm font-bold uppercase tracking-wider text-emerald-200"
          >
            ✓ On Solana {record.network}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Bento({ data }: { data: BentoData }) {
  return (
    <section className="py-16">
      <motion.h2
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="mx-auto max-w-2xl text-center font-[family-name:var(--font-display)] text-4xl font-bold leading-tight tracking-[-0.02em] text-zinc-50 sm:text-5xl"
      >
        Volume you can see through,
        <br />
        <span className="text-emerald-200">in three steps</span>
      </motion.h2>
      <div className="mt-12 grid gap-4 lg:grid-cols-3">
        <Card i={0} tag="Check a token" title="Paste an address before you buy" className="lg:row-span-2">
          <PhoneCheck pool={data.pool} />
        </Card>
        <Card i={1} tag="01 · CoinGecko API" title="Read every trade, with its wallet">
          <TradeFeed wallets={data.wallets} />
        </Card>
        <Card i={2} tag="02 · Round trips" title="Spot wallets that sell back to flat">
          {data.wallets[0] && <RoundTrip wallet={data.wallets[0]} />}
        </Card>
        <Card i={3} tag="03 · Solana Attestation Service" title="Record the day's number on Solana" className="lg:col-span-2">
          {data.record ? <Receipt record={data.record} /> : <p className="text-sm text-zinc-400">Today&apos;s record lands after the daily run.</p>}
        </Card>
      </div>
    </section>
  );
}
