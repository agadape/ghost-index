import { describe, expect, it } from "vitest";
import { confidence } from "./confidence";

describe("confidence", () => {
  it("is high with a full spread sample", () => {
    expect(confidence({ sampledTrades: 300, sampledWallets: 20, usedLatestTrades: false })).toEqual({ level: "high", reasons: [] });
  });

  it("is low when few trades or wallets were read", () => {
    expect(confidence({ sampledTrades: 94, sampledWallets: 40, usedLatestTrades: false }).level).toBe("low");
    expect(confidence({ sampledTrades: 600, sampledWallets: 8, usedLatestTrades: false })).toEqual({ level: "low", reasons: ["only 8 wallets"] });
  });

  it("is medium when the windows were thin or the sample is middling", () => {
    expect(confidence({ sampledTrades: 300, sampledWallets: 25, usedLatestTrades: true })).toEqual({
      level: "medium",
      reasons: ["leans on the latest trades, not the whole day"],
    });
    expect(confidence({ sampledTrades: 300, sampledWallets: 11, usedLatestTrades: false }).reasons).toEqual(["11 wallets"]);
  });
});
