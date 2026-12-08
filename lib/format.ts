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

export const LABEL_CLASS: Record<string, string> = {
  circular: "bg-rose-500/15 text-rose-300 ring-rose-500/30",
  dust: "bg-violet-500/15 text-violet-300 ring-violet-500/30",
  bot_dominated: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
  organic: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  insufficient_data: "bg-zinc-500/15 text-zinc-400 ring-zinc-500/30",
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
