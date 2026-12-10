"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CountUp, EASE, Meter } from "@/components/app/motion";
import { WalletFlows } from "@/components/app/WalletFlows";
import { ForYou } from "@/components/ForYou";
import { GhostMark } from "@/components/GhostMark";
import { LabelChip } from "@/components/LabelChip";
import { PoweredBy } from "@/components/PoweredBy";
import { age, usd } from "@/lib/format";
import type { PoolMeta, PoolScore } from "@/lib/ghost/types";

interface Result {
  pool: PoolMeta;
  score: PoolScore & { fallback: boolean };
  lookalikeOf: string | null;
  jupiterOrganicScore: number | null;
  checkedAt: string;
}

const PLAIN: Record<string, string> = {
  circular: "Almost all of this volume is wallets trading with themselves. The volume number tells you nothing about real demand.",
  dust: "Most buys are worth less than $1, the pattern used to inflate buyer and holder counts. The buyer count tells you little.",
  bot_dominated: "Most of the volume comes from repeat bots. That is often arbitrage or market making, which is not a problem by itself.",
  organic: "Most of the volume comes from wallets that did not simply round-trip. This does not mean the token is safe.",
  insufficient_data: "Too few trades in the last 24 hours to say anything.",
};

const STEPS = ["Finding the pool", "Reading 24 hours of trades", "Following each wallet", "Counting what came back"];

export function Checker({ examples = [] }: { examples?: { name: string; address: string }[] }) {
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  async function run(target: string) {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`/api/check?address=${encodeURIComponent(target.trim())}`);
      const body = await res.json();
      if (!res.ok) setError(body.error ?? "Something went wrong.");
      else setResult(body);
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  }

  function check(e: React.FormEvent) {
    e.preventDefault();
    run(address);
  }

  return (
    <div>
      <form onSubmit={check} className="group relative flex flex-col gap-4 sm:flex-row sm:items-end">
        <label className="flex-1">
          <span className="sr-only">Token mint or pool address</span>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Paste a token mint or pool address"
            spellCheck={false}
            className="w-full border-b border-white/15 bg-transparent pb-4 font-mono text-lg text-cream outline-none transition placeholder:font-sans placeholder:text-mist/40 focus:border-ghost/70 sm:text-2xl"
          />
        </label>
        <button
          type="submit"
          disabled={busy || !address.trim()}
          className="rounded-full bg-real px-8 py-3.5 text-sm font-semibold text-ink shadow-[0_0_30px_rgba(255,181,71,0.35)] transition hover:bg-[#ffc46b] disabled:opacity-30 disabled:shadow-none"
        >
          {busy ? "Checking…" : "Check"}
        </button>
      </form>

      {examples.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center gap-2 text-sm text-mist">
          <span className="mr-1">Or try one from today:</span>
          {examples.map((ex) => (
            <button
              key={ex.address}
              type="button"
              disabled={busy}
              onClick={() => {
                setAddress(ex.address);
                run(ex.address);
              }}
              className="rounded-full px-4 py-1.5 text-cream ring-1 ring-white/15 transition hover:bg-white/[0.06] hover:ring-ghost/40 disabled:opacity-40"
            >
              {ex.name}
            </button>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        {busy && <Reading key="busy" />}
        {error && !busy && (
          <motion.p key="error" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-14 text-lg text-ghost">
            {error}
          </motion.p>
        )}
        {result && !busy && <Answer key={result.pool.address + result.checkedAt} result={result} />}
      </AnimatePresence>
    </div>
  );
}

// While the API works: a small ghost bobbing in the lamp light and the steps it is going through.
function Reading() {
  return (
    <motion.div key="reading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-20 flex flex-col items-center gap-8 text-center">
      <div className="relative">
        <div className="absolute -inset-10 rounded-full bg-[radial-gradient(closest-side,rgba(255,201,135,0.25),transparent)]" />
        <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}>
          <GhostMark className="relative h-16 w-16 text-[#f1edff] drop-shadow-[0_0_18px_rgba(201,191,255,0.6)]" />
        </motion.div>
      </div>
      <ul className="space-y-1 font-mono text-xs uppercase tracking-[0.2em] text-mist">
        {STEPS.map((s, i) => (
          <motion.li key={s} initial={{ opacity: 0.2 }} animate={{ opacity: [0.2, 1, 0.45] }} transition={{ delay: i * 0.9, duration: 1.6, times: [0, 0.3, 1] }}>
            {s}
          </motion.li>
        ))}
      </ul>
    </motion.div>
  );
}

function Answer({ result }: { result: Result }) {
  const { pool, score } = result;
  const n = (v: string) => <span className="font-display text-[1.35em] text-cream">{v}</span>;
  return (
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: EASE }} className="mt-20">
      <div className="flex flex-wrap items-center gap-4">
        <h2 className="font-display text-4xl font-medium tracking-[-0.04em] text-cream sm:text-6xl">{pool.name}</h2>
        <LabelChip label={score.label} />
      </div>
      {result.lookalikeOf && (
        <p className="mt-6 max-w-2xl border-l-2 border-ghost/60 pl-5 text-lg text-cream/90">
          This symbol is spelled with look-alike letters from other alphabets. <span className="font-serif text-[1.15em] italic text-ghost">It is not {result.lookalikeOf}.</span>
        </p>
      )}

      {score.label === "insufficient_data" ? (
        <p className="mt-12 font-display text-5xl font-medium tracking-[-0.04em] text-mist">Too few trades to judge.</p>
      ) : (
        <>
          <p className={`mt-12 font-display text-[clamp(4.5rem,13vw,8rem)] font-medium leading-[0.85] tracking-[-0.05em] ${score.circularShare >= 0.5 ? "text-ghost" : "text-real"}`}>
            <CountUp to={score.circularShare} kind="pct" />
          </p>
          <p className="mt-3 text-xl text-mist">went in a circle.</p>
          <div className="mt-8 max-w-4xl">
            <Meter ghost={score.circularShare} className="h-3" />
          </div>
        </>
      )}
      <p className="mt-10 max-w-3xl text-xl leading-relaxed text-cream/90">{PLAIN[score.label]}</p>
      <ForYou
        className="mt-8"
        pool={{
          label: score.label,
          volume24hUsd: pool.volume24hUsd,
          circularShare: score.circularShare,
          reserveUsd: pool.reserveUsd,
          lookalikeOf: result.lookalikeOf,
          sampledTrades: score.trades,
        }}
      />
      <p className="mt-6 max-w-4xl text-lg leading-relaxed text-mist sm:leading-loose">
        It reported {n(usd(pool.volume24hUsd))} in 24 hours and is {n(age(pool.createdAt))} old. Jupiter&apos;s organic score:{" "}
        {n(result.jupiterOrganicScore === null ? "none" : String(Math.round(result.jupiterOrganicScore)))}. Sample: {score.trades} trades from {score.wallets} wallets in{" "}
        {score.activeWindows} of {score.totalWindows} one-hour windows{score.fallback ? ", plus the latest trades of the last 24h" : ""}.
      </p>
      {score.topWallets.length > 0 && (
        <div className="mt-14">
          <WalletFlows flows={score.topWallets} />
        </div>
      )}
      <PoweredBy className="mt-8" />
    </motion.div>
  );
}
