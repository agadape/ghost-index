export type TradeKind = "buy" | "sell";

export interface Trade {
  wallet: string;
  kind: TradeKind;
  usd: number;
  timestamp: string;
}

export type PoolLabel = "circular" | "dust" | "bot_dominated" | "organic" | "insufficient_data";

export interface WalletFlow {
  wallet: string;
  buyUsd: number;
  sellUsd: number;
  trades: number;
}

export interface PoolScore {
  trades: number;
  volumeUsd: number;
  wallets: number;
  circularShare: number;
  top5Share: number;
  dustBuyShare: number;
  activeWindows: number;
  totalWindows: number;
  label: PoolLabel;
  topWallets: WalletFlow[];
}

export interface PoolMeta {
  address: string;
  name: string;
  baseTokenAddress?: string;
  baseSymbol?: string;
  dex?: string;
  volume24hUsd: number;
  reserveUsd: number;
  createdAt?: string;
}

export interface ScoredPool extends PoolMeta {
  score: PoolScore;
}

export interface DailyIndex {
  day: string;
  poolsScored: number;
  volumeUsd: number;
  ghostIndex: number;
  circularPools: number;
  circularVolumeUsd: number;
  dustPools: number;
  botDominatedPools: number;
  organicPools: number;
}
