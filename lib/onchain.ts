import { SchemaDataType } from "@solana/attestation";

// One credential and one schema; one attestation per daily snapshot.
export const CREDENTIAL_NAME = "GhostIndex";
export const SCHEMA_NAME = "GhostIndexDaily";
export const SCHEMA_VERSION = 1;
export const SCHEMA_DESCRIPTION = "Daily Ghost Index: share of top Solana long-tail volume from wallets that round-trip to flat";
export const SCHEMA_FIELDS = ["day", "ghost_index_bps", "pools", "volume_usd", "circular_pools", "method", "snapshot_sha256"];
export const SCHEMA_LAYOUT = [
  SchemaDataType.String,
  SchemaDataType.U16,
  SchemaDataType.U16,
  SchemaDataType.U64,
  SchemaDataType.U16,
  SchemaDataType.String,
  SchemaDataType.String,
];

export interface AttestationRecord {
  day: string;
  network: "devnet" | "mainnet";
  attestation: string;
  credential: string;
  schema: string;
  signature: string;
  snapshotFile: string;
  snapshotSha256: string;
  ghostIndexBps: number;
  recordedAt: string;
}

export interface GhostIndexAttestationData {
  day: string;
  ghost_index_bps: number;
  pools: number;
  volume_usd: bigint;
  circular_pools: number;
  method: string;
  snapshot_sha256: string;
}

export const RPC_URLS = {
  devnet: "https://api.devnet.solana.com",
  mainnet: "https://api.mainnet-beta.solana.com",
} as const;

// For reads from a visitor's browser: the official mainnet endpoint refuses browser requests (403),
// so the page tries a public RPC that allows them first, then the official one.
export const BROWSER_RPC_URLS: Record<"devnet" | "mainnet", string[]> = {
  devnet: ["https://api.devnet.solana.com"],
  mainnet: ["https://solana-rpc.publicnode.com", "https://api.mainnet-beta.solana.com"],
};

export const explorerTx = (sig: string, network: "devnet" | "mainnet") =>
  `https://explorer.solana.com/tx/${sig}${network === "devnet" ? "?cluster=devnet" : ""}`;
export const explorerAccount = (addr: string, network: "devnet" | "mainnet") =>
  `https://explorer.solana.com/address/${addr}${network === "devnet" ? "?cluster=devnet" : ""}`;
