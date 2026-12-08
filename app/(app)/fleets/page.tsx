import Link from "next/link";
import { allPools, snapshot } from "@/lib/data";
import { short, usd } from "@/lib/format";

export const metadata = { title: "Fleets · Ghost Index" };

const ROW = 30;

export default function FleetsPage() {
  const { fleets, index } = snapshot;
  const poolByAddr = new Map(allPools.map((p) => [p.address, p]));

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-zinc-50">Fleets</h1>
        <p className="max-w-2xl text-zinc-300">
          A fleet is a group of wallets that traded at least five of the same long-tail tokens. They are taken from the largest wallets in
          today&apos;s biggest circular pools. On {index.day}, {fleets.length} fleets turned up.
        </p>
      </div>

      {fleets.map((f, i) => {
        const pools = f.pools.map((a) => poolByAddr.get(a)).filter((p): p is NonNullable<typeof p> => !!p);
        const edges = pools.flatMap((p, pi) =>
          p.topWallets
            .map((w) => ({ wi: f.wallets.indexOf(w.wallet), pi, usd: w.buyUsd + w.sellUsd }))
            .filter((e) => e.wi >= 0),
        );
        const volume = edges.reduce((s, e) => s + e.usd, 0);
        const height = Math.max(f.wallets.length, pools.length) * ROW + 20;
        const walletY = (wi: number) => 20 + wi * ROW + ((Math.max(f.wallets.length, pools.length) - f.wallets.length) * ROW) / 2;
        const poolY = (pi: number) => 20 + pi * ROW + ((Math.max(f.wallets.length, pools.length) - pools.length) * ROW) / 2;

        return (
          <section key={i} className="space-y-3 rounded-lg bg-white/5 p-4 ring-1 ring-white/10">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold text-zinc-100">Fleet {i + 1}</h2>
              <p className="text-sm text-zinc-400">
                <b className="text-zinc-100">{f.wallets.length}</b> wallets · <b className="text-zinc-100">{f.sharedTokenCount}</b> long-tail tokens traded
                by two or more of them · {usd(volume)} sampled today in {pools.length} pools
              </p>
            </div>
            <svg viewBox={`0 0 640 ${height}`} className="w-full" role="img" aria-label={`Fleet ${i + 1}: wallets linked to the pools they traded`}>
              {edges.map((e, k) => (
                <line
                  key={k}
                  x1={170}
                  y1={walletY(e.wi)}
                  x2={430}
                  y2={poolY(e.pi)}
                  stroke="rgb(251 113 133)"
                  strokeOpacity={0.35 + 0.5 * Math.min(1, e.usd / Math.max(1, volume / Math.max(1, edges.length)) / 2)}
                  strokeWidth={1.5}
                />
              ))}
              {f.wallets.map((w, wi) => (
                <g key={w}>
                  <circle cx={170} cy={walletY(wi)} r={5} fill="rgb(228 228 231)" />
                  <a href={`https://solscan.io/account/${w}`} target="_blank" rel="noreferrer">
                    <text x={160} y={walletY(wi) + 4} textAnchor="end" className="fill-zinc-300 font-mono text-[12px]">
                      {short(w)}
                    </text>
                  </a>
                </g>
              ))}
              {pools.map((p, pi) => (
                <g key={p.address}>
                  <circle cx={430} cy={poolY(pi)} r={6} fill="rgb(244 63 94)" />
                  <a href={`/pool/${p.address}`}>
                    <text x={442} y={poolY(pi) + 4} className="fill-zinc-100 text-[12px]">
                      {p.name} · {usd(p.volume24hUsd)}
                    </text>
                  </a>
                </g>
              ))}
            </svg>
          </section>
        );
      })}

      <p className="text-xs text-zinc-500">
        Token lists come from each wallet&apos;s PnL on CoinGecko API. A shared token list shows a pattern; it does not prove common ownership.{" "}
        <Link href="/method" className="underline hover:text-zinc-300">
          Method
        </Link>
      </p>
    </div>
  );
}
