import Link from "next/link";

// The small header on every page except the landing.
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-ink/70 backdrop-blur-md">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm sm:gap-x-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-zinc-100">
          <span className="h-2 w-2 rounded-full bg-ghost shadow-[0_0_10px_2px_rgba(201,191,255,0.7)]" />
          Ghost Index
        </Link>
        <Link href="/today" className="text-zinc-400 hover:text-zinc-100">
          Today
        </Link>
        <Link href="/check" className="text-zinc-400 hover:text-zinc-100">
          Check a token
        </Link>
        <Link href="/fleets" className="text-zinc-400 hover:text-zinc-100">
          Fleets
        </Link>
        <Link href="/method" className="text-zinc-400 hover:text-zinc-100">
          Method
        </Link>
      </nav>
    </header>
  );
}
