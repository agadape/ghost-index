import { Reveal } from "@/components/app/motion";
import { Heading } from "@/components/landing/Heading";
import { snapshot } from "@/lib/data";
import { WalletChecker } from "./WalletChecker";

export const metadata = { title: "Check a wallet · Ghost Index" };

export default function WalletPage() {
  // A wallet from today's largest fleet, so a visitor without a wallet can see a full answer in one click.
  const fleetWallet = snapshot.fleets[0]?.wallets[0];
  return (
    <div className="max-w-5xl">
      <Heading as="h1" parts={["What is your wallet ", ["really holding?", "text-ghost"]]} className="max-w-4xl text-5xl leading-[1.02] sm:text-7xl" />
      <Reveal delay={0.25} className="mt-8 max-w-2xl text-lg leading-relaxed text-mist">
        Connect a wallet or paste any Solana address. Ghost Index reads its token balances from the CoinGecko API and labels each long-tail token by how it
        traded in the last 24 hours: tokens in today&apos;s index right away, the rest checked live.
      </Reveal>
      <Reveal delay={0.4} className="mt-16">
        <WalletChecker sample={fleetWallet ? { wallet: fleetWallet, note: "a wallet from today's largest fleet" } : undefined} />
      </Reveal>
    </div>
  );
}
