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
        <header className="border-b border-white/10">
          <nav className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3 text-sm">
            <Link href="/" className="font-semibold tracking-tight text-zinc-100">
              Ghost Index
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
