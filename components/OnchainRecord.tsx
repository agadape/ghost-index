"use client";

import { useEffect, useState } from "react";
import { deserializeAttestationData, fetchAttestation, fetchSchema } from "@solana/attestation";
import { address, createSolanaRpc } from "@solana/kit";
import { explorerAccount, explorerTx, RPC_URLS, type AttestationRecord, type GhostIndexAttestationData } from "@/lib/onchain";

type State =
  | { kind: "none" }
  | { kind: "loading" }
  | { kind: "ok"; data: GhostIndexAttestationData; matches: boolean }
  | { kind: "error"; message: string };

// Reads the day's attestation straight from Solana in the browser and compares it with the numbers on this page.
export function OnchainRecord({ record, ghostIndexBps }: { record?: AttestationRecord; ghostIndexBps: number }) {
  const [state, setState] = useState<State>(record ? { kind: "loading" } : { kind: "none" });

  useEffect(() => {
    if (!record) return;
    let cancelled = false;
    (async () => {
      try {
        const rpc = createSolanaRpc(RPC_URLS[record.network]);
        const att = await fetchAttestation(rpc, address(record.attestation));
        const schema = await fetchSchema(rpc, att.data.schema);
        const data = deserializeAttestationData<GhostIndexAttestationData>(schema.data, att.data.data);
        const matches = data.ghost_index_bps === ghostIndexBps && data.snapshot_sha256 === record.snapshotSha256;
        if (!cancelled) setState({ kind: "ok", data, matches });
      } catch (e) {
        if (!cancelled) setState({ kind: "error", message: e instanceof Error ? e.message : "could not read the account" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [record, ghostIndexBps]);

  if (state.kind === "none") return <p className="text-xs text-zinc-500">This snapshot is not recorded on Solana yet.</p>;
  if (!record) return null;
  const net = record.network === "mainnet" ? "Solana mainnet" : "Solana devnet";
  return (
    <div className="rounded-lg bg-white/5 p-3 text-sm ring-1 ring-white/10">
      {state.kind === "loading" && <p className="text-zinc-400">Reading this day&apos;s record from {net}…</p>}
      {state.kind === "error" && <p className="text-amber-300">Could not read the record from {net}: {state.message}</p>}
      {state.kind === "ok" && (
        <p className={state.matches ? "text-emerald-300" : "text-rose-300"}>
          {state.matches ? "✓" : "✗"} Read just now from {net}: {(state.data.ghost_index_bps / 100).toFixed(2)}% on {state.data.day}, method{" "}
          {state.data.method}, snapshot hash {state.data.snapshot_sha256.slice(0, 12)}…{" "}
          {state.matches ? "matches this page." : "does not match this page."}
        </p>
      )}
      <p className="mt-1 text-xs text-zinc-500">
        <a className="underline hover:text-zinc-300" href={explorerAccount(record.attestation, record.network)} target="_blank" rel="noreferrer">
          Attestation account
        </a>{" "}
        ·{" "}
        <a className="underline hover:text-zinc-300" href={explorerTx(record.signature, record.network)} target="_blank" rel="noreferrer">
          Transaction
        </a>{" "}
        · Solana Attestation Service · snapshot file{" "}
        <a className="underline hover:text-zinc-300" href={`https://github.com/agadape/ghost-index/blob/main/daily/${record.snapshotFile}`} target="_blank" rel="noreferrer">
          daily/{record.snapshotFile}
        </a>
      </p>
    </div>
  );
}
