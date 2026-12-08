import Link from "next/link";

export interface TickerItem {
  address: string;
  name: string;
  real: string;
  ghost: boolean;
}

// Today's pools drifting past like a news tape: name, then how much of its volume was real.
export function Ticker({ rows }: { rows: [TickerItem[], TickerItem[]] }) {
  return (
    <section className="relative space-y-5 overflow-hidden py-10 [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]">
      {rows.map((items, r) => (
        <div key={r} className={`flex w-max gap-12 ${r === 0 ? "marquee" : "marquee-reverse"}`}>
          {[...items, ...items].map((p, i) => (
            <Link key={`${p.address}-${i}`} href={`/pool/${p.address}`} className="group flex items-baseline gap-3 whitespace-nowrap">
              <span className={`h-1.5 w-1.5 self-center rounded-full ${p.ghost ? "bg-ghost shadow-[0_0_8px_rgba(201,191,255,0.9)]" : "bg-real"}`} />
              <span className="font-display font-medium tracking-[-0.04em] text-2xl text-cream/90 transition group-hover:text-cream sm:text-3xl">{p.name}</span>
              <span className={`text-sm ${p.ghost ? "text-ghost/80" : "text-real"}`}>{p.real} real</span>
            </Link>
          ))}
        </div>
      ))}
    </section>
  );
}
