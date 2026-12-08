import Link from "next/link";
import { LabelChip } from "@/components/LabelChip";
import { OnchainRecord } from "@/components/OnchainRecord";
import { latestRecord, snapshot } from "@/lib/data";
import { age, pct, usd } from "@/lib/format";

export default function Today() {
  const { index, pools, fleets, generatedAt } = snapshot;
  const at = Date.parse(generatedAt);
  const ranked = [...pools].sort((a, b) => b.volume24hUsd - a.volume24hUsd);
  const labeled = ranked.filter((p) => p.label !== "insufficient_data");
  const thin = ranked.filter((p) => p.label === "insufficient_data");
  const biggestFleet = fleets[0];

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <p className="text-sm text-zinc-400">
          {index.day} · {index.poolsScored} long-tail Solana pools with the most 24h volume
        </p>
        <h1 className="text-6xl font-semibold tracking-tight text-zinc-50 sm:text-7xl">{pct(index.ghostIndex, 1)}</h1>
        <p className="max-w-2xl text-lg text-zinc-300">
          of their {usd(index.volumeUsd)} in 24h volume came from wallets that bought and then sold back to where they started.
        </p>
        <div className="flex flex-wrap gap-6 pt-2 text-sm text-zinc-400">
          <span>
            <b className="text-rose-300">{index.circularPools}</b> circular pools ({usd(index.circularVolumeUsd)})
          </span>
          <span>
            <b className="text-violet-300">{index.dustPools ?? 0}</b> dust buys
          </span>
          <span>
            <b className="text-amber-300">{index.botDominatedPools}</b> bot-dominated
          </span>
          <span>
            <b className="text-emerald-300">{index.organicPools}</b> organic
          </span>
          {biggestFleet && (
            <span>
              largest fleet: <b className="text-zinc-200">{biggestFleet.wallets.length}</b> wallets sharing{" "}
              <b className="text-zinc-200">{biggestFleet.sharedTokenCount}</b> tokens
            </span>
          )}
        </div>
        <OnchainRecord record={latestRecord} ghostIndexBps={Math.round(index.ghostIndex * 10_000)} />
      </section>

      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-lg font-semibold text-zinc-100">Today&apos;s pools</h2>
          <Link href="/check" className="text-sm text-zinc-400 underline hover:text-zinc-100">
            Check a token before you buy →
          </Link>
        </div>
        <div className="overflow-x-auto rounded-lg ring-1 ring-white/10">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-white/5 text-left text-xs uppercase tracking-wide text-zinc-400">
              <tr>
                <th className="px-3 py-2">Pool</th>
                <th className="px-3 py-2">Label</th>
                <th className="px-3 py-2 text-right">Circular</th>
                <th className="px-3 py-2 text-right">24h volume</th>
                <th className="px-3 py-2 text-right">Age</th>
                <th className="px-3 py-2 text-right">Active hours</th>
                <th className="px-3 py-2 text-right">Jupiter organic</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {labeled.map((p) => (
                <tr key={p.address} className="hover:bg-white/5">
                  <td className="px-3 py-2">
                    <Link href={`/pool/${p.address}`} className="text-zinc-100 hover:underline">
                      {p.name}
                    </Link>
                    <span className="ml-2 text-xs text-zinc-500">{p.dex}</span>
                    {p.lookalikeOf && (
                      <span className="ml-2 rounded bg-rose-500/15 px-1.5 py-0.5 text-xs text-rose-300">not {p.lookalikeOf}</span>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <LabelChip label={p.label} />
                  </td>
                  <td className="px-3 py-2 text-right font-mono">{pct(p.circularShare)}</td>
                  <td className="px-3 py-2 text-right font-mono">{usd(p.volume24hUsd)}</td>
                  <td className="px-3 py-2 text-right font-mono">{age(p.createdAt, at)}</td>
                  <td className="px-3 py-2 text-right font-mono">
                    {p.activeWindows}/{p.totalWindows}
                  </td>
                  <td className="px-3 py-2 text-right font-mono">
                    {p.jupiterOrganicScore === null ? "—" : Math.round(p.jupiterOrganicScore)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {thin.length > 0 && (
          <details className="text-sm text-zinc-400">
            <summary className="cursor-pointer">
              {thin.length} more pools had too few trades to label ({usd(thin.reduce((s, p) => s + p.volume24hUsd, 0))} reported 24h volume)
            </summary>
            <ul className="mt-2 grid gap-1 sm:grid-cols-2">
              {thin.map((p) => (
                <li key={p.address}>
                  {p.name} · {usd(p.volume24hUsd)} · {p.sampledTrades} trades
                  {p.lookalikeOf && <span className="ml-2 text-rose-300">not {p.lookalikeOf}</span>}
                </li>
              ))}
            </ul>
          </details>
        )}
        <p className="text-xs text-zinc-500">
          Snapshot taken {new Date(generatedAt).toUTCString()}. Labels describe trading patterns only, not who is behind a wallet.{" "}
          <Link href="/method" className="underline hover:text-zinc-300">
            How it is measured
          </Link>
        </p>
      </section>
    </div>
  );
}
