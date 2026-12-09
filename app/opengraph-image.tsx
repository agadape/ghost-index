import { ImageResponse } from "next/og";
import { snapshot } from "@/lib/data";
import { pct, usd } from "@/lib/format";
import { OG, OgBar, OgFrame, ogDay } from "@/lib/og";

export const alt = "Ghost Index: share of Solana's top long-tail volume from wallets trading in circles";
export const size = OG.size;
export const contentType = "image/png";

export default function Image() {
  const { index, established } = snapshot;
  const foot =
    established && established.index.poolsScored > 0
      ? `Pools a week or older: ${pct(established.index.ghostIndex, 1)}`
      : `${index.circularPools} of ${index.poolsScored} pools circular`;
  return new ImageResponse(
    (
      <OgFrame left="GHOST INDEX" right={ogDay(index.day)} footLeft={foot}>
        <div style={{ display: "flex", fontSize: 200, fontWeight: 700, color: OG.ghost, lineHeight: 1, letterSpacing: -8 }}>{pct(index.ghostIndex, 1)}</div>
        <div style={{ display: "flex", fontSize: 40, marginTop: 20, maxWidth: 1000 }}>
          {`of the ${usd(index.volumeUsd)} traded in Solana's ${index.poolsScored} busiest long-tail pools went in a circle.`}
        </div>
        <OgBar ghostShare={index.ghostIndex} />
      </OgFrame>
    ),
    size,
  );
}
