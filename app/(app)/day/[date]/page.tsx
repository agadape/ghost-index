import Link from "next/link";
import { notFound } from "next/navigation";
import { CountUp, Meter, Reveal } from "@/components/app/motion";
import { Heading } from "@/components/landing/Heading";
import { OnchainRecord } from "@/components/OnchainRecord";
import { LabelChip } from "@/components/LabelChip";
import { PoweredBy } from "@/components/PoweredBy";
import { ShareOnX } from "@/components/ShareOnX";
import { dayName, dayShort, threadFor } from "@/lib/ghost/recap";
import { pct, usd } from "@/lib/format";
import { recapByDay, recaps, recordFor } from "@/lib/recaps";
import { ThreadDraft } from "./ThreadDraft";

const SITE = "https://ghost-index-three.vercel.app";

export function generateStaticParams() {
  return recaps.map((r) => ({ date: r.day }));
}

export async function generateMetadata({ params }: PageProps<"/day/[date]">) {
  const { date } = await params;
  return { title: `${dayName(date)} · Ghost Index` };
}

export default async function DayPage({ params }: PageProps<"/day/[date]">) {
  const { date } = await params;
  const r = recapByDay(date);
  if (!r) notFound();
  const record = recordFor(r.day);
  const n = (s: string) => <span className="font-display text-[1.35em] text-cream">{s}</span>;
  const delta = r.deltaPoints;

  return (
    <div className="space-y-32">
      <section>
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-mist">
          {r.prevDay ? (
            <Link href={`/day/${r.prevDay}`} className="group transition hover:text-cream">
              <span className="inline-block transition group-hover:-translate-x-1">←</span> {dayName(r.prevDay)}
            </Link>
          ) : (
            <span className="text-mist/40">First day</span>
          )}
          {r.nextDay ? (
            <Link href={`/day/${r.nextDay}`} className="group transition hover:text-cream">
              {dayName(r.nextDay)} <span className="inline-block transition group-hover:translate-x-1">→</span>
            </Link>
          ) : (
            <Link href="/today" className="group transition hover:text-cream">
              Today&apos;s full index <span className="inline-block transition group-hover:translate-x-1">→</span>
            </Link>
          )}
        </div>
        <p className="mt-12 font-mono text-sm uppercase tracking-[0.2em] text-mist">{dayName(r.day)}</p>
        <p className="breathe mt-4 font-display text-[clamp(5rem,17vw,12rem)] font-medium leading-[0.85] tracking-[-0.06em] text-ghost [text-shadow:0_0_60px_rgba(201,191,255,0.35)]">
          <CountUp to={r.ghostIndex} kind="pct" digits={1} />
        </p>
        <Heading
          as="h1"
          parts={[`of the ${usd(r.volumeUsd)} traded in Solana's ${r.poolsScored} busiest long-tail pools `, ["went in a circle.", "text-ghost"]]}
          className="mt-8 max-w-4xl text-3xl leading-[1.1] sm:text-5xl"
        />
        <Reveal delay={0.3} className="mt-8 max-w-3xl text-lg leading-relaxed text-mist">
          {delta === null
            ? "The first day of the index."
            : `${Math.abs(delta) < 0.05 ? "Level with" : delta > 0 ? `Up ${delta.toFixed(1)} points from` : `Down ${Math.abs(delta).toFixed(1)} points from`} ${dayShort(r.prevDay!)}.`}
          {r.established !== null && (
            <>
              {" "}
              Pools that have held liquidity for a week: {n(pct(r.established, 1))}, across {r.establishedPools} pools. A group that small swings with one large pool
              joining or leaving.
            </>
          )}
          <PoweredBy className="mt-4" />
        </Reveal>
      </section>

      {r.carried && (
        <section>
          <Heading parts={["Yesterday's list ", ["is gone.", "text-ghost"]]} className="max-w-4xl text-4xl leading-[1.05] sm:text-6xl" />
          <Reveal delay={0.2} className="mt-6 max-w-3xl text-lg leading-relaxed text-mist">
            Of the {n(String(r.carried.previous))} pools in the {dayShort(r.prevDay!)} list, {n(String(r.carried.stillListed))} are still in it.{" "}
            {n(usd(r.carried.goneVolumeUsd))} of that day&apos;s reported volume sat in pools that dropped out overnight.
            {r.medianAgeHours !== null && (
              <>
                {" "}
                The median pool in this list is {n(`${Math.round(r.medianAgeHours)} hours`)} old, and {r.poolsUnderADay} are less than a day old.
              </>
            )}
          </Reveal>
          <Reveal delay={0.3} className="mt-10 max-w-4xl">
            <Meter ghost={1 - r.carried.stillListed / r.carried.previous} className="h-3" delay={0.2} />
            <div className="mt-4 flex flex-wrap justify-between gap-4 text-mist">
              <p>
                <span className="font-display text-2xl text-real">{r.carried.stillListed}</span> still listed
              </p>
              <p>
                <span className="font-display text-2xl text-ghost">{r.carried.previous - r.carried.stillListed}</span> gone overnight
              </p>
            </div>
          </Reveal>
        </section>
      )}

      {(r.lookalikes.length > 0 || r.fleets) && (
        <section className="max-w-4xl space-y-10">
          {r.lookalikes.slice(0, 2).map((l) => (
            <Reveal key={l.address} className="border-l-2 border-ghost/60 pl-6 text-xl leading-relaxed text-cream/90">
              A pool whose symbol imitates <span className="font-serif text-[1.15em] italic text-ghost">{l.lookalikeOf}</span> with letters from other alphabets
              reported {n(usd(l.volumeUsd))} of 24h volume from {n(String(l.trades))} sampled trades
              {l.daysRunning > 1 ? <>, day {n(String(l.daysRunning))} in a row in the list</> : null}.{" "}
              <Link href={`/pool/${l.address}`} className="text-ghost hover:underline">
                See the pool →
              </Link>
            </Reveal>
          ))}
          {r.fleets && (
            <Reveal className="text-xl leading-relaxed text-mist">
              {n(String(r.fleets.count))} {r.fleets.count === 1 ? "fleet" : "fleets"} of {n(String(r.fleets.wallets))} wallets.{" "}
              {r.prevDay ? (
                <>
                  {n(String(r.fleets.seenBefore))} of those wallets were already in a fleet on an earlier day.{" "}
                </>
              ) : null}
              <Link href="/fleets" className="text-ghost hover:underline">
                Today&apos;s fleets →
              </Link>
            </Reveal>
          )}
        </section>
      )}

      <section>
        <Heading parts={["The biggest pools ", ["that day.", "text-ghost"]]} className="text-4xl leading-[1.05] sm:text-6xl" />
        <Reveal delay={0.2} className="mt-12 max-w-4xl">
          <ul>
            {r.top.map((p) => (
              <li key={p.address} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2 border-b border-white/[0.06] py-4 sm:grid-cols-[minmax(0,1fr)_7rem_12rem]">
                <span className="truncate font-display text-xl text-cream">
                  {p.name}
                  {p.lookalikeOf && <span className="ml-2 font-serif text-base italic text-ghost">not {p.lookalikeOf}</span>}
                </span>
                <span className="text-right text-cream">{usd(p.volume24hUsd)}</span>
                <span className="col-span-2 flex items-center gap-3 sm:col-span-1 sm:justify-end">
                  <LabelChip label={p.label} />
                  <span className="font-mono text-sm text-mist">{pct(p.circularShare)}</span>
                </span>
              </li>
            ))}
          </ul>
          <PoweredBy className="mt-4" />
        </Reveal>
      </section>

      <section>
        <Heading parts={["Share ", ["the day.", "text-real"]]} className="text-4xl leading-[1.05] sm:text-6xl" />
        <Reveal delay={0.2} className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
          A thread drafted from this day&apos;s numbers. Copy it, edit it, post it yourself. The link carries a card with the day&apos;s figure.
        </Reveal>
        <Reveal delay={0.3} className="mt-10">
          <ThreadDraft posts={threadFor(r, SITE)} />
        </Reveal>
        <Reveal className="mt-8 flex flex-wrap items-center gap-6">
          <ShareOnX path={`/day/${r.day}`} text={`${pct(r.ghostIndex, 1)} of the ${usd(r.volumeUsd)} traded in Solana's top long-tail pools on ${dayShort(r.day)} went in a circle. Built on @coingecko_api data.`} />
          <a
            href={`/story/${r.day}`}
            download={`ghost-index-${r.day}-story.png`}
            className="group inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-cream ring-1 ring-white/15 transition hover:bg-white/[0.06] hover:ring-white/30"
          >
            Story card, 9:16 <span className="inline-block transition group-hover:translate-y-0.5">↓</span>
          </a>
          <span className="text-sm text-mist/70">for Instagram, TikTok and YouTube Shorts</span>
        </Reveal>
        <Reveal className="mt-16 max-w-4xl">
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-mist">Recorded on Solana</p>
          <OnchainRecord record={record} ghostIndexBps={Math.round(r.ghostIndex * 10_000)} />
        </Reveal>
      </section>
    </div>
  );
}
