import { pct } from "@/lib/format";
import { recaps } from "@/lib/recaps";

// A small badge with the latest index, for READMEs, newsletters and dashboards:
// <a href="https://ghost-index-three.vercel.app/today"><img src="https://ghost-index-three.vercel.app/badge.svg" alt="Ghost Index"></a>
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
// Rough width of 11px Verdana, enough to size each segment.
const width = (s: string) => Math.round(s.length * 6.6 + 14);

export function GET() {
  const r = recaps.at(-1);
  const parts = [
    { text: "Ghost Index", bg: "#1c1633", fg: "#ece7f8" },
    { text: r ? `${pct(r.ghostIndex, 1)} circular · ${new Date(`${r.day}T00:00:00Z`).toLocaleDateString("en-US", { day: "numeric", month: "short", timeZone: "UTC" })}` : "no data", bg: "#c9bfff", fg: "#0e0b1a" },
    { text: "Data by CoinGecko", bg: "#2a2347", fg: "#a39fbf" },
  ];
  let x = 0;
  const segs = parts
    .map((p) => {
      const w = width(p.text);
      const out = `<rect x="${x}" width="${w}" height="20" fill="${p.bg}"/><text x="${x + w / 2}" y="14" fill="${p.fg}" text-anchor="middle">${esc(p.text)}</text>`;
      x += w;
      return out;
    })
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${x}" height="20" role="img" aria-label="${esc(parts.map((p) => p.text).join(" | "))}"><title>${esc(parts.map((p) => p.text).join(" | "))}</title><clipPath id="r"><rect width="${x}" height="20" rx="4"/></clipPath><g clip-path="url(#r)" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11">${segs}</g></svg>`;
  return new Response(svg, {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=900, s-maxage=900", "Access-Control-Allow-Origin": "*" },
  });
}
