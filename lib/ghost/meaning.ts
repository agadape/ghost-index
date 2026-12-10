import { usd } from "../format";

// What a reading means for someone looking at the pool. Plain and objective: it says how to read the volume
// figure, never whether to buy or sell.
type In = { label: string; volume24hUsd: number; circularShare: number; reserveUsd: number; lookalikeOf?: string | null; sampledTrades?: number };

export const realVolume = (p: { volume24hUsd: number; circularShare: number }) => p.volume24hUsd * Math.max(0, 1 - p.circularShare);

export function forYou(p: In): string[] {
  const real = usd(realVolume(p));
  const vol = usd(p.volume24hUsd);
  const exit = p.reserveUsd > 1 ? ` and whether ${usd(p.reserveUsd)} of liquidity is enough to get out of the size you have in mind` : "";
  const out: string[] = [];
  if (p.lookalikeOf) out.push(`This is not ${p.lookalikeOf}. Before sending anything, check the token's address, not its name.`);
  switch (p.label) {
    case "circular":
      out.push(
        `Do not read ${vol} as interest. ${realVolume(p) < 1000 ? "Almost none of it" : `Only about ${real} of it`} came from wallets that did not simply trade back and forth.`,
        `If the volume, or a trending list built on it, is why this pool caught your eye, it is not a reason. Look at the real figure${exit}.`,
      );
      break;
    case "bot_dominated":
      out.push(
        `Most of the ${vol} is repeat bots, often arbitrage or market making. About ${real} is a fairer read of outside interest than the headline figure.`,
      );
      break;
    case "dust":
      out.push("The buyer and holder counts are padded with buys under $1. Do not read them as a crowd.");
      break;
    case "organic":
      out.push(`The volume is roughly what it says: about ${real} of ${vol} did not round-trip. That says the trading is real, not that the token is a good buy.`);
      break;
    default:
      out.push(
        p.volume24hUsd > 1e6
          ? `${vol} of volume from only ${p.sampledTrades ?? "a few"} trades the API could find. A large figure with this few trades is itself worth noticing.`
          : "Too few trades to read the volume either way.",
      );
  }
  return out;
}
