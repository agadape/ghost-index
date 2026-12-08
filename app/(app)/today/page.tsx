import Link from "next/link";
import { OnchainRecord } from "@/components/OnchainRecord";
import { PoolTable } from "@/components/PoolTable";
import { ShareOnX } from "@/components/ShareOnX";
import { crossCheck, JUP_HIGH, JUP_LOW } from "@/lib/crosscheck";
import { latestRecord, snapshot } from "@/lib/data";
import { pct, usd } from "@/lib/format";
import { readHistory } from "@/lib/history";
import { TrendChart } from "@/components/TrendChart";

// The committed daily snapshots do not change between requests, so they are read once.
const history = readHistory();

export default function Today() {
  const { index, pools, fleets, generatedAt, established } = snapshot;
  const at = Date.parse(generatedAt);
  const byVolume = <T extends { volume24hUsd: number }>(xs: T[]) => [...xs].sort((a, b) => b.volume24hUsd - a.volume24hUsd);
  const labeled = byVolume(pools.filter((p) => p.label !== "insufficient_data"));
  const thin = byVolume(pools.filter((p) => p.label === "insufficient_data"));
  const est = established ? byVolume(established.pools.filter((p) => p.label !== "insufficient_data")) : [];
  const biggestFleet = fleets[0];
  const xc = crossCheck([...pools, ...(established?.pools ?? [])].filter((p, i, all) => all.findIndex((q) => q.address === p.address) === i));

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
            <Link href="/fleets" className="hover:text-zinc-200">
              largest fleet: <b className="text-zinc-200">{biggestFleet.wallets.length}</b> wallets sharing{" "}
              <b className="text-zinc-200">{biggestFleet.sharedTokenCount}</b> tokens →
            </Link>
          )}
        </div>
        <OnchainRecord record={latestRecord} ghostIndexBps={Math.round(index.ghostIndex * 10_000)} />
        <ShareOnX
          path="/"
          text={`${pct(index.ghostIndex, 1)} of the ${usd(index.volumeUsd)} traded in Solana's top long-tail pools on ${index.day} was the same wallets buying and selling back.${
            established && established.index.poolsScored > 0 ? ` Established pools: ${pct(established.index.ghostIndex, 1)}.` : ""
          } Built on @coingecko_api data.`}
        />
      </section>

      {established && established.index.poolsScored > 0 && (
        <section className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg bg-rose-500/10 p-4 ring-1 ring-rose-500/20">
            <p className="text-xs uppercase tracking-wide text-rose-200/80">Top-volume long-tail pools</p>
            <p className="mt-1 font-mono text-3xl text-rose-100">{pct(index.ghostIndex, 1)}</p>
            <p className="text-sm text-zinc-400">circular · {index.poolsScored} pools · {usd(index.volumeUsd)}</p>
          </div>
          <div className="rounded-lg bg-emerald-500/10 p-4 ring-1 ring-emerald-500/20">
            <p className="text-xs uppercase tracking-wide text-emerald-200/80">Established pools (≥ $50k liquidity, ≥ 7 days)</p>
            <p className="mt-1 font-mono text-3xl text-emerald-100">{pct(established.index.ghostIndex, 1)}</p>
            <p className="text-sm text-zinc-400">
              circular · {established.index.poolsScored} pools · {usd(established.index.volumeUsd)}
            </p>
          </div>
          <p className="text-sm text-zinc-400 sm:col-span-2">
            The pools at the top of the volume rankings are mostly hours old and trade with themselves. Pools that have held liquidity for a
            week look very different.
          </p>
        </section>
      )}

      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-zinc-100">By day</h2>
          <p className="text-xs text-zinc-400">
            <span className="text-rose-300">●</span> top-volume pools <span className="ml-3 text-emerald-300">●</span> established pools
          </p>
        </div>
        <TrendChart points={history} />
      </section>

      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-lg font-semibold text-zinc-100">Top-volume pools</h2>
          <Link href="/check" className="text-sm text-zinc-400 underline hover:text-zinc-100">
            Check a token before you buy →
          </Link>
        </div>
        <PoolTable pools={labeled} at={at} />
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
      </section>

      {est.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-zinc-100">Established pools</h2>
          <PoolTable pools={est} at={at} />
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-zinc-100">Cross-check with Jupiter</h2>
        <p className="max-w-3xl text-sm text-zinc-300">
          Jupiter&apos;s Organic Score rates the same tokens with its own method, which is not public. Of {xc.circularWithScore} pools we label
          Circular, <b className="text-zinc-100">{xc.circularJupLow}</b> also get a Jupiter score under {JUP_LOW}. Of {xc.organicWithScore} pools we
          label Organic, <b className="text-zinc-100">{xc.organicJupHigh}</b> get {JUP_HIGH} or more. Where the two disagree, the evidence is one
          click away:
        </p>
        {xc.disagreements.length > 0 ? (
          <ul className="space-y-1 text-sm text-zinc-300">
            {xc.disagreements.slice(0, 6).map(({ pool, reason }) => (
              <li key={pool.address}>
                <Link href={`/pool/${pool.address}`} className="text-zinc-100 underline">
                  {pool.name}
                </Link>{" "}
                ({pool.dex}): {reason}.
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-zinc-400">No disagreements today.</p>
        )}
      </section>

      <p className="text-xs text-zinc-500">
        Snapshot taken {new Date(generatedAt).toUTCString()}. Labels describe trading patterns only, not who is behind a wallet.{" "}
        <Link href="/method" className="underline hover:text-zinc-300">
          How it is measured
        </Link>
      </p>
    </div>
  );
}
