export const pct = (x: number, digits = 0) => `${(100 * x).toFixed(digits)}%`;

export function usd(x: number): string {
  const a = Math.abs(x);
  const s = a >= 1e9 ? `${(a / 1e9).toFixed(2)}B` : a >= 1e6 ? `${(a / 1e6).toFixed(1)}M` : a >= 1e3 ? `${(a / 1e3).toFixed(1)}k` : a.toFixed(0);
  return `${x < 0 ? "-" : ""}$${s}`;
}

export const short = (addr: string) => `${addr.slice(0, 4)}…${addr.slice(-4)}`;

export const LABEL_TEXT: Record<string, string> = {
  circular: "Circular",
  dust: "Dust buys",
  bot_dominated: "Bot-dominated",
  organic: "Organic",
  insufficient_data: "Not enough data",
};

// The landing's colours: lilac is volume that went in a circle, amber is volume that stayed real.
export const LABEL_CLASS: Record<string, string> = {
  circular: "bg-ghost/[0.12] text-ghost ring-ghost/30",
  dust: "bg-ghost-deep/[0.16] text-[#b4a9ff] ring-ghost-deep/40",
  bot_dominated: "bg-cream/[0.08] text-cream/90 ring-cream/25",
  organic: "bg-real/[0.12] text-real ring-real/35",
  insufficient_data: "bg-white/[0.04] text-mist/70 ring-white/10",
};

// Solid colour per label, for glyphs and dots.
export const LABEL_COLOR: Record<string, string> = {
  circular: "#c9bfff",
  dust: "#8b7cf6",
  bot_dominated: "#e9e3d6",
  organic: "#ffb547",
  insufficient_data: "#5d5873",
};

export function ageHours(createdAt?: string, at = Date.now()): number | null {
  if (!createdAt) return null;
  return (at - Date.parse(createdAt)) / 3600_000;
}

export function age(createdAt?: string, at = Date.now()): string {
  const h = ageHours(createdAt, at);
  if (h === null) return "—";
  if (h < 48) return `${Math.max(1, Math.round(h))}h`;
  return `${Math.round(h / 24)}d`;
}
