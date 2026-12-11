import type { PoolMeta, Trade } from "./ghost/types";

const BASE = "https://pro-api.coingecko.com/api/v3";

export class CoinGeckoClient {
  calls = 0;
  constructor(private readonly key: string, private readonly delayMs = 150) {
    if (!key) throw new Error("COINGECKO_API_KEY is not set");
  }

  // The key travels only in the request header, never in the URL, so it cannot leak through logs.
  async get<T>(path: string, query: Record<string, string | number | undefined> = {}): Promise<T | null> {
    const qs = new URLSearchParams(
      Object.entries(query).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => [k, String(v)]),
    ).toString();
    for (let attempt = 0; attempt < 5; attempt++) {
      this.calls++;
      let res: Response;
      try {
        res = await fetch(`${BASE}${path}${qs ? `?${qs}` : ""}`, {
          headers: { accept: "application/json", "x-cg-pro-api-key": this.key },
        });
      } catch {
        // A dropped connection is retried like a rate limit instead of ending the whole run.
        await sleep(3000);
        continue;
      }
      if (res.status === 429) {
        await sleep(5000);
        continue;
      }
      if (!res.ok) {
        console.warn(`CoinGecko ${res.status} on ${path}`);
        return null;
      }
      await sleep(this.delayMs);
      return (await res.json()) as T;
    }
    return null;
  }

  async topSolanaPools(pages: number, filters: Record<string, string | number> = {}): Promise<PoolMeta[]> {
    const pools: PoolMeta[] = [];
    for (let page = 1; page <= pages; page++) {
      const j = await this.get<MegafilterResponse>("/onchain/pools/megafilter", {
        networks: "solana",
        include: "base_token",
        sort: "h24_volume_usd_desc",
        page,
        ...filters,
      });
      if (!j?.data?.length) break;
      for (const p of j.data) pools.push(toPoolMeta(p, j.included));
    }
    return pools;
  }

  // Accepts a pool address or a token mint; for a mint, picks the token's highest-volume pool.
  async resolvePool(address: string): Promise<PoolMeta | null> {
    const asPool = await this.get<PoolResponse>(`/onchain/networks/solana/pools/${address}`, { include: "base_token" });
    if (asPool?.data) return toPoolMeta(asPool.data, asPool.included);
    const asToken = await this.get<MegafilterResponse>(`/onchain/networks/solana/tokens/${address}/pools`, {
      include: "base_token",
      sort: "h24_volume_usd_liquidity_desc",
    });
    // Prefer a pool where the token is the one being traded, not the one it is priced in.
    const pools = asToken?.data ?? [];
    const top = pools.find((p) => p.relationships?.base_token?.data?.id === `solana_${address}`) ?? pools[0];
    return top ? toPoolMeta(top, asToken!.included) : null;
  }

  async poolTrades(pool: string, fromMs: number, toMs: number, perPage = 300): Promise<Trade[]> {
    const j = await this.get<TradesResponse>(`/onchain/networks/solana/pools/${pool}/trades/range`, {
      from: isoMinute(fromMs),
      to: isoMinute(toMs),
      per_page: perPage,
    });
    return (j?.data ?? []).map((t) => ({
      wallet: t.attributes.tx_from_address,
      kind: t.attributes.kind === "buy" ? "buy" : "sell",
      usd: Number(t.attributes.volume_in_usd ?? 0),
      timestamp: t.attributes.block_timestamp,
    }));
  }

  // One page of a time-range query. cursor pagination and include_anomalous are Analyst-plan features.
  async poolTradesPage(
    pool: string,
    fromMs: number,
    toMs: number,
    opts: { cursor?: string; includeAnomalous?: boolean } = {},
  ): Promise<{ trades: Trade[]; next: string | null }> {
    const j = await this.get<TradesResponse>(`/onchain/networks/solana/pools/${pool}/trades/range`, {
      from: isoMinute(fromMs),
      to: isoMinute(toMs),
      per_page: 300,
      cursor: opts.cursor,
      include_anomalous: opts.includeAnomalous ? "true" : undefined,
    });
    const trades = (j?.data ?? []).map((t) => ({
      wallet: t.attributes.tx_from_address,
      kind: (t.attributes.kind === "buy" ? "buy" : "sell") as Trade["kind"],
      usd: Number(t.attributes.volume_in_usd ?? 0),
      timestamp: t.attributes.block_timestamp,
    }));
    return { trades, next: j?.meta?.next_cursor ?? null };
  }

  // The latest trades of the last 24h (up to 300), used when the hourly windows are too thin.
  async recentPoolTrades(pool: string): Promise<Trade[]> {
    const j = await this.get<TradesResponse>(`/onchain/networks/solana/pools/${pool}/trades`);
    return (j?.data ?? []).map((t) => ({
      wallet: t.attributes.tx_from_address,
      kind: t.attributes.kind === "buy" ? "buy" : "sell",
      usd: Number(t.attributes.volume_in_usd ?? 0),
      timestamp: t.attributes.block_timestamp,
    }));
  }

  // What a Solana wallet holds right now, most valuable first (Analyst plan).
  async walletBalances(wallet: string): Promise<{ totalValueUsd: number; balances: Balance[] } | null> {
    const j = await this.get<BalancesResponse>(`/onchain/wallets/${wallet}/balances`, { networks: "solana", per_page: 100 });
    const a = j?.data?.attributes;
    if (!a) return null;
    return {
      totalValueUsd: Number(a.total_value_usd ?? 0),
      balances: (a.balances ?? []).map((b) => ({
        mint: b.address,
        symbol: b.symbol ?? null,
        name: b.name ?? null,
        native: b.token_type === "native",
        balance: b.balance !== null && b.balance !== undefined ? Number(b.balance) : Number(b.balance_raw ?? 0) / 10 ** (b.decimals ?? 0),
        valueUsd: Number(b.value_usd ?? 0),
      })),
    };
  }

  async walletLongTailTokens(wallet: string, exclude: Set<string>): Promise<string[]> {
    const j = await this.get<PnlResponse>(`/onchain/wallets/${wallet}/pnl`, {
      networks: "solana",
      sort: "total_buy_usd_desc",
      per_page: 300,
    });
    return (j?.data?.attributes?.token_stats ?? []).filter((t) => !exclude.has(t.symbol)).map((t) => t.address);
  }
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type PoolData = MegafilterResponse["data"][number];

