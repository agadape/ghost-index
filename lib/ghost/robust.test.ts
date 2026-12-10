import { describe, expect, it } from "vitest";
import { robustness } from "./robust";

describe("robustness", () => {
  const pools = [
    { label: "circular", volume24hUsd: 800, circularShare: 1 },
    { label: "organic", volume24hUsd: 100, circularShare: 0 },
    { label: "organic", volume24hUsd: 100, circularShare: 0.2 },
    { label: "insufficient_data", volume24hUsd: 5000, circularShare: 0 },
  ];

  it("drops the largest scored pool and weights pools equally", () => {
    const r = robustness(pools)!;
    expect(r.scored).toBe(3);
    expect(r.circularPools).toBe(1);
    expect(r.largestShareOfVolume).toBeCloseTo(0.8);
    expect(r.withoutLargest).toBeCloseTo(20 / 200);
    expect(r.equalWeight).toBeCloseTo(1.2 / 3);
  });

  it("counts pools left out for too few trades without letting them move the index", () => {
    const r = robustness(pools)!;
    expect(r.leftOut).toBe(1);
    expect(r.leftOutVolumeUsd).toBe(5000);
  });
});
