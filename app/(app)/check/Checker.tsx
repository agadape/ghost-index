"use client";

import { useState } from "react";
import { LabelChip } from "@/components/LabelChip";
import { age, pct, short, usd } from "@/lib/format";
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
    <div className="space-y-6">
      {examples.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-400">
          <span>Try one from today:</span>
          {examples.map((ex) => (
            <button
              key={ex.address}
              type="button"
              disabled={busy}
              onClick={() => {
                setAddress(ex.address);
                run(ex.address);
              }}
              className="rounded-full bg-white/5 px-3 py-1 text-zinc-200 ring-1 ring-white/15 hover:bg-white/10 disabled:opacity-40"
            >
              {ex.name}
            </button>
          ))}
        </div>
      )}
      <form onSubmit={check} className="flex flex-col gap-2 sm:flex-row">
        <input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Token mint or pool address"
          className="flex-1 rounded-md bg-white/5 px-3 py-2 font-mono text-sm text-zinc-100 ring-1 ring-white/15 outline-none focus:ring-zinc-400"
        />
        <button
          type="submit"
          disabled={busy || !address.trim()}
          className="rounded-md bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 disabled:opacity-40"
        >
          {busy ? "Checking…" : "Check"}
        </button>
      </form>

      {error && <p className="text-sm text-rose-300">{error}</p>}

      {result && (
        <div className="space-y-4 rounded-lg bg-white/5 p-5 ring-1 ring-white/10">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-semibold text-zinc-50">{result.pool.name}</h2>
            <LabelChip label={result.score.label} />
          </div>
          {result.lookalikeOf && (
            <p className="rounded-md bg-rose-500/10 px-3 py-2 text-sm text-rose-200 ring-1 ring-rose-500/30">
              This symbol is spelled with look-alike letters from other alphabets. It is not {result.lookalikeOf}.
            </p>
          )}
          <p className="text-zinc-300">{PLAIN[result.score.label]}</p>
          <div className="grid gap-3 sm:grid-cols-4">
            <Cell label="Circular share" value={pct(result.score.circularShare)} />
            <Cell label="24h volume" value={usd(result.pool.volume24hUsd)} />
            <Cell label="Pool age" value={age(result.pool.createdAt)} />
            <Cell label="Jupiter organic" value={result.jupiterOrganicScore === null ? "—" : String(Math.round(result.jupiterOrganicScore))} />
          </div>
          <p className="text-sm text-zinc-400">
            Sample: {result.score.trades} trades from {result.score.wallets} wallets in {result.score.activeWindows} of {result.score.totalWindows} one-hour
            windows{result.score.fallback ? ", plus the latest trades of the last 24h" : ""}. Largest wallet: {result.score.topWallets[0] ? `${short(result.score.topWallets[0].wallet)} bought ${usd(result.score.topWallets[0].buyUsd)}, sold ${usd(result.score.topWallets[0].sellUsd)}` : "—"}.
          </p>
        </div>
      )}
    </div>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-zinc-400">{label}</p>
      <p className="font-mono text-xl text-zinc-50">{value}</p>
    </div>
  );
}
