import { ImageResponse } from "next/og";
import { dayName } from "@/lib/ghost/recap";
import { usd } from "@/lib/format";
import { recapByDay, recaps } from "@/lib/recaps";

export const alt = "Ghost Index daily card";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return recaps.map((r) => ({ date: r.day }));
}

// The day's card in the site's colours: lilac for volume that went in a circle, amber for what stayed real.
export default async function Image({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  const r = recapByDay(date);
  const share = r ? r.ghostIndex : 0;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "radial-gradient(ellipse at 70% 30%, #1c1633 0%, #0e0b1a 65%)",
          color: "#ece7f8",
          padding: 64,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#a39fbf", letterSpacing: 2 }}>
          <div style={{ display: "flex" }}>GHOST INDEX</div>
          <div style={{ display: "flex" }}>{dayName(date).toUpperCase()}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 200, fontWeight: 700, color: "#c9bfff", lineHeight: 1, letterSpacing: -8 }}>{(share * 100).toFixed(1)}%</div>
          <div style={{ display: "flex", fontSize: 40, marginTop: 20, maxWidth: 1000 }}>
            {r ? `of the ${usd(r.volumeUsd)} traded in Solana's ${r.poolsScored} busiest long-tail pools went in a circle.` : ""}
          </div>
          <div style={{ display: "flex", width: 1072, height: 14, borderRadius: 7, marginTop: 32, background: "#c9bfff" }}>
            <div style={{ display: "flex", width: Math.max(8, Math.round(1072 * (1 - share))), height: 14, borderRadius: 7, background: "#ffb547" }} />
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#a39fbf" }}>
          <div style={{ display: "flex" }}>
            {r?.carried ? `${r.carried.previous - r.carried.stillListed} of yesterday's ${r.carried.previous} pools gone overnight` : "Counted every day"}
          </div>
          <div style={{ display: "flex" }}>Powered by CoinGecko API</div>
        </div>
      </div>
    ),
    size,
  );
}
