import Link from "next/link";
import { CountUp, Meter, Reveal } from "@/components/app/motion";
import { PoolCrowd } from "@/components/app/PoolCrowd";
import { Heading } from "@/components/landing/Heading";
import { OnchainRecord } from "@/components/OnchainRecord";
import { PoolTable } from "@/components/PoolTable";
import { RankedPools } from "@/components/RankedPools";
import { PoweredBy } from "@/components/PoweredBy";
import { ShareOnX } from "@/components/ShareOnX";
import { TrendChart } from "@/components/TrendChart";
import { UseTheIndex } from "@/components/UseTheIndex";
import { crossCheck, JUP_HIGH, JUP_LOW } from "@/lib/crosscheck";
import { latestRecord, snapshot } from "@/lib/data";
import { pct, usd } from "@/lib/format";
import { readHistory } from "@/lib/history";
import { robustness } from "@/lib/ghost/robust";
import { realVolume as realOf } from "@/lib/ghost/meaning";

export const metadata = { title: "Today · Ghost Index" };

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
  const ghostVolume = index.volumeUsd * index.ghostIndex;
  const realVolume = index.volumeUsd - ghostVolume;
  const hasEstablished = !!established && established.index.poolsScored > 0;
  const rb = robustness(pools);
  const topClaimed = labeled.slice(0, 10);
  const topReal = [...labeled].sort((a, b) => realOf(b) - realOf(a)).slice(0, 10);
  const overlap = topClaimed.filter((p) => topReal.includes(p)).length;
  const realLeader = topReal[0];

  return (
    <div className="space-y-40">
      <section>
        <p className="breathe font-display text-[clamp(5.5rem,19vw,14rem)] font-medium leading-[0.82] tracking-[-0.06em] text-ghost [text-shadow:0_0_60px_rgba(201,191,255,0.35)]">
          <CountUp to={index.ghostIndex} kind="pct" digits={1} />
        </p>
        <Heading
          as="h1"
          parts={[`of the ${usd(index.volumeUsd)} traded in Solana's ${index.poolsScored} busiest long-tail pools on ${index.day} `, ["went in a circle.", "text-ghost"]]}
          className="mt-8 max-w-4xl text-3xl leading-[1.1] sm:text-5xl"
        />
        <Reveal delay={0.3} className="mt-14 max-w-4xl">
          <Meter ghost={index.ghostIndex} className="h-3" delay={0.2} />
          <div className="mt-4 flex flex-wrap justify-between gap-4 text-mist">
            <p>
              <span className="font-display text-2xl text-real">{usd(realVolume)}</span> stayed real
            </p>
            <p>
              <span className="font-display text-2xl text-ghost">{usd(ghostVolume)}</span> bought and sold back by the same wallets
            </p>
          </div>
          {rb && (
            <p className="mt-6 max-w-3xl text-sm leading-relaxed text-mist">
              Not one pool&apos;s story: the largest pool is {pct(rb.largestShareOfVolume, 1)} of the volume, and without it the index is{" "}
              <span className="text-cream">{pct(rb.withoutLargest, 1)}</span>. Counting each pool once instead of by volume:{" "}
              <span className="text-cream">{pct(rb.equalWeight, 1)}</span>. {rb.circularPools} of {rb.scored} pools are circular.
              {rb.leftOut > 0 && (
                <>
                  {" "}
                  {rb.leftOut} pools with too few trades to judge, reporting {usd(rb.leftOutVolumeUsd)} between them, are left out of the index entirely.
                </>
              )}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
            <PoweredBy />
            <Link href="/accuracy" className="group text-sm font-medium text-ghost">
              How sure are we? <span className="inline-block transition group-hover:translate-x-1">→</span>
            </Link>
          </div>
        </Reveal>
        <Reveal delay={0.5} className="mt-14 max-w-3xl space-y-8">
          <OnchainRecord record={latestRecord} ghostIndexBps={Math.round(index.ghostIndex * 10_000)} />
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/check" className="rounded-full bg-real px-6 py-3 text-sm font-semibold text-ink shadow-[0_0_30px_rgba(255,181,71,0.35)] transition hover:bg-[#ffc46b]">
              Check a token
            </Link>
            <Link href={`/day/${index.day}`} className="group text-sm font-medium text-ghost">
              Today&apos;s recap and thread <span className="inline-block transition group-hover:translate-x-1">→</span>
            </Link>
            <ShareOnX
              path="/"
              text={`${pct(index.ghostIndex, 1)} of the ${usd(index.volumeUsd)} traded in Solana's top long-tail pools on ${index.day} was the same wallets buying and selling back.${
                hasEstablished ? ` Established pools: ${pct(established.index.ghostIndex, 1)}.` : ""
              } Built on @coingecko_api data.`}
            />
          </div>
        </Reveal>
      </section>

      <section>
        <Heading parts={["So what ", ["do you do with it?", "text-real"]]} className="max-w-4xl text-4xl leading-[1.05] sm:text-6xl" />
        <Reveal delay={0.2} className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
          Volume is the number everyone uses to decide what is busy. On Solana&apos;s long tail it mostly measures wallets trading with themselves. Use the
          real figure instead.
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {[
            {
              who: "Before you buy a token",
              what: "Paste it into Check a token. If it reads circular, its volume and any trending list built on it are not a reason. Look at the real volume and whether the liquidity is enough to get out.",
              href: "/check",
              cta: "Check a token",
            },
            {
              who: "If you already hold tokens",
              what: "Paste a wallet address. Every token in it gets the same reading, so you know which ones have few real buyers on the other side.",
              href: "/wallet",
              cta: "Check a wallet",
            },
            {
              who: "If you write about tokens",
              what: "Quote real volume, not reported. Every day has a recap with what changed overnight, a thread draft and a 9:16 card.",
              href: `/day/${index.day}`,
              cta: "Today's recap",
            },
            {
              who: "If you build a ranking or a feed",
              what: "Sort by real volume. The daily figures are open as JSON, with each day's fingerprint on Solana so you can prove the numbers were not changed.",
              href: "#use",
              cta: "Use the index",
            },
          ].map((c, i) => (
            <Reveal key={c.who} delay={0.1 * i}>
              <Link href={c.href} className="group block h-full rounded-2xl bg-white/[0.03] p-6 ring-1 ring-white/[0.08] transition hover:bg-white/[0.05] hover:ring-real/40">
                <p className="font-display text-xl tracking-[-0.02em] text-cream">{c.who}</p>
                <p className="mt-3 leading-relaxed text-mist">{c.what}</p>
                <p className="mt-4 text-sm font-medium text-real">
                  {c.cta} <span className="inline-block transition group-hover:translate-x-1">→</span>
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section>
        <Heading parts={[`${labeled.length} pools, `, ["one figure each.", "text-ghost"]]} className="text-4xl leading-[1.05] sm:text-6xl" />
        <Reveal delay={0.2} className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
          Each pool that had enough trades to judge, sized by what it reported in 24 hours. Hover one to see its name, click it to see its wallets.
        </Reveal>
        <Reveal delay={0.3} className="mt-14">
          <PoolCrowd pools={labeled.map((p) => ({ address: p.address, name: p.name, label: p.label, volume: p.volume24hUsd }))} />
          <PoweredBy className="mt-6" />
        </Reveal>
        {biggestFleet && (
          <Reveal delay={0.2} className="mt-12">
            <Link href="/fleets" className="group inline-flex flex-wrap items-baseline gap-x-2 text-lg text-mist">
              The largest fleet today:
              <span className="font-display text-2xl text-cream">{biggestFleet.wallets.length}</span> wallets sharing
              <span className="font-display text-2xl text-cream">{biggestFleet.sharedTokenCount}</span> tokens
              <span className="text-ghost transition group-hover:translate-x-1">→</span>
            </Link>
          </Reveal>
        )}
      </section>

      {hasEstablished && (
        <section>
          <Heading parts={["Give a pool a week, ", ["and the ghosts leave.", "text-real"]]} className="max-w-4xl text-4xl leading-[1.05] sm:text-6xl" />
          <div className="mt-16 space-y-14">
            {[
              { name: "Top-volume long-tail pools", note: `${index.poolsScored} pools · ${usd(index.volumeUsd)} · most are hours old`, share: index.ghostIndex },
              { name: "Established pools", note: `${established.index.poolsScored} pools · ${usd(established.index.volumeUsd)} · at least $50k liquidity and 7 days old`, share: established.index.ghostIndex },
            ].map((row, i) => (
              <Reveal key={row.name} delay={i * 0.15}>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="font-display text-2xl tracking-[-0.02em] text-cream">{row.name}</p>
                    <p className="mt-1 text-mist">{row.note}</p>
                  </div>
                  <p className={`font-display text-6xl font-medium tracking-[-0.04em] sm:text-7xl ${row.share >= 0.5 ? "text-ghost" : "text-real"}`}>
                    <CountUp to={row.share} kind="pct" digits={1} delay={0.2 + i * 0.15} />
                  </p>
                </div>
                <Meter ghost={row.share} className="mt-5 h-2.5" delay={0.2 + i * 0.15} />
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10 max-w-2xl text-lg leading-relaxed text-mist">
            The pools at the top of the volume rankings are mostly hours old and trade with themselves. Pools that have held liquidity for a week look very
            different.
          </Reveal>
        </section>
      )}

      <section>
        <Heading parts={["The index, ", ["day by day.", "text-ghost"]]} className="text-4xl leading-[1.05] sm:text-6xl" />
        <Reveal delay={0.2} className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
          A new point lands every day at 00:30 UTC, and each one is signed onto Solana the same morning.
        </Reveal>
        <Reveal delay={0.3} className="mt-12">
          <TrendChart points={history} />
          <PoweredBy className="mt-4" />
        </Reveal>
        <Reveal className="mt-10 flex flex-wrap items-baseline gap-x-5 gap-y-2 text-sm text-mist">
          <span>Each day has its own recap:</span>
          {[...history].reverse().map((h) => (
            <Link key={h.day} href={`/day/${h.day}`} className="text-cream underline decoration-white/20 underline-offset-4 transition hover:text-ghost">
              {h.day}
            </Link>
          ))}
        </Reveal>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Heading parts={["Ranked by what it claims, ", ["or by what's real.", "text-real"]]} className="max-w-3xl text-4xl leading-[1.05] sm:text-6xl" />
          <Link href="/check" className="group text-sm font-medium text-ghost">
            Check a token before you buy <span className="inline-block transition group-hover:translate-x-1">→</span>
          </Link>
        </div>
        {labeled.length >= 10 && realLeader && (
          <Reveal delay={0.1} className="mt-6 max-w-3xl text-lg leading-relaxed text-mist">
            Trending lists order pools by reported volume. Take out the round trips and the order turns over:{" "}
            <span className="text-cream">{overlap === 0 ? "none" : overlap} of the 10 pools</span> with the most reported volume{" "}
            {overlap === 1 ? "is" : "are"} still in the top 10 by real volume. The pool with the most real volume today is{" "}
            <Link href={`/pool/${realLeader.address}`} className="text-real underline decoration-real/30 underline-offset-4">
              {realLeader.name}
            </Link>
            , at {usd(realOf(realLeader))} of {usd(realLeader.volume24hUsd)}.
          </Reveal>
        )}
        <Reveal delay={0.2} className="mt-12">
          <RankedPools pools={labeled} at={at} />
          <PoweredBy className="mt-4" />
        </Reveal>
        {thin.length > 0 && (
          <Reveal className="mt-8">
            <details className="group text-mist">
              <summary className="cursor-pointer list-none text-sm transition hover:text-cream">
                <span className="mr-2 inline-block transition group-open:rotate-90">›</span>
                {thin.length} more pools had too few trades to label ({usd(thin.reduce((s, p) => s + p.volume24hUsd, 0))} reported 24h volume)
              </summary>
              <ul className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                {thin.map((p) => (
                  <li key={p.address} className="flex items-baseline justify-between gap-3 border-b border-white/[0.05] pb-2">
                    <Link href={`/pool/${p.address}`} className="text-cream/80 hover:text-cream">
                      {p.name}
                      {p.lookalikeOf && <span className="ml-2 font-serif italic text-ghost">not {p.lookalikeOf}</span>}
                    </Link>
                    <span className="font-mono text-xs text-mist/70">
                      {usd(p.volume24hUsd)} · {p.sampledTrades} trades
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          </Reveal>
        )}
      </section>

      {est.length > 0 && (
        <section>
          <Heading parts={["The ", ["established", "text-real"], " pools."]} className="text-4xl leading-[1.05] sm:text-6xl" />
          <Reveal delay={0.2} className="mt-12">
            <PoolTable pools={est} at={at} />
            <PoweredBy className="mt-4" />
          </Reveal>
        </section>
      )}

      <section>
        <Heading parts={["A second opinion ", ["from Jupiter.", "text-real"]]} className="text-4xl leading-[1.05] sm:text-6xl" />
        <Reveal delay={0.2} className="mt-6 max-w-3xl text-lg leading-relaxed text-mist">
          Jupiter&apos;s Organic Score rates the same tokens with its own method, which is not public. Of {xc.circularWithScore} pools labelled Circular here,{" "}
          <span className="font-display text-2xl text-ghost">{xc.circularJupLow}</span> also score under {JUP_LOW} on Jupiter. Of {xc.organicWithScore} labelled
          Organic, <span className="font-display text-2xl text-real">{xc.organicJupHigh}</span> score {JUP_HIGH} or more. Where the two disagree, the evidence is
          one click away.
        </Reveal>
        <Reveal delay={0.3} className="mt-10">
          {xc.disagreements.length > 0 ? (
            <ul className="max-w-4xl">
              {xc.disagreements.slice(0, 6).map(({ pool, reason }) => (
                <li key={pool.address} className="border-b border-white/[0.06]">
                  <Link href={`/pool/${pool.address}`} className="group flex flex-wrap items-baseline gap-x-4 gap-y-1 py-4">
                    <span className="font-display text-xl text-cream transition group-hover:text-ghost">{pool.name}</span>
                    <span className="text-sm text-mist/60">{pool.dex}</span>
                    <span className="flex-1 text-mist">{reason}</span>
                    <span className="text-ghost transition group-hover:translate-x-1">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-mist">No disagreements today.</p>
          )}
        </Reveal>
      </section>

      <section id="use" className="scroll-mt-28">
        <Heading parts={["Use ", ["the index.", "text-real"]]} className="max-w-4xl text-4xl leading-[1.05] sm:text-6xl" />
        <Reveal delay={0.2} className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
          Put the daily number in a newsletter, a README or a dashboard. It updates itself.
        </Reveal>
        <Reveal delay={0.3} className="mt-10">
          <UseTheIndex day={snapshot.index.day} />
        </Reveal>
      </section>

      <p className="max-w-3xl text-sm text-mist/60">
        Snapshot taken {new Date(generatedAt).toUTCString()}. Labels describe trading patterns only, not who is behind a wallet.{" "}
        <Link href="/method" className="text-mist underline decoration-white/20 underline-offset-4 hover:text-cream">
          How it is measured
        </Link>
      </p>
    </div>
  );
}
