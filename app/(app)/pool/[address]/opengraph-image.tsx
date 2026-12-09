import { ImageResponse } from "next/og";
import { allPools, poolByAddress, snapshot } from "@/lib/data";
import { LABEL_TEXT, pct, usd } from "@/lib/format";

export const alt = "Ghost Index pool card";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const LABEL_COLOR: Record<string, string> = {
  circular: "#fda4af",
  dust: "#c4b5fd",
  bot_dominated: "#fcd34d",
  organic: "#6ee7b7",
  insufficient_data: "#a1a1aa",
};

export function generateStaticParams() {
  return [...new Set(allPools.map((p) => p.address))].map((address) => ({ address }));
}

export default async function Image({ params }: { params: Promise<{ address: string }> }) {
  const { address } = await params;
  const p = poolByAddress(address);
  const color = LABEL_COLOR[p?.label ?? "insufficient_data"];
  // Look-alike symbols use letters the default font may not have, so the card names the symbol they imitate.
  const title = p ? (p.lookalikeOf ? `Look-alike "${p.lookalikeOf}" pool` : p.name) : "Unknown pool";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0b0d10", color: "#e7e5e0", padding: 64 }}>
        <div style={{ display: "flex", fontSize: 28, color: "#a1a1aa", letterSpacing: 2 }}>GHOST INDEX · {snapshot.index.day}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 72, fontWeight: 700 }}>{title}</div>
          {p && p.label === "insufficient_data" ? (
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 160, fontWeight: 700, color: "#fda4af", lineHeight: 1, marginTop: 16 }}>{usd(p.volume24hUsd)}</div>
              <div style={{ display: "flex", fontSize: 36, marginTop: 16 }}>
                {p.lookalikeOf
                  ? `reported 24h volume, under a symbol spelled with look-alike letters. It is not ${p.lookalikeOf}.`
                  : "reported 24h volume, with too few trades to sample."}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", alignItems: "baseline", marginTop: 16 }}>
                <div style={{ display: "flex", fontSize: 160, fontWeight: 700, color, lineHeight: 1 }}>{p ? pct(p.circularShare) : "—"}</div>
                <div style={{ display: "flex", fontSize: 40, marginLeft: 24, color }}>{p ? LABEL_TEXT[p.label] : ""}</div>
              </div>
              <div style={{ display: "flex", fontSize: 36, marginTop: 16 }}>
                {p ? `of sampled volume came from wallets that bought and sold back · ${usd(p.volume24hUsd)} reported 24h volume` : ""}
              </div>
            </div>
          )}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#a1a1aa" }}>
          <div style={{ display: "flex" }}>
            {p?.jupiterOrganicScore !== null && p?.jupiterOrganicScore !== undefined ? `Jupiter organic score: ${Math.round(p.jupiterOrganicScore)}` : ""}
          </div>
          <div style={{ display: "flex" }}>Powered by CoinGecko API</div>
        </div>
      </div>
    ),
    size,
  );
}
