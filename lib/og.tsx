import type { ReactNode } from "react";

// Shared look for every share card: the site's night sky, lilac for volume that went in a circle, amber for what stayed real.
export const OG = {
  size: { width: 1200, height: 630 },
  ghost: "#c9bfff",
  real: "#ffb547",
  cream: "#ece7f8",
  mist: "#a39fbf",
};

export function OgFrame({ left, right, footLeft, children }: { left: string; right: string; footLeft: ReactNode; children: ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "radial-gradient(ellipse at 70% 30%, #1c1633 0%, #0e0b1a 65%)",
        color: OG.cream,
        padding: 64,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: OG.mist, letterSpacing: 2 }}>
        <div style={{ display: "flex" }}>{left}</div>
        <div style={{ display: "flex" }}>{right}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>{children}</div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: OG.mist }}>
        <div style={{ display: "flex" }}>{footLeft}</div>
        <div style={{ display: "flex" }}>Powered by CoinGecko API</div>
      </div>
    </div>
  );
}

// Full width is the volume; the amber part on the left is the share that did not go in a circle.
export function OgBar({ ghostShare }: { ghostShare: number }) {
  return (
    <div style={{ display: "flex", width: 1072, height: 14, borderRadius: 7, marginTop: 32, background: OG.ghost }}>
      <div style={{ display: "flex", width: Math.max(8, Math.round(1072 * (1 - ghostShare))), height: 14, borderRadius: 7, background: OG.real }} />
    </div>
  );
}

export const ogDay = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).toUpperCase();
