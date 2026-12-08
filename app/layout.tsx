import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { Attribution } from "@/components/Attribution";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://ghost-index-three.vercel.app"),
  title: "Ghost Index",
  description: "How much of Solana's top long-tail volume is the same wallets trading in circles, measured daily with CoinGecko API data.",
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-[#05070a]/70 backdrop-blur-md">
          <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm sm:gap-x-6">
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-zinc-100">
              <span className="h-2 w-2 rounded-full bg-emerald-200 shadow-[0_0_10px_2px_rgba(167,243,208,0.7)]" />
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
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-white/10">
          <div className="mx-auto max-w-5xl px-4 py-4">
            <Attribution />
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
