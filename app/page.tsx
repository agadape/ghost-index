import { Ambient } from "@/components/landing/Ambient";
import { Fleet, OneWallet, type WalletStory } from "@/components/landing/Evidence";
import { Hero } from "@/components/landing/Hero";
import { Preloader } from "@/components/landing/Preloader";
import { ScrollRail } from "@/components/landing/ScrollRail";
import { Skyline } from "@/components/landing/Skyline";
import { SmoothScroll } from "@/components/landing/SmoothScroll";
import { Compare, FinalCta, Flip, type FlipRow, Lookalike, Proof } from "@/components/landing/Story";
import { realVolume } from "@/lib/ghost/meaning";
import { Ticker, type TickerItem } from "@/components/landing/Ticker";
import { latestRecord, snapshot } from "@/lib/data";
import { explorerTx } from "@/lib/onchain";
import { pct, short, usd } from "@/lib/format";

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
  const byReal = [...scored].sort((a, b) => realVolume(b) - realVolume(a));
  const flipRow = (p: (typeof pools)[number]): FlipRow => ({ name: p.name, href: `/pool/${p.address}`, reported: usd(p.volume24hUsd), real: usd(realVolume(p)) });
  const overlap = scored.slice(0, 10).filter((p) => byReal.slice(0, 10).includes(p)).length;

  // The wallet story: the biggest round-tripper that also belongs to today's largest fleet.
  const fleet = snapshot.fleets[0];
  const inFleet = new Set(fleet?.wallets ?? []);
  const candidates = scored.flatMap((p) => p.topWallets.map((w) => ({ p, w })));
  const pick = candidates.filter(({ w }) => inFleet.has(w.wallet)).sort((a, b) => b.w.buyUsd - a.w.buyUsd)[0] ?? candidates[0];
  const story: WalletStory | null = pick
    ? { wallet: short(pick.w.wallet), pool: pick.p.name, poolHref: `/pool/${pick.p.address}`, buy: pick.w.buyUsd, sell: pick.w.sellUsd, trades: pick.w.trades }
    : null;
  const trades = pools.reduce((a, p) => a + p.sampledTrades, 0);
  const wallets = pools.reduce((a, p) => a + p.sampledWallets, 0);

  return (
    <div className="grain overflow-x-clip">
      <Preloader pools={index.poolsScored} trades={trades} wallets={wallets} day={index.day} />
      <SmoothScroll />
      <ScrollRail />
      <Hero volume={index.volumeUsd} ghostVolume={ghostVolume} pools={index.poolsScored} tape={[...rowA, ...rowB]} />
      <Skyline bars={scored.map((p) => ({ name: p.name, volume: p.volume24hUsd, share: p.circularShare }))} total={index.volumeUsd} real={index.volumeUsd - ghostVolume} />
      <Ambient>
        {story && <OneWallet story={story} />}
        {story && fleet && pick && inFleet.has(pick.w.wallet) && (
          <Fleet wallets={fleet.wallets.length} featured={story.wallet} tokens={fleet.sharedTokenCount} pools={fleet.pools.length} />
        )}
        {scored.length >= 10 && <Flip claimed={scored.slice(0, 5).map(flipRow)} real={byReal.slice(0, 5).map(flipRow)} overlap={overlap} />}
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
