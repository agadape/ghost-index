import { describe, expect, it } from "vitest";
import { dailyIndex } from "./daily";
import { findFleets } from "./fleet";
import { lookalikeOf } from "./lookalike";
import { isFlat, labelFor, scorePool, THRESHOLDS } from "./score";
import type { ScoredPool, Trade } from "./types";

const t = (wallet: string, kind: "buy" | "sell", usd: number): Trade => ({
  wallet,
  kind,
  usd,
  timestamp: "2026-12-02T10:00:00Z",
});

// 20 wallets each buying and selling the same amount: every dollar comes back to where it started.
const roundTrips = (n: number, usd: number): Trade[] =>
  Array.from({ length: n }, (_, i) => [t(`bot${i}`, "buy", usd), t(`bot${i}`, "sell", usd)]).flat();

// Many distinct buyers who never sell in the window.
const buyers = (n: number, usd: number): Trade[] => Array.from({ length: n }, (_, i) => t(`user${i}`, "buy", usd));

describe("isFlat", () => {
  it("needs both sides and a small difference", () => {
    expect(isFlat({ wallet: "a", buyUsd: 100, sellUsd: 95, trades: 2 })).toBe(true);
    expect(isFlat({ wallet: "a", buyUsd: 100, sellUsd: 0, trades: 1 })).toBe(false);
    expect(isFlat({ wallet: "a", buyUsd: 100, sellUsd: 40, trades: 2 })).toBe(false);
  });
});

describe("scorePool", () => {
  it("labels pure round trips as circular", () => {
    const s = scorePool([roundTrips(30, 500), [], [], []]);
    expect(s.circularShare).toBeCloseTo(1);
    expect(s.label).toBe("circular");
    expect(s.activeWindows).toBe(1);
  });

  it("labels mostly real buyers as organic", () => {
    const s = scorePool([buyers(60, 50), roundTrips(5, 50)]);
    expect(s.circularShare).toBeLessThan(THRESHOLDS.botDominated);
    expect(s.label).toBe("organic");
  });

  it("labels a mix as bot-dominated", () => {
    const s = scorePool([roundTrips(30, 100), buyers(30, 50)]);
    expect(s.circularShare).toBeGreaterThanOrEqual(THRESHOLDS.botDominated);
    expect(s.circularShare).toBeLessThan(THRESHOLDS.circular);
    expect(s.label).toBe("bot_dominated");
  });

  it("refuses to label a thin sample", () => {
    expect(labelFor(1, 10)).toBe("insufficient_data");
  });

  it("counts dust buys", () => {
    const s = scorePool([[...roundTrips(30, 200), ...buyers(30, 0.02)]]);
    expect(s.dustBuyShare).toBeCloseTo(0.5);
  });

  it("labels pools flooded with sub-$1 buys as dust", () => {
    const s = scorePool([[...buyers(80, 0.03), ...buyers(10, 60).map((x) => ({ ...x, wallet: `real${x.wallet}` }))]]);
    expect(s.circularShare).toBe(0);
    expect(s.label).toBe("dust");
  });
});

describe("lookalikeOf", () => {
  it("catches USDT spelled with Armenian, Cyrillic and Cherokee letters", () => {
    expect(lookalikeOf("ՍЅᎠТ")).toBe("USDT");
  });
  it("ignores plain Latin symbols", () => {
    expect(lookalikeOf("USDT")).toBeNull();
    expect(lookalikeOf("BUFFETT")).toBeNull();
  });
});

describe("dailyIndex", () => {
  it("weights each pool's circular share by its 24h volume", () => {
    const pool = (circularShare: number, volume24hUsd: number, label: ScoredPool["score"]["label"]): ScoredPool => ({
      address: String(Math.random()),
      name: "X / SOL",
      volume24hUsd,
      reserveUsd: 0,
      score: { trades: 100, volumeUsd: 1, wallets: 10, circularShare, top5Share: 0, dustBuyShare: 0, activeWindows: 1, totalWindows: 4, label, topWallets: [] },
    });
    const d = dailyIndex("2026-12-02", [pool(1, 900, "circular"), pool(0, 100, "organic")]);
    expect(d.ghostIndex).toBeCloseTo(0.9);
    expect(d.circularPools).toBe(1);
    expect(d.circularVolumeUsd).toBe(900);
  });
});

describe("findFleets", () => {
  it("groups wallets that share enough tokens", () => {
    const shared = ["t1", "t2", "t3", "t4", "t5", "t6"];
    const fleets = findFleets(
      [
        { wallet: "w1", tokens: shared },
        { wallet: "w2", tokens: shared },
        { wallet: "w3", tokens: [...shared.slice(0, 5), "x"] },
        { wallet: "loner", tokens: ["a", "b", "c"] },
      ],
      5,
    );
    expect(fleets).toHaveLength(1);
    expect(fleets[0].wallets.sort()).toEqual(["w1", "w2", "w3"]);
    expect(fleets[0].sharedTokens.length).toBeGreaterThanOrEqual(5);
  });
});
