import { Bento, type BentoData } from "@/components/landing/Bento";
import { Hero } from "@/components/landing/Hero";
import { Compare, FinalCta, Lookalike } from "@/components/landing/Story";
import { Ticker, type TickerItem } from "@/components/landing/Ticker";
import { latestRecord, snapshot } from "@/lib/data";
import { pct, usd } from "@/lib/format";

export default function Landing() {
  const { index, established, pools } = snapshot;
  const labeled = [...pools].filter((p) => p.label !== "insufficient_data").sort((a, b) => b.volume24hUsd - a.volume24hUsd);
  const est = (established?.pools ?? []).filter((p) => p.label !== "insufficient_data");
  const toItem = (p: (typeof pools)[number]): TickerItem => ({
    address: p.address,
    name: p.name,
    label: p.label,
    circular: pct(p.circularShare),
    volume: usd(p.volume24hUsd),
  });
  const half = Math.ceil(labeled.length / 2);
  const rowA = labeled.slice(0, Math.min(half, 18)).map(toItem);
  const rowB = [...labeled.slice(half, half + 12), ...est.slice(0, 8)].map(toItem);

  const star = labeled.find((p) => p.label === "circular" && !p.lookalikeOf && p.topWallets.length >= 2) ?? labeled[0];
  const bento: BentoData = {
    pool: { name: star.name, label: star.label, circular: pct(star.circularShare), volume: usd(star.volume24hUsd), address: star.address },
    wallets: star.topWallets.slice(0, 3).map((w) => ({ wallet: w.wallet, buy: w.buyUsd, sell: w.sellUsd })),
    record: latestRecord ? { day: latestRecord.day, bps: latestRecord.ghostIndexBps, sha: latestRecord.snapshotSha256, network: latestRecord.network } : null,
  };
  const lookalike = pools.find((p) => p.lookalikeOf);

  return (
    <div className="-mx-4 -mt-8 px-4">
      <Hero day={index.day} ghostIndex={pct(index.ghostIndex, 1)} volume={usd(index.volumeUsd)} />
      <Ticker rows={[rowA, rowB]} />
      <Bento data={bento} />
      <Compare
        top={index.ghostIndex}
        established={established && established.index.poolsScored > 0 ? established.index.ghostIndex : null}
        topPools={index.poolsScored}
        estPools={established?.index.poolsScored ?? 0}
      />
      {lookalike?.lookalikeOf && (
        <Lookalike symbol={lookalike.name.split(" / ")[0]} target={lookalike.lookalikeOf} volume={usd(lookalike.volume24hUsd)} href={`/pool/${lookalike.address}`} />
      )}
      <FinalCta />
    </div>
  );
}
