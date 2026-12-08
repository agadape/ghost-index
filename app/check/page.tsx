import { Checker } from "./Checker";

export const metadata = { title: "Check a token · Ghost Index" };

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
      <Checker />
    </div>
  );
}
