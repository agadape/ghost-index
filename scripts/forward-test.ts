// Grades the pre-registered forward test (forward-test/PREREGISTRATION.md) at t0 + 48 h and t0 + 72 h.
// Run: npx tsx scripts/forward-test.ts   (needs COINGECKO_API_KEY; about 85 calls per checkpoint)
// Grades every checkpoint that is due and not yet graded; does nothing before the first one.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { CoinGeckoClient } from "../lib/coingecko";
import { FT, type FtGrade, type FtGroup, type FtPool } from "../lib/forwardtest";
import type { Snapshot } from "../lib/ghost/snapshot";

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});

async function main() {
  const snap = JSON.parse(readFileSync(`daily/${FT.snapshotFile}`, "utf8")) as Snapshot;
  const t0 = Date.parse(snap.generatedAt);
  const due = FT.checkpoints.filter((h) => Date.now() >= t0 + h * 3600_000 && !existsSync(FT.gradePath(h)));
  if (!due.length) {
    console.log("forward test: nothing due");
    return;
  }
  const cg = new CoinGeckoClient(process.env.COINGECKO_API_KEY ?? "");

  // Price at t0: close of the hourly candle that ends at or before t0.
  const t0Hour = Math.floor(t0 / 3600_000) * 3600; // seconds; the candle starting here is still open at t0
  const price0 = new Map<string, number | null>();
  for (const p of snap.pools) {
    const j = await cg.get<{ data?: { attributes?: { ohlcv_list?: number[][] } } }>(
      `/onchain/networks/solana/pools/${p.address}/ohlcv/hour`,
      { aggregate: 1, before_timestamp: t0Hour, limit: 3, currency: "usd", token: "base" },
    );
    // A failed call must not count as a missing pool: stop, and the next hourly run grades again.
    if (!j) throw new Error(`no OHLCV answer for ${p.address}; not grading this hour`);
    const candle = (j?.data?.attributes?.ohlcv_list ?? []).find((r) => r[0] + 3600 <= t0Hour);
    price0.set(p.address, candle && candle[4] > 0 ? candle[4] : null);
  }

  // State now: 24 h volume and base price, 30 pools per call.
  type Multi = { data?: { attributes: { address: string; volume_usd?: { h24?: string }; base_token_price_usd?: string } }[] };
  const now = new Map<string, { vol: number; price: number | null }>();
  const addrs = snap.pools.map((p) => p.address);
  for (let i = 0; i < addrs.length; i += 30) {
    const j = await cg.get<Multi>(`/onchain/networks/solana/pools/multi/${addrs.slice(i, i + 30).join(",")}`);
    if (!j) throw new Error("no pools/multi answer; not grading this hour");
    for (const d of j?.data ?? []) {
      const price = Number(d.attributes.base_token_price_usd);
      now.set(d.attributes.address, { vol: Number(d.attributes.volume_usd?.h24 ?? 0), price: price > 0 ? price : null });
    }
  }

  for (const h of due) {
    const day = new Date(t0 + h * 3600_000).toISOString().slice(0, 10);
    const listedFile = existsSync(`daily/${day}.json`) ? `daily/${day}.json` : "daily/latest.json";
    const listedSnap = JSON.parse(readFileSync(listedFile, "utf8")) as Snapshot;
    const listed = new Set(listedSnap.pools.map((p) => p.address));

    const pools: FtPool[] = snap.pools.map((p) => {
      const n = now.get(p.address);
      const p0 = price0.get(p.address) ?? null;
      const p1 = n?.price ?? null;
      return {
        address: p.address,
        name: p.name,
        label: p.label,
        volume0: p.volume24hUsd,
        volume1: n ? n.vol : null,
        V: n ? n.vol / p.volume24hUsd : 0,
        price0: p0,
        price1: p1,
        P: p0 && p1 ? p1 / p0 : null,
        listed: listed.has(p.address),
        missing: !n,
      };
    });
    const tested = group(pools.filter((p) => p.label === "circular"));
    const context = group(pools.filter((p) => p.label !== "circular"));
    const grade: FtGrade = {
      checkpointHours: h,
      final: h === Math.max(...FT.checkpoints),
      t0: snap.generatedAt,
      checkpointAt: new Date(t0 + h * 3600_000).toISOString(),
      gradedAt: new Date().toISOString(),
      listedFile,
      listedFileGeneratedAt: listedSnap.generatedAt,
      apiCalls: cg.calls,
      tested,
      context,
      hypotheses: [
        { id: "H1", text: "The volume does not last: median V < 0.10", value: tested.medianV, held: tested.medianV !== null && tested.medianV < 0.1 },
        { id: "H2", text: "The pools do not stay in the index: at most 7 of 75 listed", value: tested.listed, held: tested.listed <= 7 },
        { id: "H3", text: "The price does not hold: median P < 0.50", value: tested.medianP, held: tested.medianP !== null && tested.medianP < 0.5 },
      ],
      pools,
    };
    writeFileSync(FT.gradePath(h), JSON.stringify(grade, null, 2) + "\n");
    console.log(
      `forward test ${h}h: median V ${fmt(tested.medianV)}, listed ${tested.listed}/${tested.n}, median P ${fmt(tested.medianP)} (${tested.withPrice} priced, ${tested.missing} missing) -> ${grade.hypotheses.map((x) => `${x.id} ${x.held ? "held" : "did not hold"}`).join(", ")}`,
    );
  }
}

function group(ps: FtPool[]): FtGroup {
  const priced = ps.filter((p) => p.P !== null).map((p) => p.P as number);
  return {
    n: ps.length,
    medianV: median(ps.map((p) => p.V)),
    medianP: median(priced),
    withPrice: priced.length,
    listed: ps.filter((p) => p.listed).length,
    missing: ps.filter((p) => p.missing).length,
    volume0: ps.reduce((s, p) => s + p.volume0, 0),
    volume1: ps.reduce((s, p) => s + (p.volume1 ?? 0), 0),
  };
}

function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

const fmt = (x: number | null) => (x === null ? "n/a" : x.toFixed(3));
