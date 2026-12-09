import { CoinGeckoClient } from "@/lib/coingecko";
import { allPools } from "@/lib/data";
import { isLongTail } from "@/lib/ghost/majors";

const SOLANA_ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

// Read-only: one CoinGecko call for the wallet's balances, then each long-tail token is matched
// against today's index. Tokens not in the index are checked live by the page, one at a time.
export async function GET(request: Request) {
  const address = new URL(request.url).searchParams.get("address")?.trim() ?? "";
  if (!SOLANA_ADDRESS.test(address)) return Response.json({ error: "Paste a Solana wallet address." }, { status: 400 });
  const key = process.env.COINGECKO_API_KEY;
  if (!key) return Response.json({ error: "Server is missing its CoinGecko API key." }, { status: 500 });

  const cg = new CoinGeckoClient(key, 50);
  const w = await cg.walletBalances(address);
  if (!w) return Response.json({ error: "CoinGecko returned no balances for that wallet." }, { status: 404 });

  // Today's labelled pool for each base token, the busiest one when a token has several.
  const today = new Map<string, (typeof allPools)[number]>();
  for (const p of allPools) {
    if (!p.baseTokenAddress || p.label === "insufficient_data") continue;
    const seen = today.get(p.baseTokenAddress);
    if (!seen || p.volume24hUsd > seen.volume24hUsd) today.set(p.baseTokenAddress, p);
  }

  const holdings = w.balances.map((b) => {
    const p = today.get(b.mint);
    return {
      ...b,
      longTail: !b.native && (!b.symbol || isLongTail(b.symbol)),
      today: p ? { pool: p.address, poolName: p.name, label: p.label, circularShare: p.circularShare } : null,
    };
  });

  return Response.json({ wallet: address, totalValueUsd: w.totalValueUsd, holdings, checkedAt: new Date().toISOString() });
}
