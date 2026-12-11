import { ImageResponse } from "next/og";
import { everyPoolAddress, findPool } from "@/lib/poolhistory";
import { LABEL_COLOR, LABEL_TEXT, pct, usd } from "@/lib/format";
import { OG, OgBar, OgFrame, ogDay } from "@/lib/og";

export const alt = "Ghost Index pool card";
export const size = OG.size;
export const contentType = "image/png";

export function generateStaticParams() {
  return everyPoolAddress.map((address) => ({ address }));
}

export default async function Image({ params }: { params: Promise<{ address: string }> }) {
  const { address } = await params;
  const found = findPool(address);
  const p = found?.pool;
  // Look-alike symbols use letters the default font may not have, so the card names the symbol they imitate.
  const title = p ? (p.lookalikeOf ? `Look-alike "${p.lookalikeOf}" pool` : p.name) : "Unknown pool";
  const judged = p && p.label !== "insufficient_data";
  const color = judged ? LABEL_COLOR[p.label] : OG.ghost;
  const foot =
    p?.jupiterOrganicScore !== null && p?.jupiterOrganicScore !== undefined
      ? `Jupiter organic score: ${Math.round(p.jupiterOrganicScore)} of 100`
      : p
        ? `${usd(p.volume24hUsd)} reported 24h volume`
        : "";

  return new ImageResponse(
    (
      <OgFrame left="GHOST INDEX · POOL" right={ogDay(found?.snap.index.day ?? "")} footLeft={foot}>
        <div style={{ display: "flex", fontSize: 52, fontWeight: 600, color: OG.cream, marginTop: 24 }}>{title}</div>
        {judged ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "baseline", marginTop: 8 }}>
              <div style={{ display: "flex", fontSize: 180, fontWeight: 700, color, lineHeight: 1, letterSpacing: -7 }}>{pct(p.circularShare)}</div>
              <div style={{ display: "flex", fontSize: 40, marginLeft: 28, color }}>{LABEL_TEXT[p.label]}</div>
            </div>
            <div style={{ display: "flex", fontSize: 34, marginTop: 16, color: OG.cream }}>
              of sampled volume went in a circle: bought, then sold back.
            </div>
            <OgBar ghostShare={p.circularShare} />
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 180, fontWeight: 700, color: OG.ghost, lineHeight: 1, letterSpacing: -7, marginTop: 8 }}>
              {p ? usd(p.volume24hUsd) : "—"}
            </div>
            <div style={{ display: "flex", fontSize: 34, marginTop: 16, color: OG.cream }}>
              {p?.lookalikeOf
                ? `reported 24h volume, under a symbol spelled with letters from other alphabets. It is not ${p.lookalikeOf}.`
                : "reported 24h volume, with too few trades to sample."}
            </div>
          </div>
        )}
      </OgFrame>
    ),
    size,
  );
}
