import { recaps, recordFor } from "@/lib/recaps";

const SITE = "https://ghost-index-three.vercel.app";
const RAW = "https://raw.githubusercontent.com/agadape/ghost-index/main/daily";
const EXPLORER = "https://explorer.solana.com";

// The index as open data: today's figure, every past day, and where each day is recorded on Solana.
// Free to use with credit to Ghost Index and "Data by CoinGecko API". CORS is open so pages can read it directly.
export function GET() {
  const days = recaps.map((r) => {
    const rec = recordFor(r.day);
    return {
      day: r.day,
      ghostIndex: Number(r.ghostIndex.toFixed(4)),
      volumeUsd: Math.round(r.volumeUsd),
      poolsScored: r.poolsScored,
      circularPools: r.circularPools,
      establishedGhostIndex: r.established === null ? null : Number(r.established.toFixed(4)),
      establishedPools: r.establishedPools,
      page: `${SITE}/day/${r.day}`,
      snapshot: `${RAW}/${r.day}.json`,
      solana: rec
        ? {
            network: rec.network,
            attestation: rec.attestation,
            transaction: `${EXPLORER}/tx/${rec.signature}${rec.network === "devnet" ? "?cluster=devnet" : ""}`,
            snapshotSha256: rec.snapshotSha256,
          }
        : null,
    };
  });
  return Response.json(
    {
      name: "Ghost Index",
      description:
        "Share of 24h volume in Solana's busiest long-tail pools that came from wallets buying and selling back to where they started. 1.0 means all of it.",
      method: `${SITE}/method`,
      attribution: "Ghost Index (ghost-index-three.vercel.app). Data by CoinGecko API.",
      latest: days.at(-1) ?? null,
      days,
    },
    { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=900, s-maxage=900" } },
  );
}
