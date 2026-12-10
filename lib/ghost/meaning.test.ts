import { describe, expect, it } from "vitest";
import { forYou, realVolume } from "./meaning";

describe("forYou", () => {
  it("tells a reader of a circular pool to ignore the volume and gives the real figure", () => {
    const t = forYou({ label: "circular", volume24hUsd: 47_600_000, circularShare: 0.99, reserveUsd: 120_000 }).join(" ");
    expect(t).toContain("Do not read $47.6M as interest");
    expect(t).toContain("$476.0k");
    expect(t).toContain("$120.0k of liquidity");
  });

  it("puts the look-alike warning first", () => {
    const t = forYou({ label: "insufficient_data", volume24hUsd: 6e8, circularShare: 0, reserveUsd: 0, lookalikeOf: "USDT", sampledTrades: 12 });
    expect(t[0]).toMatch(/^This is not USDT/);
    expect(t[1]).toContain("only 12 trades");
  });

  it("never advises buying", () => {
    for (const label of ["circular", "bot_dominated", "dust", "organic", "insufficient_data"]) {
      const t = forYou({ label, volume24hUsd: 1e6, circularShare: 0.5, reserveUsd: 1e5 }).join(" ");
      expect(t).not.toMatch(/\b(you should buy|safe to buy|sell now)/i);
    }
    expect(realVolume({ volume24hUsd: 100, circularShare: 1.2 })).toBe(0);
  });
});
