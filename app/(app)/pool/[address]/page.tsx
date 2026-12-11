import Link from "next/link";
import { notFound } from "next/navigation";
import { CountUp, Meter, Reveal } from "@/components/app/motion";
import { WalletFlows } from "@/components/app/WalletFlows";
import { Heading } from "@/components/landing/Heading";
import { ConfidenceChip } from "@/components/ConfidenceChip";
import { ForYou } from "@/components/ForYou";
import { LabelChip } from "@/components/LabelChip";
import { PoweredBy } from "@/components/PoweredBy";
import { ShareOnX } from "@/components/ShareOnX";
import { everyPoolAddress, findPool } from "@/lib/poolhistory";
import { age, pct, usd } from "@/lib/format";

export function generateStaticParams() {
  return everyPoolAddress.map((address) => ({ address }));
}

export default async function PoolPage({ params }: PageProps<"/pool/[address]">) {
  const { address } = await params;
  const found = findPool(address);
  if (!found) notFound();
  const { pool, snap, isLatest } = found;
  const fleet = snap.fleets.find((f) => f.pools.includes(address));
  const at = Date.parse(snap.generatedAt);
  const sampledIn = pool.topWallets.reduce((s, w) => s + w.buyUsd, 0);
  const sampledOut = pool.topWallets.reduce((s, w) => s + w.sellUsd, 0);
  const n = (v: string) => <span className="font-display text-[1.35em] text-cream">{v}</span>;

  return (
    <div className="space-y-32">
      <section>
        <Link href={isLatest ? "/today" : `/day/${snap.index.day}`} className="group inline-flex items-center gap-2 text-sm text-mist transition hover:text-cream">
          <span className="transition group-hover:-translate-x-1">←</span> All pools on {snap.index.day}
        </Link>
        {!isLatest && (
          <p className="mt-4 max-w-2xl text-sm text-mist">
            This reading is from {snap.index.day}, the last day this pool was among the busiest. It has since dropped out of the list, as most pools do
            within a day.{" "}
            <Link href="/check" className="text-ghost underline decoration-ghost/30 underline-offset-4">
              Check it live
            </Link>
            .
          </p>
        )}
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Heading as="h1" parts={[pool.name]} className="text-5xl leading-[1] sm:text-7xl" />
          <LabelChip label={pool.label} />
          {pool.label !== "insufficient_data" && <ConfidenceChip pool={pool} detailed />}
        </div>
        <p className="mt-4 break-all font-mono text-xs text-mist/60">
          {pool.address}
          {pool.dex ? ` · ${pool.dex}` : ""}
        </p>
        {pool.lookalikeOf && (
          <Reveal className="mt-8 max-w-2xl border-l-2 border-ghost/60 pl-5 text-lg text-cream/90">
            This symbol is spelled with look-alike letters from other alphabets.{" "}
            <span className="font-serif text-[1.15em] italic text-ghost">It is not {pool.lookalikeOf}.</span>
          </Reveal>
        )}

        {pool.label === "insufficient_data" ? (
          <Reveal delay={0.2} className="mt-16 max-w-3xl">
            <p className="font-display text-5xl font-medium leading-[1] tracking-[-0.04em] text-mist sm:text-6xl">Too few trades to judge.</p>
            <p className="mt-5 text-xl text-mist">
              Only {pool.sampledTrades} trades turned up in the last 24 hours, so there is no circular share to show. The volume number stands on its own here.
            </p>
          </Reveal>
        ) : (
        <Reveal delay={0.2} className="mt-16 max-w-4xl">
          <p className={`font-display text-[clamp(4.5rem,13vw,9rem)] font-medium leading-[0.85] tracking-[-0.05em] ${pool.circularShare >= 0.5 ? "text-ghost [text-shadow:0_0_50px_rgba(201,191,255,0.35)]" : "text-real"}`}>
            <CountUp to={pool.circularShare} kind="pct" />
          </p>
          <p className="mt-4 text-xl text-mist">of the sampled volume was wallets buying and selling back to where they started.</p>
          <Meter ghost={pool.circularShare} className="mt-10 h-3" delay={0.3} />
        </Reveal>
        )}

        <Reveal delay={0.3} className="mt-12 max-w-4xl text-lg leading-relaxed text-mist sm:leading-loose">
          It reported {n(usd(pool.volume24hUsd))} in 24 hours, is {n(age(pool.createdAt, at))} old
          {pool.reserveUsd > 1 ? <> and holds {n(usd(pool.reserveUsd))} of liquidity</> : null}. Jupiter&apos;s organic score:{" "}
          {n(pool.jupiterOrganicScore === null ? "none" : String(Math.round(pool.jupiterOrganicScore)))}.
          <PoweredBy className="mt-3" />
        </Reveal>
        <Reveal delay={0.35} className="mt-10">
          <ForYou pool={pool} />
        </Reveal>
        <Reveal delay={0.4} className="mt-10">
          <ShareOnX
            path={`/pool/${pool.address}`}
            text={`${pool.lookalikeOf ? `A look-alike "${pool.lookalikeOf}" pool` : pool.name}: ${pct(pool.circularShare)} of its sampled volume is wallets buying and selling back (${usd(pool.volume24hUsd)} reported 24h volume). Ghost Index, built on @coingecko_api data.`}
          />
        </Reveal>
      </section>

      <section>
        <Heading parts={["Follow ", ["the money.", "text-real"]]} className="text-4xl leading-[1.05] sm:text-6xl" />
        <Reveal delay={0.2} className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
          The largest wallets in the sample. When the two wings match, the wallet sold back what it bought and ended where it started.
        </Reveal>
        <Reveal delay={0.3} className="mt-12">
          <WalletFlows flows={pool.topWallets} />
          <PoweredBy className="mt-6" />
        </Reveal>
        <Reveal className="mt-3 text-sm text-mist/70">
          Open the pool on{" "}
          <a className="text-mist underline decoration-white/20 underline-offset-4 hover:text-cream" href={`https://www.geckoterminal.com/solana/pools/${pool.address}`} target="_blank" rel="noreferrer">
            GeckoTerminal ↗
          </a>
        </Reveal>
      </section>

      <section>
        <Heading parts={["What the ", ["sample", "text-ghost"], " shows."]} className="text-4xl leading-[1.05] sm:text-6xl" />
        <div className="mt-12 max-w-3xl divide-y divide-white/[0.06] border-y border-white/[0.06]">
          {[
            <>
              {n(String(pool.sampledTrades))} trades from {n(String(pool.sampledWallets))} wallets, in {pool.activeWindows} of {pool.totalWindows} one-hour windows over the last 24
              hours{pool.usedLatestTrades ? ", plus the pool's latest trades because the windows were thin" : ""}.
            </>,
            <>
              The five largest wallets bought {n(usd(sampledIn))} and sold {n(usd(sampledOut))}: {pct(pool.top5Share)} of sampled volume.
            </>,
            <>{n(pct(pool.dustBuyShare))} of buys were worth less than $1.</>,
            ...(fleet
              ? [
                  <>
                    Part of a fleet: {n(String(fleet.wallets.length))} wallets that traded {n(String(fleet.sharedTokenCount))} of the same long-tail tokens, seen in{" "}
                    {fleet.pools.length} of today&apos;s pools.{" "}
                    <Link href="/fleets" className="text-ghost hover:underline">
                      See the fleet →
                    </Link>
                  </>,
                ]
              : []),
          ].map((line, i) => (
            <Reveal key={i} delay={i * 0.08} className="py-6 text-lg leading-relaxed text-mist">
              {line}
            </Reveal>
          ))}
        </div>
        <PoweredBy className="mt-4" />
      </section>
    </div>
  );
}
