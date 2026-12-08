import Link from "next/link";
import { Attribution } from "@/components/Attribution";
import { GhostMark } from "@/components/GhostMark";
import { SiteHeader } from "@/components/SiteHeader";
import { Ambient } from "@/components/landing/Ambient";

// Every page except the landing: the floating header, the same quiet room behind the content, and the footer.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grain flex min-h-svh flex-col overflow-x-clip bg-[radial-gradient(ellipse_at_50%_-10%,#1c1633_0%,#0e0b1a_55%)]">
      <SiteHeader />
      <div className="flex-1">
        <Ambient>
          <main className="mx-auto w-full max-w-6xl px-5 pb-28 pt-14 sm:px-8 sm:pt-20">{children}</main>
        </Ambient>
      </div>
      <footer className="relative border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-medium tracking-[-0.03em] text-cream">
            <GhostMark className="h-5 w-5 text-ghost" />
            Ghost Index
          </Link>
          <div className="sm:max-w-md sm:text-right">
            <Attribution />
          </div>
        </div>
      </footer>
    </div>
  );
}
