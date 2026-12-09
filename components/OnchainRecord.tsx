"use client";

import { useEffect, useState } from "react";
import { deserializeAttestationData, fetchAttestation, fetchSchema } from "@solana/attestation";
import { address, createSolanaRpc } from "@solana/kit";
import { HashCheck } from "./HashCheck";
import { BROWSER_RPC_URLS, explorerAccount, explorerTx, type AttestationRecord, type GhostIndexAttestationData } from "@/lib/onchain";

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
      let lastError = "could not read the account";
      for (const url of BROWSER_RPC_URLS[record.network]) {
        try {
          const rpc = createSolanaRpc(url);
          const att = await fetchAttestation(rpc, address(record.attestation));
          const schema = await fetchSchema(rpc, att.data.schema);
          const data = deserializeAttestationData<GhostIndexAttestationData>(schema.data, att.data.data);
          const matches = data.ghost_index_bps === ghostIndexBps && data.snapshot_sha256 === record.snapshotSha256;
          if (!cancelled) setState({ kind: "ok", data, matches });
          return;
        } catch (e) {
          lastError = e instanceof Error ? e.message : lastError;
        }
      }
      if (!cancelled) setState({ kind: "error", message: lastError });
    })();
    return () => {
      cancelled = true;
    };
  }, [record, ghostIndexBps]);

  if (state.kind === "none") return <p className="text-sm text-mist/70">This snapshot is not recorded on Solana yet.</p>;
  if (!record) return null;
  const net = record.network === "mainnet" ? "Solana mainnet" : "Solana devnet";
  const tone = state.kind === "ok" ? (state.matches ? "bg-real" : "bg-ghost") : state.kind === "error" ? "bg-mist" : "bg-ghost";
  const link = "text-mist underline decoration-white/20 underline-offset-4 transition hover:text-cream";
  return (
    <div className="flex gap-4 border-l border-white/10 pl-5">
      <span className="relative mt-2 flex h-2 w-2 shrink-0">
        {state.kind === "loading" && <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${tone}`} />}
        <span className={`relative h-2 w-2 rounded-full ${tone} shadow-[0_0_10px_currentColor]`} />
      </span>
      <div className="space-y-1.5">
        {state.kind === "loading" && <p className="text-mist">Reading this day&apos;s record from {net}…</p>}
        {state.kind === "error" && <p className="text-mist">Could not read the record from {net}: {state.message}</p>}
        {state.kind === "ok" && (
          <p className="leading-relaxed text-cream/90">
            {state.matches ? "Read just now from " : "Read from "}
            {net}: <span className={state.matches ? "text-real" : "text-ghost"}>{(state.data.ghost_index_bps / 100).toFixed(2)}%</span> on {state.data.day}, method{" "}
            {state.data.method}, fingerprint <span className="font-mono text-sm text-mist">{state.data.snapshot_sha256.slice(0, 12)}…</span>{" "}
            {state.matches ? (
              <span className="font-serif text-[1.05em] italic text-real">matches this page.</span>
            ) : (
              <span className="font-serif text-[1.05em] italic text-ghost">does not match this page.</span>
            )}
          </p>
        )}
        {state.kind === "ok" && (
          <div className="py-2">
            <HashCheck file={record.snapshotFile} onchainSha={state.data.snapshot_sha256} />
          </div>
        )}
        <p className="text-xs text-mist/70">
          <a className={link} href={explorerAccount(record.attestation, record.network)} target="_blank" rel="noreferrer">
            Attestation account
          </a>{" "}
          ·{" "}
          <a className={link} href={explorerTx(record.signature, record.network)} target="_blank" rel="noreferrer">
            Transaction
          </a>{" "}
          · Solana Attestation Service · snapshot{" "}
          <a className={link} href={`https://github.com/agadape/ghost-index/blob/main/daily/${record.snapshotFile}`} target="_blank" rel="noreferrer">
            daily/{record.snapshotFile}
          </a>
        </p>
      </div>
    </div>
  );
}
