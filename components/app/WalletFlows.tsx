"use client";

import { motion } from "motion/react";
import { EASE } from "@/components/app/motion";
import { short, usd } from "@/lib/format";

export interface Flow {
  wallet: string;
  buyUsd: number;
  sellUsd: number;
  trades: number;
}

// Each wallet as a butterfly: what it bought grows left in amber, what it sold back grows right in lilac.
// Two wings of the same length mean the wallet ended where it started.
export function WalletFlows({ flows }: { flows: Flow[] }) {
  const max = Math.max(1, ...flows.map((f) => Math.max(f.buyUsd, f.sellUsd)));
  return (
    <motion.ul
      className="space-y-1"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
      transition={{ staggerChildren: 0.08 }}
    >
      <li className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 pb-3 text-[13px] text-mist/70">
        <span className="text-right">Bought</span>
        <span className="w-28 text-center sm:w-36">Wallet</span>
        <span>Sold back</span>
      </li>
      {flows.map((f) => {
        const net = f.sellUsd - f.buyUsd;
        return (
          <motion.li
            key={f.wallet}
            className="group grid grid-cols-[1fr_auto_1fr] items-center gap-4 border-t border-white/[0.05] py-3.5"
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
          >
            <div className="flex items-center justify-end gap-3">
              <span className="hidden font-mono text-sm text-real sm:inline">{usd(f.buyUsd)}</span>
              <div className="flex h-2.5 w-full max-w-[22rem] justify-end">
                <motion.span
                  className="h-full rounded-l-full bg-real shadow-[0_0_12px_rgba(255,181,71,0.45)]"
                  variants={{ hidden: { width: 0 }, show: { width: `${(f.buyUsd / max) * 100}%`, transition: { duration: 1.1, ease: EASE } } }}
                />
              </div>
            </div>
            <a
              href={`https://solscan.io/account/${f.wallet}`}
              target="_blank"
              rel="noreferrer"
              className="w-28 text-center font-mono text-sm text-cream transition hover:text-ghost sm:w-36"
              title={`${f.trades} trades · net ${net >= 0 ? "+" : ""}${usd(net)}`}
            >
              {short(f.wallet)}
              <span className="block text-[11px] text-mist/60">
                {f.trades} trades · {net >= 0 ? "+" : ""}
                {usd(net)}
              </span>
            </a>
            <div className="flex items-center gap-3">
              <div className="flex h-2.5 w-full max-w-[22rem]">
                <motion.span
                  className="h-full rounded-r-full bg-ghost/80 shadow-[0_0_12px_rgba(201,191,255,0.4)]"
                  variants={{ hidden: { width: 0 }, show: { width: `${(f.sellUsd / max) * 100}%`, transition: { duration: 1.1, delay: 0.25, ease: EASE } } }}
                />
              </div>
              <span className="hidden font-mono text-sm text-ghost sm:inline">{usd(f.sellUsd)}</span>
            </div>
          </motion.li>
        );
      })}
    </motion.ul>
  );
}
