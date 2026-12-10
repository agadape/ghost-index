import { forYou } from "@/lib/ghost/meaning";

type P = Parameters<typeof forYou>[0];

export function ForYou({ pool, className = "" }: { pool: P; className?: string }) {
  return (
    <div className={`max-w-3xl rounded-2xl bg-real/[0.06] p-6 ring-1 ring-real/25 ${className}`}>
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-real">What this means for you</p>
      <ul className="mt-3 space-y-2 text-lg leading-relaxed text-cream/90">
        {forYou(pool).map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-mist/70">How to read the volume figure, not advice to buy or sell.</p>
    </div>
  );
}
