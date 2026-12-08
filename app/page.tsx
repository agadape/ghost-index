import Link from "next/link";
import { GhostStage } from "@/components/landing/GhostStage";
import { snapshot } from "@/lib/data";
import { pct, usd } from "@/lib/format";

export default function Landing() {
  const { index, established, fleets, pools } = snapshot;
  const fake = pools.find((p) => p.lookalikeOf);
  const biggestFleet = fleets[0];

  return (
    <div className="-mx-4 -mt-8 overflow-hidden">
      <section className="relative px-4 pb-16 pt-6 text-center">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[640px] w-screen -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.12),transparent_60%)]" />
        <GhostStage organicShare={1 - index.ghostIndex} />
        <p className="relative mt-2 text-sm uppercase tracking-[0.25em] text-emerald-200/70">Ghost Index · {index.day}</p>
        <h1 className="relative mx-auto mt-4 max-w-3xl text-5xl font-semibold leading-[1.05] tracking-tight text-zinc-50 sm:text-7xl">
          {pct(index.ghostIndex, 1)} of the hype
          <br />
          is <span className="text-emerald-200">ghosts</span>.
        </h1>
        <p className="relative mx-auto mt-5 max-w-xl text-lg text-zinc-300">
          Of the {usd(index.volumeUsd)} traded today in Solana&apos;s top long-tail pools, almost all came from the same wallets buying and selling
          back. We measure it every day.
        </p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/check" className="rounded-full bg-emerald-200 px-6 py-3 text-sm font-semibold text-zinc-950 shadow-[0_0_30px_rgba(167,243,208,0.35)] hover:bg-emerald-100">
            Check a token before you buy
          </Link>
          <Link href="/today" className="rounded-full px-6 py-3 text-sm font-semibold text-zinc-100 ring-1 ring-white/20 hover:bg-white/5">
            See today&apos;s index →
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-4 px-4 pb-20 sm:grid-cols-3">
        <Stat big={pct(index.ghostIndex, 1)} tone="text-rose-200" label="of volume in today's top long-tail pools is wallets trading back to flat" />
        <Stat
          big={established && established.index.poolsScored > 0 ? pct(established.index.ghostIndex, 1) : "—"}
          tone="text-emerald-200"
          label="in established pools (≥ $50k liquidity, ≥ 7 days old)"
        />
        <Stat
          big={biggestFleet ? String(biggestFleet.sharedTokenCount) : "—"}
          tone="text-zinc-50"
          label={biggestFleet ? `tokens shared by one fleet of ${biggestFleet.wallets.length} wallets` : "fleets of wallets that trade the same tokens"}
        />
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-20">
        <h2 className="text-center text-sm uppercase tracking-[0.25em] text-zinc-400">How it works</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Step n="1" title="Read every trade" text="Each day, the top Solana pools by volume and their trades with wallet addresses come from CoinGecko API." />
          <Step n="2" title="Find the round trips" text="A wallet that buys and then sells back to flat adds volume but no demand. Pools where it is 90% or more are labelled Circular." />
          <Step n="3" title="Record it on Solana" text="The day's number and a hash of the evidence are attested on Solana, and this site checks them from your browser." />
        </div>
      </section>

      {fake && (
        <section className="mx-auto max-w-3xl px-4 pb-20">
          <Link
            href={`/pool/${fake.address}`}
            className="block rounded-2xl bg-gradient-to-b from-rose-500/15 to-transparent p-6 ring-1 ring-rose-400/25 transition hover:ring-rose-300/50"
          >
            <p className="text-sm uppercase tracking-[0.2em] text-rose-200/80">Found today</p>
            <p className="mt-2 text-2xl font-semibold text-zinc-50">
              A look-alike &ldquo;{fake.lookalikeOf}&rdquo; pool reporting {usd(fake.volume24hUsd)} of 24h volume
            </p>
            <p className="mt-2 text-zinc-300">Its symbol is spelled with look-alike letters from other alphabets. See the evidence →</p>
          </Link>
        </section>
      )}

      <section className="px-4 pb-24 text-center">
        <p className="mx-auto max-w-xl text-2xl font-semibold text-zinc-50">Volume is the first number everyone looks at. Check it before you trust it.</p>
        <Link href="/check" className="mt-6 inline-block rounded-full bg-emerald-200 px-6 py-3 text-sm font-semibold text-zinc-950 hover:bg-emerald-100">
          Check a token
        </Link>
      </section>
    </div>
  );
}

function Stat({ big, label, tone }: { big: string; label: string; tone: string }) {
  return (
    <div className="rounded-2xl bg-white/[0.03] p-6 ring-1 ring-white/10 backdrop-blur">
      <p className={`font-mono text-4xl ${tone}`}>{big}</p>
      <p className="mt-2 text-sm text-zinc-400">{label}</p>
    </div>
  );
}

function Step({ n, title, text }: { n: string; title: string; text: string }) {
  return (
    <div className="rounded-2xl bg-white/[0.03] p-6 ring-1 ring-white/10">
      <p className="font-mono text-sm text-emerald-200/80">0{n}</p>
      <p className="mt-2 text-lg font-semibold text-zinc-50">{title}</p>
      <p className="mt-2 text-sm text-zinc-400">{text}</p>
    </div>
  );
}
