import { ImageResponse } from "next/og";
import { usd } from "@/lib/format";
import { OG, OgBar, OgFrame, ogDay } from "@/lib/og";
import { recapByDay, recaps } from "@/lib/recaps";

export const alt = "Ghost Index daily card";
export const size = OG.size;
export const contentType = "image/png";

export function generateStaticParams() {
  return recaps.map((r) => ({ date: r.day }));
}

export default async function Image({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  const r = recapByDay(date);
  const share = r ? r.ghostIndex : 0;
  return new ImageResponse(
    (
      <OgFrame
        left="GHOST INDEX"
        right={ogDay(date)}
        footLeft={r?.carried ? `${r.carried.previous - r.carried.stillListed} of yesterday's ${r.carried.previous} pools gone overnight` : "Counted every day"}
      >
        <div style={{ display: "flex", fontSize: 200, fontWeight: 700, color: OG.ghost, lineHeight: 1, letterSpacing: -8 }}>{(share * 100).toFixed(1)}%</div>
        <div style={{ display: "flex", fontSize: 40, marginTop: 20, maxWidth: 1000 }}>
          {r ? `of the ${usd(r.volumeUsd)} traded in Solana's ${r.poolsScored} busiest long-tail pools went in a circle.` : ""}
        </div>
        <OgBar ghostShare={share} />
      </OgFrame>
    ),
    size,
  );
}
