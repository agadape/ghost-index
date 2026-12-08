import { snapshot } from "@/lib/data";
import { Checker } from "./Checker";

export const metadata = { title: "Check a token · Ghost Index" };

// One example per label from today's snapshot, so a first-time visitor can try the check in one click.
function examples() {
  const pick = (pools: typeof snapshot.pools, label: string, minJupiter = 0) =>
    [...pools]
      .filter((p) => p.label === label && !p.lookalikeOf && (p.jupiterOrganicScore ?? 0) >= minJupiter)
      .sort((a, b) => b.volume24hUsd - a.volume24hUsd)[0];
  const est = snapshot.established?.pools ?? [];
  // The organic example is one Jupiter also rates well, so the two sources agree on it.
  return [pick(snapshot.pools, "circular"), pick(est, "bot_dominated"), pick(est, "organic", 50)]
    .filter((p): p is NonNullable<typeof p> => !!p)
    .map((p) => ({ name: p.name, address: p.address }));
}

export default function CheckPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-zinc-50">Check a token before you buy</h1>
        <p className="max-w-2xl text-zinc-300">
          Paste a Solana token mint or pool address. Ghost Index reads its last 24 hours of trades from CoinGecko and shows how much of the
          volume came from wallets that bought and sold back to flat.
        </p>
      </div>
      <Checker examples={examples()} />
    </div>
  );
}
