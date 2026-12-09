import { describe, expect, it } from "vitest";
import { recapFor } from "./recap";
import type { PoolRow, Snapshot } from "./snapshot";

const pool = (address: string, volume: number, extra: Partial<PoolRow> = {}): PoolRow => ({
  address,
  name: `${address} / SOL`,
  volume24hUsd: volume,
  reserveUsd: 0,
  createdAt: "2026-12-01T00:00:00Z",
  label: "circular",
  circularShare: 0.95,
  top5Share: 0.5,
  dustBuyShare: 0,
  activeWindows: 6,
  totalWindows: 6,
  sampledTrades: 500,
  sampledWallets: 20,
  usedLatestTrades: false,
  lookalikeOf: null,
  topWallets: [],
  jupiterOrganicScore: null,
  jupiterOrganicLabel: null,
  ...extra,
});

const snap = (day: string, ghostIndex: number, pools: PoolRow[], fleetWallets: string[][] = []): Snapshot => ({
  methodVersion: "2",
  generatedAt: `${day}T12:00:00Z`,
  index: { day, poolsScored: pools.length, volumeUsd: 1000, ghostIndex, circularPools: pools.length, circularVolumeUsd: 900, dustPools: 0, botDominatedPools: 0, organicPools: 0 },
  pools,
  fleets: fleetWallets.map((wallets) => ({ wallets, sharedTokenCount: 5, pools: [] })),
  apiCalls: 0,
});

describe("recapFor", () => {
  const d1 = snap("2026-12-01", 0.9, [pool("A", 100), pool("B", 200), pool("L", 900, { lookalikeOf: "USDT" })], [["w1", "w2"]]);
  const d2 = snap("2026-12-02", 0.95, [pool("A", 150), pool("C", 50), pool("L", 950, { lookalikeOf: "USDT", sampledTrades: 12 })], [["w2", "w3"]]);
  const history = [d1, d2];

  it("has no comparison on the first day", () => {
    const r = recapFor(history, 0);
    expect(r.prevDay).toBeNull();
    expect(r.deltaPoints).toBeNull();
    expect(r.carried).toBeNull();
    expect(r.nextDay).toBe("2026-12-02");
  });

  it("counts the pools that survived the night and the volume that left", () => {
    const r = recapFor(history, 1);
    expect(r.carried).toEqual({ previous: 3, stillListed: 2, goneVolumeUsd: 200 });
    expect(r.deltaPoints).toBeCloseTo(5);
  });

  it("counts fleet wallets seen on earlier days", () => {
    expect(recapFor(history, 1).fleets).toEqual({ count: 1, wallets: 2, seenBefore: 1 });
  });

  it("tracks how many days in a row a look-alike pool has been listed", () => {
    const [l] = recapFor(history, 1).lookalikes;
    expect(l).toMatchObject({ address: "L", lookalikeOf: "USDT", daysRunning: 2, trades: 12 });
  });

  it("measures pool age from the snapshot time", () => {
    expect(recapFor(history, 1).medianAgeHours).toBe(36);
  });
});
