import { Ambient } from "@/components/landing/Ambient";
import { Hero } from "@/components/landing/Hero";
import { Skyline } from "@/components/landing/Skyline";
import { SmoothScroll } from "@/components/landing/SmoothScroll";
import { Compare, FinalCta, Lookalike, Proof } from "@/components/landing/Story";
import { Ticker, type TickerItem } from "@/components/landing/Ticker";
import { latestRecord, snapshot } from "@/lib/data";
import { explorerTx } from "@/lib/onchain";
import { pct, usd } from "@/lib/format";

export default function Landing() {
  const { index, established, pools } = snapshot;
  const scored = pools.filter((p) => p.label !== "insufficient_data").sort((a, b) => b.volume24hUsd - a.volume24hUsd);
  const ghostVolume = index.volumeUsd * index.ghostIndex;

  const toItem = (p: (typeof pools)[number]): TickerItem => ({
    address: p.address,
    name: p.name,
    real: pct(1 - p.circularShare),
    ghost: p.circularShare >= 0.5,
  });
  const est = (established?.pools ?? []).filter((p) => p.label !== "insufficient_data");
  const rowA = scored.slice(0, 16).map(toItem);
  const rowB = [...est.slice(0, 8), ...scored.slice(16, 24)].map(toItem);
  const lookalike = pools.find((p) => p.lookalikeOf);

  return (
    <div className="grain overflow-x-clip">
      <SmoothScroll />
      <Hero volume={index.volumeUsd} ghostVolume={ghostVolume} pools={index.poolsScored} tape={[...rowA, ...rowB]} />
      <Skyline bars={scored.map((p) => ({ name: p.name, volume: p.volume24hUsd, share: p.circularShare }))} total={index.volumeUsd} real={index.volumeUsd - ghostVolume} />
      <Ambient>
        <Ticker rows={[rowB, rowA]} />
        <Compare
          top={index.ghostIndex}
          established={established && established.index.poolsScored > 0 ? established.index.ghostIndex : null}
          topPools={index.poolsScored}
          estPools={established?.index.poolsScored ?? 0}
        />
        {lookalike?.lookalikeOf && (
          <Lookalike symbol={lookalike.name.split(" / ")[0]} target={lookalike.lookalikeOf} volume={usd(lookalike.volume24hUsd)} href={`/pool/${lookalike.address}`} />
        )}
        {latestRecord && (
          <Proof
            day={index.day}
            index={pct(index.ghostIndex, 1)}
            sha={latestRecord.snapshotSha256}
            href={explorerTx(latestRecord.signature, latestRecord.network)}
            network={latestRecord.network}
          />
        )}
        <FinalCta />
      </Ambient>
    </div>
  );
}
