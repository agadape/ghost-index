"use client";

import dynamic from "next/dynamic";

// WebGL only runs in the browser; the lamp and beam are plain CSS so the stage looks right before the canvas loads.
const GhostScene = dynamic(() => import("./GhostScene"), { ssr: false, loading: () => <GhostSilhouette /> });

// Shown while the 3D scene loads: a faint ghost outline in the same place.
function GhostSilhouette() {
  return (
    <svg viewBox="0 0 200 240" className="absolute left-1/2 top-1/2 h-[62%] -translate-x-1/2 -translate-y-1/2 opacity-40">
      <path
        d="M100 20c-44 0-70 32-70 76v110l18-14 17 14 17-14 18 14 18-14 17 14 17-14 18 14V96c0-44-26-76-70-76z"
        fill="rgba(223,252,240,0.12)"
        stroke="rgba(223,252,240,0.5)"
        strokeDasharray="2 5"
      />
      <ellipse cx="78" cy="98" rx="10" ry="15" fill="#05070a" />
      <ellipse cx="122" cy="98" rx="10" ry="15" fill="#05070a" />
    </svg>
  );
}

export function GhostStage({ organicShare, glbUrl }: { organicShare: number; glbUrl?: string }) {
  return (
    <div className="relative mx-auto h-[420px] w-full max-w-[560px] sm:h-[480px]" aria-hidden>
      <div className="absolute left-1/2 top-0 h-3 w-24 -translate-x-1/2 rounded-b-xl bg-zinc-300 shadow-[0_0_40px_8px_rgba(167,243,208,0.55)]" />
      <div
        className="pointer-events-none absolute left-1/2 top-2 h-full w-[120%] -translate-x-1/2 blur-xl"
        style={{
          clipPath: "polygon(45% 0, 55% 0, 100% 100%, 0 100%)",
          background: "linear-gradient(to bottom, rgba(167,243,208,0.42), rgba(167,243,208,0.08) 70%, transparent)",
        }}
      />
      <div className="absolute bottom-4 left-1/2 h-10 w-72 -translate-x-1/2 rounded-[100%] bg-emerald-200/20 blur-2xl" />
      <div className="absolute inset-0">
        <GhostScene organicShare={organicShare} glbUrl={glbUrl} />
      </div>
    </div>
  );
}
