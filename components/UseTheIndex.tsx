"use client";

import { useState } from "react";

const SITE = "https://ghost-index-three.vercel.app";
const SNIPPET = `<a href="${SITE}/today"><img src="${SITE}/badge.svg" alt="Ghost Index, data by CoinGecko API"></a>`;

// The index as something others can use: a live badge, the open JSON feed, and the day's 9:16 card.
export function UseTheIndex({ day }: { day: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(SNIPPET);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  const link = "underline decoration-white/20 underline-offset-4 hover:text-cream";
  return (
    <div className="max-w-3xl space-y-6 text-mist">
      {/* eslint-disable-next-line @next/next/no-img-element -- an SVG badge served by this site, shown as people will embed it */}
      <img src="/badge.svg" alt="Ghost Index badge" height={20} />
      <div className="flex items-start gap-3 rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06]">
        <code className="flex-1 break-all font-mono text-xs text-cream/80">{SNIPPET}</code>
        <button type="button" onClick={copy} className="shrink-0 rounded-full px-3 py-1 text-xs text-cream ring-1 ring-white/15 transition hover:bg-white/[0.06]">
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <ul className="space-y-2 text-sm">
        <li>
          <a className={link} href="/api/index" target="_blank" rel="noreferrer">
            /api/index
          </a>
          : every day&apos;s index as JSON, with the snapshot file and its Solana record. Open to any site (CORS).
        </li>
        <li>
          <a className={link} href={`/story/${day}`} download={`ghost-index-${day}-story.png`}>
            Today&apos;s story card
          </a>
          : 9:16, for Instagram, TikTok and YouTube Shorts.
        </li>
      </ul>
      <p className="text-xs text-mist/60">Free to use with credit to Ghost Index and &quot;Data by CoinGecko API&quot;. The badge and feed update with each daily snapshot.</p>
    </div>
  );
}
