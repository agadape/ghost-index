import Link from "next/link";
import { snapshot } from "@/lib/data";
import { Reveal } from "@/components/app/motion";
import { Heading } from "@/components/landing/Heading";
import { Checker } from "./Checker";

export const metadata = { title: "Check a token · Ghost Index" };

// One example per label from today's snapshot, so a first-time visitor can try the check in one click.
function examples() {
  const pick = (pools: typeof snapshot.pools, label: string, minJupiter = 0) =>
    [...pools]
      .filter((p) => p.label === label && !p.lookalikeOf && (p.jupiterOrganicScore ?? 0) >= minJupiter)
      .sort((a, b) => b.volume24hUsd - a.volume24hUsd)[0];
  const est = snapshot.established?.pools ?? [];
  // The look-alike leads: the largest pool whose symbol imitates another token.
  const lookalike = [...snapshot.pools].filter((p) => p.lookalikeOf).sort((a, b) => b.volume24hUsd - a.volume24hUsd)[0];
  // The organic example is one Jupiter also rates well, so the two sources agree on it.
  return [lookalike, pick(snapshot.pools, "circular"), pick(est, "bot_dominated"), pick(est, "organic", 50)]
    .filter((p): p is NonNullable<typeof p> => !!p)
    .map((p) => ({ name: p.name, address: p.address }));
}

export default function CheckPage() {
  return (
    <div className="max-w-5xl">
      <Heading as="h1" parts={["Check a token ", ["before you trust its volume.", "text-ghost"]]} className="max-w-4xl text-5xl leading-[1.02] sm:text-7xl" />
      <Reveal delay={0.25} className="mt-8 max-w-2xl text-lg leading-relaxed text-mist">
        Paste a Solana token mint or pool address. Ghost Index reads its last 24 hours of trades from the CoinGecko API and shows how much of the volume came
        from wallets that bought and sold back to where they started.
      </Reveal>
      <Reveal delay={0.4} className="mt-16">
        <Checker examples={examples()} />
      </Reveal>
      <Reveal delay={0.5} className="mt-10">
        <Link href="/wallet" className="group text-sm font-medium text-ghost">
          Or check every token in a wallet <span className="inline-block transition group-hover:translate-x-1">→</span>
        </Link>
      </Reveal>
    </div>
  );
}
