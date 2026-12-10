"use client";

import { useEffect, useState } from "react";
import { HashCheck } from "@/components/HashCheck";
import type { FtRecord } from "@/lib/forwardtest";
import { BROWSER_RPC_URLS, explorerTx } from "@/lib/onchain";

type State = { kind: "loading" } | { kind: "ok"; sha: string; blockTime: number | null } | { kind: "error"; message: string };

// Reads the pre-registration memo straight from Solana in the browser, then lets the visitor hash the rules file
// from GitHub against the fingerprint in that memo.
export function PreregRecord({ record }: { record: FtRecord }) {
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let lastError = "could not read the transaction";
      for (const url of BROWSER_RPC_URLS[record.network]) {
        try {
          const res = await fetch(url, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              jsonrpc: "2.0",
              id: 1,
              method: "getTransaction",
              params: [record.signature, { encoding: "json", commitment: "confirmed", maxSupportedTransactionVersion: 0 }],
            }),
          });
          const j = (await res.json()) as { result?: { blockTime: number | null; meta?: { logMessages?: string[] } } };
          const logs = j.result?.meta?.logMessages ?? [];
          const sha = logs.join("\n").match(/sha256 ([0-9a-f]{64})/)?.[1];
          if (!sha) throw new Error("no fingerprint in the memo");
          if (!cancelled) setState({ kind: "ok", sha, blockTime: j.result?.blockTime ?? null });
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
  }, [record]);

  const link = "underline decoration-white/20 underline-offset-4 hover:text-cream";
  return (
    <div className="space-y-4 text-sm text-mist">
      <p>
        {state.kind === "loading" && "Reading the memo from Solana…"}
        {state.kind === "error" && `Could not read the memo from Solana just now (${state.message}).`}
        {state.kind === "ok" && (
          <>
            Read from Solana just now: a memo signed by the Ghost Index attester
            {state.blockTime ? ` on ${new Date(state.blockTime * 1000).toUTCString().replace(" GMT", " UTC")}` : ""}, holding the rules&apos; fingerprint.
          </>
        )}{" "}
        <a className={link} href={explorerTx(record.signature, record.network)} target="_blank" rel="noreferrer">
          Transaction
        </a>
      </p>
      {state.kind === "ok" && <HashCheck dir="forward-test" file="PREREGISTRATION.md" onchainSha={state.sha} />}
    </div>
  );
}
