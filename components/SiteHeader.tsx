"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { GhostMark } from "@/components/GhostMark";

const LINKS = [
  { href: "/today", label: "Today" },
  { href: "/check", label: "Check" },
  { href: "/wallet", label: "Wallet" },
  { href: "/fleets", label: "Fleets" },
  { href: "/method", label: "Method" },
];

// A floating bar on every page except the landing; a soft light slides under the page you're on.
export function SiteHeader() {
  const path = usePathname();
  const active = (href: string) => path === href || (href === "/today" && path.startsWith("/pool/"));

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full bg-ink/60 py-2 pl-4 pr-2 ring-1 ring-white/[0.08] backdrop-blur-xl">
        <Link href="/" className="group flex shrink-0 items-center gap-2 font-display text-[15px] font-medium tracking-[-0.02em] text-cream">
          <GhostMark className="h-5 w-5 text-ghost drop-shadow-[0_0_8px_rgba(201,191,255,0.7)] transition group-hover:-translate-y-0.5" />
          <span className="hidden sm:inline">Ghost Index</span>
        </Link>
        <div className="flex items-center overflow-x-auto [scrollbar-width:none]">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`relative isolate whitespace-nowrap rounded-full px-2 py-1.5 text-[13px] transition sm:px-4 sm:text-sm ${active(l.href) ? "text-cream" : "text-mist hover:text-cream"}`}
            >
              {active(l.href) && (
                <motion.span
                  layoutId="nav-light"
                  className="absolute inset-0 -z-10 rounded-full bg-white/[0.07] ring-1 ring-ghost/25"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
