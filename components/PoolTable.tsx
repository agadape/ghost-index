import Link from "next/link";
import { ConfidenceChip } from "@/components/ConfidenceChip";
import { LabelChip } from "@/components/LabelChip";
import { age, pct, usd } from "@/lib/format";
import { realVolume } from "@/lib/ghost/meaning";
import type { PoolRow } from "@/lib/ghost/snapshot";

// A ledger rather than a boxed table: hairline rows, and each pool's volume drawn as real (amber) vs circular (lilac).
export function PoolTable({ pools, at }: { pools: PoolRow[]; at: number }) {
  return (
    <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
      <table className="w-full min-w-[860px] text-sm">
        <thead className="text-left text-[13px] text-mist/70">
          <tr className="border-b border-white/[0.08]">
            <th className="py-3 pr-4 font-normal">Pool</th>
            <th className="py-3 pr-4 font-normal">Pattern and confidence</th>
            <th className="w-[22%] py-3 pr-4 font-normal">Real vs circular</th>
            <th className="py-3 pr-4 text-right font-normal">Reported 24h</th>
            <th className="py-3 pr-4 text-right font-normal text-real/80">Real 24h</th>
            <th className="py-3 pr-4 text-right font-normal">Liquidity</th>
            <th className="py-3 pr-4 text-right font-normal">Age</th>
            <th className="py-3 text-right font-normal">Jupiter</th>
          </tr>
        </thead>
        <tbody>
          {pools.map((p) => {
            const real = Math.max(0, 1 - p.circularShare);
            return (
              <tr key={p.address} className="group border-b border-white/[0.05] transition-colors hover:bg-white/[0.025]">
                <td className="py-3.5 pr-4">
                  <Link href={`/pool/${p.address}`} className="inline-flex items-baseline gap-2">
                    <span className="font-display text-[15px] font-medium tracking-[-0.01em] text-cream transition group-hover:text-ghost">{p.name}</span>
                    <span className="text-xs text-mist/50">{p.dex}</span>
                  </Link>
                  {p.lookalikeOf && <span className="ml-2 font-serif text-sm italic text-ghost">not {p.lookalikeOf}</span>}
                </td>
                <td className="py-3.5 pr-4">
                  <span className="inline-flex items-center gap-2.5">
                    <LabelChip label={p.label} />
                    {p.label !== "insufficient_data" && <ConfidenceChip pool={p} />}
                  </span>
                </td>
                <td className="py-3.5 pr-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
                      <span className="h-full bg-real" style={{ width: `${real * 100}%` }} />
                      <span className="h-full bg-ghost/70" style={{ width: `${p.circularShare * 100}%` }} />
                    </div>
                    <span className="w-10 text-right font-mono text-xs text-mist">{pct(p.circularShare)}</span>
                  </div>
                </td>
                <td className="py-3.5 pr-4 text-right font-mono text-mist">{usd(p.volume24hUsd)}</td>
                <td className="py-3.5 pr-4 text-right font-mono text-real">{p.label === "insufficient_data" ? "—" : usd(realVolume(p))}</td>
                <td className="py-3.5 pr-4 text-right font-mono text-mist">{p.reserveUsd > 1 ? usd(p.reserveUsd) : "—"}</td>
                <td className="py-3.5 pr-4 text-right font-mono text-mist">{age(p.createdAt, at)}</td>
                <td className="py-3.5 text-right font-mono text-mist">{p.jupiterOrganicScore === null ? "—" : Math.round(p.jupiterOrganicScore)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
