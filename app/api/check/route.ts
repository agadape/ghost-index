import { CoinGeckoClient } from "@/lib/coingecko";
import { lookalikeOf } from "@/lib/ghost/lookalike";
import { samplePool } from "@/lib/ghost/snapshot";
import { jupiterScores } from "@/lib/jupiter";

const SOLANA_ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

// Live check of one token or pool: about 8 CoinGecko calls.
export async function GET(request: Request) {
  const address = new URL(request.url).searchParams.get("address")?.trim() ?? "";
  if (!SOLANA_ADDRESS.test(address)) {
    return Response.json({ error: "Paste a Solana token mint or pool address." }, { status: 400 });
  }
  const key = process.env.COINGECKO_API_KEY;
  if (!key) return Response.json({ error: "Server is missing its CoinGecko API key." }, { status: 500 });

  const cg = new CoinGeckoClient(key, 50);
  const pool = await cg.resolvePool(address);
  if (!pool) return Response.json({ error: "No Solana pool found for that address on CoinGecko." }, { status: 404 });

  const score = await samplePool(cg, pool.address, Date.now() - 2 * 60_000);
  const jup = pool.baseTokenAddress ? (await jupiterScores([pool.baseTokenAddress])).get(pool.baseTokenAddress) : undefined;

  return Response.json({
    pool,
    score,
    lookalikeOf: lookalikeOf(pool.baseSymbol) ?? lookalikeOf(pool.name.split(" / ")[1]),
    jupiterOrganicScore: jup?.organicScore ?? null,
    checkedAt: new Date().toISOString(),
  });
}
