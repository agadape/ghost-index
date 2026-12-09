import { ImageResponse } from "next/og";
import { snapshot } from "@/lib/data";
import { pct, usd } from "@/lib/format";

export const alt = "Ghost Index: share of Solana's top long-tail volume from wallets trading in circles";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const { index, established } = snapshot;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0b0d10", color: "#e7e5e0", padding: 64 }}>
        <div style={{ display: "flex", fontSize: 28, color: "#a1a1aa", letterSpacing: 2 }}>GHOST INDEX · {index.day}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 200, fontWeight: 700, color: "#fda4af", lineHeight: 1 }}>{pct(index.ghostIndex, 1)}</div>
          <div style={{ display: "flex", fontSize: 40, marginTop: 24, maxWidth: 1000 }}>
            of {usd(index.volumeUsd)} traded in Solana&apos;s top long-tail pools was the same wallets buying and selling back.
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 28, color: "#a1a1aa" }}>
          <div style={{ display: "flex" }}>
            {established && established.index.poolsScored > 0
              ? `Established pools: ${pct(established.index.ghostIndex, 1)}`
              : `${index.circularPools} of ${index.poolsScored} pools circular`}
          </div>
          <div style={{ display: "flex" }}>Powered by CoinGecko API · on Solana</div>
        </div>
      </div>
    ),
    size,
  );
}
