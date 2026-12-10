import { ImageResponse } from "next/og";
import { pct, usd } from "@/lib/format";
import { OG, ogDay } from "@/lib/og";
import { recapByDay, recaps } from "@/lib/recaps";

// A 9:16 card of one day's recap, for Stories, Reels and Shorts: /story/2026-12-10
const W = 1080;
const H = 1920;

export function generateStaticParams() {
  return recaps.map((r) => ({ date: r.day }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  const r = recapByDay(date);
  if (!r) return new Response("No recap for that day", { status: 404 });

  const facts: [string, string][] = [];
  if (r.carried) facts.push([`${r.carried.previous - r.carried.stillListed} of ${r.carried.previous}`, "pools from yesterday's list had dropped out of it"]);
  if (r.established !== null) facts.push([pct(r.established, 1), `circular in pools that have held liquidity for a week (${r.establishedPools} pools)`]);
  const look = r.lookalikes[0];
  if (look) facts.push([usd(look.volumeUsd), `reported by a pool posing as ${look.lookalikeOf}`]);
  else if (r.fleets) facts.push([String(r.fleets.wallets), `wallets in ${r.fleets.count} fleets trading the same tokens`]);

  const real = Math.max(0.01, 1 - r.ghostIndex);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "radial-gradient(ellipse at 70% 20%, #231b40 0%, #0e0b1a 60%)",
          color: OG.cream,
          padding: "120px 88px 110px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34, color: OG.mist, letterSpacing: 3 }}>
          <div style={{ display: "flex" }}>GHOST INDEX</div>
          <div style={{ display: "flex" }}>{ogDay(r.day)}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 46, color: OG.mist, marginBottom: 12 }}>Solana&apos;s busiest long-tail pools</div>
          <div style={{ display: "flex", fontSize: 250, fontWeight: 700, color: OG.ghost, lineHeight: 1, letterSpacing: -10 }}>{pct(r.ghostIndex, 1)}</div>
          <div style={{ display: "flex", fontSize: 54, lineHeight: 1.25, marginTop: 28 }}>
            {`of the ${usd(r.volumeUsd)} traded in ${r.poolsScored} pools went in a circle: wallets buying and selling back to where they started.`}
          </div>
          <div style={{ display: "flex", width: W - 176, height: 22, borderRadius: 11, marginTop: 48, background: OG.ghost }}>
            <div style={{ display: "flex", width: Math.max(12, Math.round((W - 176) * real)), height: 22, borderRadius: 11, background: OG.real }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32, marginTop: 16, color: OG.mist }}>
            <div style={{ display: "flex", color: OG.real }}>{`real ${usd(r.volumeUsd * (1 - r.ghostIndex))}`}</div>
            <div style={{ display: "flex", color: OG.ghost }}>{`circular ${usd(r.volumeUsd * r.ghostIndex)}`}</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
          {facts.map(([big, small]) => (
            <div key={small} style={{ display: "flex", flexDirection: "column", borderTop: "2px solid rgba(255,255,255,0.08)", paddingTop: 28 }}>
              <div style={{ display: "flex", fontSize: 72, fontWeight: 700, color: OG.cream }}>{big}</div>
              <div style={{ display: "flex", fontSize: 38, color: OG.mist, marginTop: 4 }}>{small}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14, fontSize: 32, color: OG.mist }}>
          <div style={{ display: "flex" }}>Recorded on Solana. Check it yourself:</div>
          <div style={{ display: "flex", color: OG.cream, fontSize: 36 }}>{`ghost-index-three.vercel.app/day/${r.day}`}</div>
          <div style={{ display: "flex", marginTop: 18 }}>Powered by CoinGecko API</div>
        </div>
      </div>
    ),
    { width: W, height: H },
  );
}