function toPoolMeta(p: PoolData, included?: MegafilterResponse["included"]): PoolMeta {
  const baseId = p.relationships?.base_token?.data?.id;
  const symbol = baseId ? included?.find((t) => t.id === baseId)?.attributes?.symbol : undefined;
  return {
    address: p.attributes.address,
    name: p.attributes.name,
    baseTokenAddress: baseId?.replace(/^solana_/, ""),
    baseSymbol: symbol || p.attributes.name.split(" / ")[0],
    dex: p.relationships?.dex?.data?.id,
    volume24hUsd: Number(p.attributes.volume_usd?.h24 ?? 0),
    reserveUsd: Number(p.attributes.reserve_in_usd ?? 0),
    createdAt: p.attributes.pool_created_at,
  };
}

interface PoolResponse {
  data?: PoolData;
  included?: MegafilterResponse["included"];
}
const isoMinute = (ms: number) => new Date(ms).toISOString().slice(0, 16);

interface MegafilterResponse {
  data: {
    attributes: {
      address: string;
      name: string;
      pool_created_at?: string;
      reserve_in_usd?: string;
      volume_usd?: { h24?: string };
    };
    relationships?: { base_token?: { data?: { id: string } }; dex?: { data?: { id: string } } };
  }[];
  included?: { id: string; attributes?: { symbol?: string } }[];
}

interface TradesResponse {
  data: {
    attributes: { tx_from_address: string; kind: string; volume_in_usd: string; block_timestamp: string };
  }[];
  meta?: { next_cursor?: string | null };
}

export interface Balance {
  mint: string;
  symbol: string | null;
  name: string | null;
  native: boolean;
  balance: number;
  valueUsd: number;
}

interface BalancesResponse {
  data?: {
    attributes?: {
      total_value_usd?: string;
      balances?: {
        address: string;
        symbol?: string | null;
        name?: string | null;
        token_type?: string;
        decimals?: number;
        balance?: string | null;
        balance_raw?: string;
        value_usd?: string | null;
      }[];
    };
  };
}

interface PnlResponse {
  data?: { attributes?: { token_stats?: { address: string; symbol: string }[] } };
}
