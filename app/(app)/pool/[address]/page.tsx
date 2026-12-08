import Link from "next/link";
import { notFound } from "next/navigation";
import { LabelChip } from "@/components/LabelChip";
import { ShareOnX } from "@/components/ShareOnX";
import { allPools, fleetForPool, poolByAddress, snapshot } from "@/lib/data";
import { age, pct, short, usd } from "@/lib/format";

export function generateStaticParams() {
  return [...new Set(allPools.map((p) => p.address))].map((address) => ({ address }));
}

export default async function PoolPage({ params }: PageProps<"/pool/[address]">) {
  const { address } = await params;
  const pool = poolByAddress(address);
  if (!pool) notFound();
  const fleet = fleetForPool(address);
  const at = Date.parse(snapshot.generatedAt);
  const sampledIn = pool.topWallets.reduce((s, w) => s + w.buyUsd, 0);
  const sampledOut = pool.topWallets.reduce((s, w) => s + w.sellUsd, 0);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Link href="/today" className="text-sm text-zinc-400 hover:text-zinc-100">
          ← {snapshot.index.day}
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold text-zinc-50">{pool.name}</h1>
          <LabelChip label={pool.label} />
        </div>
        <p className="font-mono text-xs text-zinc-500">{pool.address}</p>
        <ShareOnX
          path={`/pool/${pool.address}`}
          text={`${pool.lookalikeOf ? `A look-alike "${pool.lookalikeOf}" pool` : pool.name}: ${pct(pool.circularShare)} of its sampled volume is wallets buying and selling back (${usd(pool.volume24hUsd)} reported 24h volume). Ghost Index, built on @coingecko_api data.`}
        />
        {pool.lookalikeOf && (
          <p className="rounded-md bg-rose-500/10 px-3 py-2 text-sm text-rose-200 ring-1 ring-rose-500/30">
            This symbol is spelled with look-alike letters from other alphabets. It is not {pool.lookalikeOf}.
          </p>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <Stat label="Circular share" value={pct(pool.circularShare)} />
        <Stat label="24h volume" value={usd(pool.volume24hUsd)} />
        <Stat label="Pool age" value={age(pool.createdAt, at)} />
        <Stat label="Jupiter organic" value={pool.jupiterOrganicScore === null ? "—" : String(Math.round(pool.jupiterOrganicScore))} />
      </div>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-zinc-100">What the sample shows</h2>
        <ul className="list-disc space-y-1 pl-5 text-zinc-300">
          <li>
            {pool.sampledTrades} trades from {pool.sampledWallets} wallets, in {pool.activeWindows} of {pool.totalWindows} one-hour windows over the last 24h
            {pool.usedLatestTrades ? ", plus the pool's latest trades because the windows were thin" : ""}.
          </li>
          <li>
            The five largest wallets bought {usd(sampledIn)} and sold {usd(sampledOut)}: {pct(pool.top5Share)} of sampled volume.
          </li>
          <li>{pct(pool.dustBuyShare)} of buys were worth less than $1.</li>
          {fleet && (
            <li>
              Part of a fleet: {fleet.wallets.length} wallets that traded {fleet.sharedTokenCount} of the same long-tail tokens, seen in {fleet.pools.length} of today&apos;s pools.
            </li>
          )}
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold text-zinc-100">Largest wallets in the sample</h2>
        <div className="overflow-x-auto rounded-lg ring-1 ring-white/10">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-white/5 text-left text-xs uppercase tracking-wide text-zinc-400">
              <tr>
                <th className="px-3 py-2">Wallet</th>
                <th className="px-3 py-2 text-right">Bought</th>
                <th className="px-3 py-2 text-right">Sold</th>
                <th className="px-3 py-2 text-right">Trades</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono">
              {pool.topWallets.map((w) => (
                <tr key={w.wallet}>
                  <td className="px-3 py-2">
                    <a className="hover:underline" href={`https://solscan.io/account/${w.wallet}`} target="_blank" rel="noreferrer">
                      {short(w.wallet)}
                    </a>
                  </td>
                  <td className="px-3 py-2 text-right">{usd(w.buyUsd)}</td>
                  <td className="px-3 py-2 text-right">{usd(w.sellUsd)}</td>
                  <td className="px-3 py-2 text-right">{w.trades}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-zinc-500">
          Open the pool on{" "}
          <a className="underline" href={`https://www.geckoterminal.com/solana/pools/${pool.address}`} target="_blank" rel="noreferrer">
            GeckoTerminal
          </a>
          .
        </p>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/5 p-4 ring-1 ring-white/10">
      <p className="text-xs uppercase tracking-wide text-zinc-400">{label}</p>
      <p className="mt-1 font-mono text-2xl text-zinc-50">{value}</p>
    </div>
  );
}
