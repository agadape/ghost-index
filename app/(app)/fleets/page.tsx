import Link from "next/link";
import { Reveal } from "@/components/app/motion";
import { FleetGraph } from "@/components/app/FleetGraph";
import { Heading } from "@/components/landing/Heading";
import { PoweredBy } from "@/components/PoweredBy";
import { allPools, snapshot } from "@/lib/data";
import { usd } from "@/lib/format";

export const metadata = { title: "Fleets · Ghost Index" };

export default function FleetsPage() {
  const { fleets, index } = snapshot;
  const poolByAddr = new Map(allPools.map((p) => [p.address, p]));
  const n = (v: string | number) => <span className="font-display text-[1.35em] text-cream">{v}</span>;

  return (
    <div className="space-y-32">
      <section>
        <Heading as="h1" parts={["Wallets that ", ["move together.", "text-ghost"]]} className="max-w-4xl text-5xl leading-[1.02] sm:text-7xl" />
        <Reveal delay={0.25} className="mt-8 max-w-2xl text-lg leading-relaxed text-mist">
          A fleet is a group of wallets that traded at least five of the same long-tail tokens. They are taken from the largest wallets in today&apos;s biggest circular
          pools. On {index.day}, {n(fleets.length)} fleets turned up.
        </Reveal>
      </section>

      {fleets.map((f, i) => {
        const pools = f.pools.map((a) => poolByAddr.get(a)).filter((p): p is NonNullable<typeof p> => !!p);
        const edges = pools.flatMap((p, pi) =>
          p.topWallets.map((w) => ({ wi: f.wallets.indexOf(w.wallet), pi, usd: w.buyUsd + w.sellUsd })).filter((e) => e.wi >= 0),
        );
        const volume = edges.reduce((s, e) => s + e.usd, 0);

        return (
          <section key={i} className="border-t border-white/[0.06] pt-16">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,20rem)_1fr] lg:gap-16">
              <div>
                <Heading parts={["Fleet ", [String(i + 1), "text-ghost"]]} className="text-4xl leading-none sm:text-5xl" />
                <Reveal delay={0.15} className="mt-6 text-lg leading-relaxed text-mist sm:leading-loose">
                  {n(f.wallets.length)} wallets, {n(f.sharedTokenCount)} long-tail tokens traded by two or more of them, and {n(usd(volume))} sampled today across{" "}
                  {n(pools.length)} {pools.length === 1 ? "pool" : "pools"}.
                </Reveal>
              </div>
              <Reveal delay={0.2} className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0">
                <FleetGraph
                  wallets={f.wallets}
                  pools={pools.map((p) => ({ address: p.address, name: p.name, volume: p.volume24hUsd }))}
                  edges={edges}
                  label={`Fleet ${i + 1}: wallets linked to the pools they traded`}
                />
                <p className="mt-2 text-xs text-mist/50 sm:hidden">Swipe to follow the lines to the pools →</p>
                <PoweredBy className="mt-3" />
              </Reveal>
            </div>
          </section>
        );
      })}

      <p className="max-w-3xl text-sm text-mist/60">
        Token lists come from each wallet&apos;s PnL on the CoinGecko API. A shared token list shows a pattern; it does not prove common ownership.{" "}
        <Link href="/method" className="text-mist underline decoration-white/20 underline-offset-4 hover:text-cream">
          Method
        </Link>
      </p>
    </div>
  );
}
