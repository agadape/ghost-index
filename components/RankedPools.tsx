"use client";

import { useState } from "react";
import { PoolTable } from "@/components/PoolTable";
import { realVolume } from "@/lib/ghost/meaning";
import type { PoolRow } from "@/lib/ghost/snapshot";

// The same pools in two orders: the one every volume ranking uses, and the one left after the round trips are taken out.
export function RankedPools({ pools, at }: { pools: PoolRow[]; at: number }) {
  const [by, setBy] = useState<"claims" | "real">("claims");
  const sorted = [...pools].sort((a, b) => (by === "real" ? realVolume(b) - realVolume(a) : b.volume24hUsd - a.volume24hUsd));
  const tab = (k: typeof by, text: string) => (
    <button
      type="button"
      onClick={() => setBy(k)}
      aria-pressed={by === k}
      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
        by === k ? (k === "real" ? "bg-real text-ink" : "bg-white/[0.12] text-cream") : "text-mist hover:text-cream"
      }`}
    >
      {text}
    </button>
  );
  return (
    <div>
      <div className="mb-6 inline-flex gap-1 rounded-full bg-white/[0.04] p-1 ring-1 ring-white/[0.08]" role="group" aria-label="Rank pools by">
        {tab("claims", "By reported volume")}
        {tab("real", "By real volume")}
      </div>
      <PoolTable pools={sorted} at={at} />
    </div>
  );
}
