import Link from "next/link";
import { CountUp, Meter, Reveal } from "@/components/app/motion";
import { Heading } from "@/components/landing/Heading";
import { ForwardTest } from "@/components/ForwardTest";
import { LabelChip } from "@/components/LabelChip";
import { PoweredBy } from "@/components/PoweredBy";
import { crossCheck, JUP_HIGH, JUP_LOW } from "@/lib/crosscheck";
import { snapshot } from "@/lib/data";
import { pct, usd } from "@/lib/format";
import validation from "@/validation/latest.json";

export const metadata = { title: "How sure are we · Ghost Index" };

type Row = { address: string; name: string; longTail: boolean; volume24hUsd: number; trades: number; share: number; label: string };
const v = validation as typeof validation & { control: { rows: Row[] } };

const LABEL_ORDER = ["circular", "bot_dominated", "dust", "organic", "insufficient_data"];
const LABEL_TEXT: Record<string, string> = {
  circular: "Circular",
  bot_dominated: "Bot-dominated",
  dust: "Dust buys",
  organic: "Organic",
  insufficient_data: "Too few trades",
};

export default function AccuracyPage() {
  const d = v.depth;
  const tol = v.tolerance;
  const an = v.anomalous;
  const ctl = v.control;
  const ctlLong = ctl.rows.filter((r) => r.longTail);
  const ctlJudged = ctlLong.filter((r) => r.label !== "insufficient_data");
  const ctlCircular = ctlJudged.filter((r) => r.label === "circular");
  const ctlMajor = ctl.rows.filter((r) => !r.longTail && r.label !== "insufficient_data");
  const ctlMajorCircular = ctlMajor.filter((r) => r.label === "circular");
  const xc = crossCheck([...snapshot.pools, ...(snapshot.established?.pools ?? [])].filter((p, i, all) => all.findIndex((q) => q.address === p.address) === i));
  const n = (s: string) => <span className="font-display text-[1.35em] text-cream">{s}</span>;
  const atMethod = tol.find((t) => t.tolerance === 0.2);
  const range = [Math.min(...tol.map((t) => t.ghostIndex)), Math.max(...tol.map((t) => t.ghostIndex))];

  return (
    <div className="space-y-36">
      <section>
        <Heading as="h1" parts={["How ", ["sure", "text-ghost"], " are we?"]} className="max-w-4xl text-5xl leading-[1.02] sm:text-7xl" />
        <Reveal delay={0.25} className="mt-8 max-w-2xl text-lg leading-relaxed text-mist">
          The daily number rests on a few choices: how many trades to read, where to draw the line, which trades to trust. Each one is tested here on live
          CoinGecko data, run on {v.day} against that day&apos;s published index of {n(pct(v.publishedIndex, 1))}.
        </Reveal>
      </section>

      <section className="max-w-4xl">
        <Reveal className="rounded-2xl bg-white/[0.03] p-6 ring-1 ring-white/[0.06] sm:p-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-mist">What needs the CoinGecko Analyst plan</p>
          <p className="mt-4 max-w-3xl leading-relaxed text-mist">
            On the free plan a pool&apos;s trades stop at the last 300 of the past 24 hours. Every number on this site needs more than that:
          </p>
          <ul className="mt-6 space-y-4">
            {[
              ["Trades within a time range", "/onchain/.../pools/{pool}/trades/range", "six one-hour windows spread over the day, instead of the last few minutes"],
              ["Cursor pagination", "cursor, per_page", `reading every trade in a window: ${v.depth.tradesAllPages.toLocaleString("en-US")} trades in the test below`],
              ["Pool megafilter", "/onchain/pools/megafilter", "today's busiest pools, and the pools CoinGecko rates well (GT Score, listed on CoinGecko) used as a control"],
              ["Wallet token balances", "/onchain/wallets/{address}/balances", "Check a wallet: every token a wallet holds, labelled"],
            ].map(([name, path, use]) => (
              <li key={name} className="grid gap-1 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6">
                <p className="text-cream">{name}</p>
                <p className="text-mist">
                  {use} <span className="block font-mono text-xs text-mist/60">{path}</span>
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs text-mist/60">
            Plan requirements as listed in the{" "}
            <a href="https://docs.coingecko.com/reference/pool-trades-contract-address-range" target="_blank" rel="noreferrer" className="underline decoration-white/20 underline-offset-4 hover:text-cream">
              CoinGecko API reference
            </a>
            .
          </p>
        </Reveal>
      </section>

      <ForwardTest />

      <section>
        <Heading parts={["Read every trade, ", ["not the first 300.", "text-ghost"]]} className="max-w-4xl text-4xl leading-[1.05] sm:text-6xl" />
        <Reveal delay={0.2} className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
          The daily run reads the first page of trades, up to 300, in each of six one-hour windows. In a busy pool that can be the last few minutes of the hour.
          Here every window was read to the end with CoinGecko&apos;s cursor pagination: {n(d.tradesFirstPage.toLocaleString("en-US"))} trades became{" "}
          {n(d.tradesAllPages.toLocaleString("en-US"))} across the {d.pools} pools with enough trades in their hourly windows.
        </Reveal>
        <div className="mt-14 grid max-w-4xl gap-12 sm:grid-cols-2">
          {[
            { name: "First page per window", note: "what the daily run reads", share: d.indexFirstPage.ghostIndex },
            { name: "Every page", note: `up to ${d.maxPages * 300} trades per window`, share: d.indexAllPages.ghostIndex },
          ].map((row, i) => (
            <Reveal key={row.name} delay={i * 0.15}>
              <p className="font-display text-6xl font-medium tracking-[-0.04em] text-ghost sm:text-7xl">
                <CountUp to={row.share} kind="pct" digits={1} delay={0.2 + i * 0.15} />
              </p>
              <p className="mt-3 font-display text-xl text-cream">{row.name}</p>
              <p className="text-mist">{row.note}</p>
              <Meter ghost={row.share} className="mt-5 h-2.5" delay={0.2 + i * 0.15} />
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-12 max-w-3xl text-lg leading-relaxed text-mist">
          {n(`${d.sameLabel} of ${d.pools}`)} pools kept the same label. A pool&apos;s circular share moved by {n((d.meanAbsShareDiff * 100).toFixed(1))} percentage points on average.
          {d.changedLabels.length > 0 && <> The ones that changed:</>}
        </Reveal>
        {d.changedLabels.length > 0 && (
          <Reveal className="mt-6 max-w-4xl">
            <ul>
              {d.changedLabels.map((c) => (
                <li key={c.address} className="border-b border-white/[0.06]">
                  <Link href={`/pool/${c.address}`} className="group flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
                    <span className="font-display text-xl text-cream transition group-hover:text-ghost">{c.name}</span>
                    <LabelChip label={c.from} />
                    <span className="text-mist">{pct(c.firstShare)} →</span>
                    <LabelChip label={c.to} />
                    <span className="text-mist">{pct(c.allShare)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        )}
        <PoweredBy className="mt-6" />
      </section>

      <section>
        <Heading parts={["Move ", ["the line.", "text-ghost"]]} className="text-4xl leading-[1.05] sm:text-6xl" />
        <Reveal delay={0.2} className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
          A wallet counts as circular when it bought and sold and ended within 20% of where it started. Tighten that to 5% or loosen it to 30%, on the same
          trades, and the index stays between {n(pct(range[0], 1))} and {n(pct(range[1], 1))}.
        </Reveal>
        <div className="mt-12 max-w-4xl divide-y divide-white/[0.06] border-y border-white/[0.06]">
          {tol.map((t, i) => (
            <Reveal key={t.tolerance} delay={i * 0.08} className="grid grid-cols-[6rem_1fr_auto] items-center gap-6 py-5">
              <p className={`font-display text-2xl ${t.tolerance === 0.2 ? "text-cream" : "text-mist"}`}>
                {pct(t.tolerance)}
                {t.tolerance === 0.2 && <span className="ml-2 align-middle text-xs text-ghost">method</span>}
              </p>
              <Meter ghost={t.ghostIndex} className="h-2" delay={0.1 + i * 0.08} />
              <p className="font-display text-2xl text-ghost">{pct(t.ghostIndex, 1)}</p>
            </Reveal>
          ))}
        </div>
        <PoweredBy className="mt-4" />
      </section>

      <section>
        <Heading parts={["Fast bots, ", ["or slow loops?", "text-real"]]} className="text-4xl leading-[1.05] sm:text-6xl" />
        <Reveal delay={0.2} className="mt-6 max-w-3xl text-lg leading-relaxed text-mist">
          A single arbitrage or sandwich hit is in and out within seconds. Of the {n(usd(v.speed.circularUsd))} of circular volume in the full sample,{" "}
          {n(pct(v.speed.fastShare, 1))} came from wallets that were in and out within {v.speed.seconds} seconds. The rest came from wallets that kept
          returning to the pool over minutes or hours, and still ended where they started. This rules out fast arbitrage, not slower market making; the
          well-rated pools further down are the check for that.
        </Reveal>
        <Reveal delay={0.3} className="mt-10 max-w-4xl">
          <Meter ghost={1 - v.speed.fastShare} className="h-3" delay={0.2} />
          <div className="mt-4 flex flex-wrap justify-between gap-4 text-mist">
            <p>
              <span className="font-display text-2xl text-real">{pct(v.speed.fastShare, 1)}</span> within {v.speed.seconds}s
            </p>
            <p>
              <span className="font-display text-2xl text-ghost">{pct(1 - v.speed.fastShare, 1)}</span> slower round-trips
            </p>
          </div>
          <PoweredBy className="mt-3" />
        </Reveal>
      </section>

      <section>
        <Heading parts={["Let CoinGecko's filter ", ["back in.", "text-ghost"]]} className="max-w-4xl text-4xl leading-[1.05] sm:text-6xl" />
        <Reveal delay={0.2} className="mt-6 max-w-3xl text-lg leading-relaxed text-mist">
          CoinGecko leaves out trades it flags as anomalous unless asked for them. For the {an.pools} largest pools, the same windows were read both ways:{" "}
          {n(an.tradesExcluded.toLocaleString("en-US"))} trades without them, {n(an.tradesIncluded.toLocaleString("en-US"))} with them, and an index of{" "}
          {n(pct(an.indexExcluded.ghostIndex, 1))} against {n(pct(an.indexIncluded.ghostIndex, 1))}.{" "}
          {an.tradesExcluded === an.tradesIncluded
            ? "None of these trades were flagged, so CoinGecko's filter is not what shapes the number: the round-trips look like ordinary trades, one by one."
            : "The daily number is measured on the trades CoinGecko considers normal."}
        </Reveal>
        <PoweredBy className="mt-6" />
      </section>

      <section>
        <Heading parts={["Pools CoinGecko ", ["rates well.", "text-real"]]} className="max-w-4xl text-4xl leading-[1.05] sm:text-6xl" />
        <Reveal delay={0.2} className="mt-6 max-w-3xl text-lg leading-relaxed text-mist">
          A method that calls everything circular proves nothing. So the exact daily method was run on the busiest Solana pools that pass CoinGecko&apos;s own
          checks: a GT Score of at least 75 and listed on CoinGecko. Of the {ctlJudged.length} long-tail pools with enough trades to judge,{" "}
          {n(String(ctlCircular.length))} came out circular, against {n(`${atMethod?.circularPools ?? 0} of ${atMethod?.pools ?? 0}`)} of
          the index pools tested above.
        </Reveal>
        <Reveal delay={0.3} className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
          {LABEL_ORDER.filter((l) => ctl.longTailLabels[l as keyof typeof ctl.longTailLabels]).map((l) => (
            <p key={l} className="flex items-baseline gap-3 text-mist">
              <span className="font-display text-4xl text-cream">{ctl.longTailLabels[l as keyof typeof ctl.longTailLabels]}</span>
              {LABEL_TEXT[l]}
            </p>
          ))}
        </Reveal>
        <Reveal delay={0.3} className="mt-10 max-w-4xl">
          <ul>
            {ctlLong
              .filter((r) => r.label !== "insufficient_data")
              .sort((a, b) => b.share - a.share)
              .map((r) => (
                <li key={r.address} className="grid grid-cols-[minmax(0,1fr)_auto_4rem] items-center gap-4 border-b border-white/[0.06] py-3">
                  <span className="truncate text-cream">{r.name}</span>
                  <LabelChip label={r.label} />
                  <span className="text-right font-mono text-sm text-mist">{pct(r.share)}</span>
                </li>
              ))}
          </ul>
          <PoweredBy className="mt-4" />
        </Reveal>
        <Reveal className="mt-10 max-w-3xl text-lg leading-relaxed text-mist">
          The index leaves out SOL, stablecoins and blue chips. The control also held {ctlMajor.length} well-rated pools of that kind, none of them in the index. On
          those the method finds the market makers:{" "}
          {n(String(ctlMajor.filter((r) => r.label === "bot_dominated").length))} come out bot-dominated and{" "}
          {n(String(ctlMajor.filter((r) => r.label === "organic").length))} organic. {ctlMajorCircular.length > 0 && (
            <>
              The {ctlMajorCircular.length} that come out circular ({ctlMajorCircular.map((r) => r.name).join(", ")}) trade one stablecoin for another, where
              buying and selling back to where you started is the whole business.
            </>
          )}
        </Reveal>
      </section>

      <section>
        <Heading parts={["A second method ", ["agrees.", "text-real"]]} className="text-4xl leading-[1.05] sm:text-6xl" />
        <Reveal delay={0.2} className="mt-6 max-w-3xl text-lg leading-relaxed text-mist">
          Jupiter&apos;s Organic Score is built differently and is not public. Across today&apos;s index and the week-old pools, of {xc.circularWithScore} pools labelled Circular that Jupiter scores, {n(String(xc.circularJupLow))}{" "}
          score under {JUP_LOW} on Jupiter. Of {xc.organicWithScore} labelled Organic, {n(String(xc.organicJupHigh))} score {JUP_HIGH} or more.
        </Reveal>
      </section>

      <section className="max-w-3xl">
        <Heading parts={["What this ", ["does not", "text-ghost"], " show."]} className="text-4xl leading-[1.05] sm:text-6xl" />
        <ul className="mt-10 space-y-5 text-lg leading-relaxed text-mist">
          <li><Reveal>A wallet is an address. Two addresses may belong to one person, and one address may trade for many. Labels describe trading, not people.</Reveal></li>
          <li><Reveal>Six one-hour windows stand in for 24 hours. A pool that is quiet in all six can be busy in between. A bot that repeats fast trades all day counts as a slow round-trip here.</Reveal></li>
          <li><Reveal>Each pool&apos;s share is weighted by the 24h volume it reports. A pool that inflates that number also weighs more in the index.</Reveal></li>
          <li><Reveal>
            The tests ran once, on one day. The script is in the repo (<code className="font-mono text-sm text-cream">scripts/validate.mts</code>) and anyone with a
            CoinGecko Analyst key can run it again. The full rules are in the{" "}
            <Link href="/method" className="text-ghost hover:underline">
              method
            </Link>
            .
          </Reveal></li>
        </ul>
      </section>
    </div>
  );
}
