import Link from "next/link";
import { LabelChip } from "@/components/LabelChip";
import { age, pct, usd } from "@/lib/format";
import type { PoolRow } from "@/lib/ghost/snapshot";

export function PoolTable({ pools, at }: { pools: PoolRow[]; at: number }) {
  return (
    <div className="overflow-x-auto rounded-lg ring-1 ring-white/10">
      <table className="w-full min-w-[720px] text-sm">
        <thead className="bg-white/5 text-left text-xs uppercase tracking-wide text-zinc-400">
          <tr>
            <th className="px-3 py-2">Pool</th>
            <th className="px-3 py-2">Label</th>
            <th className="px-3 py-2 text-right">Circular</th>
            <th className="px-3 py-2 text-right">24h volume</th>
            <th className="px-3 py-2 text-right">Liquidity</th>
            <th className="px-3 py-2 text-right">Age</th>
            <th className="px-3 py-2 text-right">Jupiter organic</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {pools.map((p) => (
            <tr key={p.address} className="hover:bg-white/5">
              <td className="px-3 py-2">
                <Link href={`/pool/${p.address}`} className="text-zinc-100 hover:underline">
                  {p.name}
                </Link>
                <span className="ml-2 text-xs text-zinc-500">{p.dex}</span>
                {p.lookalikeOf && <span className="ml-2 rounded bg-rose-500/15 px-1.5 py-0.5 text-xs text-rose-300">not {p.lookalikeOf}</span>}
              </td>
              <td className="px-3 py-2">
                <LabelChip label={p.label} />
              </td>
              <td className="px-3 py-2 text-right font-mono">{pct(p.circularShare)}</td>
              <td className="px-3 py-2 text-right font-mono">{usd(p.volume24hUsd)}</td>
              <td className="px-3 py-2 text-right font-mono">{p.reserveUsd > 1 ? usd(p.reserveUsd) : "—"}</td>
              <td className="px-3 py-2 text-right font-mono">{age(p.createdAt, at)}</td>
              <td className="px-3 py-2 text-right font-mono">{p.jupiterOrganicScore === null ? "—" : Math.round(p.jupiterOrganicScore)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
