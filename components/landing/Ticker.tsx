import Link from "next/link";

export interface TickerItem {
  address: string;
  name: string;
  label: string;
  circular: string;
  volume: string;
}

const DOT: Record<string, string> = {
  circular: "bg-rose-300",
  dust: "bg-violet-300",
  bot_dominated: "bg-amber-300",
  organic: "bg-emerald-300",
};

// Two rows of today's pools drifting in opposite directions, like a live tape.
export function Ticker({ rows }: { rows: [TickerItem[], TickerItem[]] }) {
  return (
    <section className="relative -mx-4 space-y-3 overflow-hidden py-6 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
      {rows.map((items, r) => (
        <div key={r} className={`flex w-max gap-3 ${r === 0 ? "marquee" : "marquee-reverse"}`}>
          {[...items, ...items].map((p, i) => (
            <Link
              key={`${p.address}-${i}`}
              href={`/pool/${p.address}`}
              className="flex items-center gap-2 whitespace-nowrap rounded-full bg-white/[0.04] px-4 py-2 text-sm text-zinc-300 ring-1 ring-white/10 transition hover:bg-white/[0.08]"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${DOT[p.label] ?? "bg-zinc-400"}`} />
              <span className="text-zinc-100">{p.name}</span>
              <span className="font-mono text-zinc-400">{p.circular} circular</span>
              <span className="font-mono text-zinc-500">{p.volume}</span>
            </Link>
          ))}
        </div>
      ))}
    </section>
  );
}
