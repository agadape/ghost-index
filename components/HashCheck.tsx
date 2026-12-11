"use client";

import { useState } from "react";

const RAW = "https://raw.githubusercontent.com/agadape/ghost-index/main";

const sha256 = async (bytes: Uint8Array<ArrayBuffer>) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");

// A hash with every character that differs from the recorded one lit up.
function Hash({ h, against }: { h: string; against: string }) {
  return (
    <span className="break-all font-mono text-xs">
      {[...h].map((c, i) => (
        <span key={i} className={c === against[i] ? "text-cream/80" : "text-ghost"}>
          {c}
        </span>
      ))}
    </span>
  );
}

type Step =
  | { kind: "idle" }
  | { kind: "working"; note: string }
  | { kind: "done"; local: string; size: number; tampered?: { what: string; from: string; to: string; hash: string } }
  | { kind: "error"; message: string };

// Downloads a file from the GitHub repo (by default a day's snapshot), hashes it in this browser, and lines the
// result up against the fingerprint just read from Solana. Nothing here trusts this site's own server.
export function HashCheck({ file, onchainSha, dir = "daily" }: { file: string; onchainSha: string; dir?: string }) {
  const [step, setStep] = useState<Step>({ kind: "idle" });
  const [bytes, setBytes] = useState<Uint8Array<ArrayBuffer> | null>(null);

  const run = async () => {
    try {
      setStep({ kind: "working", note: `Downloading ${dir}/${file} from GitHub…` });
      const res = await fetch(`${RAW}/${dir}/${file}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
      const b = new Uint8Array(await res.arrayBuffer());
      setStep({ kind: "working", note: "Hashing it in your browser…" });
      setBytes(b);
      setStep({ kind: "done", local: await sha256(b), size: b.length });
    } catch (e) {
      setStep({ kind: "error", message: e instanceof Error ? e.message : "could not download the file" });
    }
  };

  // Change one digit of the headline number and hash again, to show that any edit breaks the match.
  const tamper = async () => {
    if (!bytes || step.kind !== "done") return;
    const text = new TextDecoder().decode(bytes);
    // In a snapshot, the first digit of the index; in any other file, its first digit.
    const m = text.match(/"ghostIndex":\s*0\.(\d)/) ?? text.match(/(\d)/);
    if (!m || m.index === undefined) return;
    const isIndex = m[0].startsWith('"');
    const at = m.index + m[0].length - 1;
    const from = m[1];
    const rest = isIndex ? (text.slice(at + 1).match(/^\d*/)?.[0] ?? "") : "";
    const asPct = (d: string) => `${(Number(`0.${d}${rest}`) * 100).toFixed(1)}%`;
    const to = from === "9" ? "8" : String(Number(from) + 1);
    const edited = new TextEncoder().encode(text.slice(0, at) + to + text.slice(at + 1));
    setStep({
      ...step,
      tampered: isIndex
        ? { what: "the index", from: asPct(from), to: asPct(to), hash: await sha256(edited) }
        : { what: "the file's first digit", from, to, hash: await sha256(edited) },
    });
  };

  const btn = "rounded-full px-4 py-1.5 text-sm font-medium text-cream ring-1 transition";
  if (step.kind === "idle")
    return (
      <button type="button" onClick={run} className={`${btn} ring-ghost/40 hover:bg-ghost/10`}>
        Check the fingerprint yourself
      </button>
    );
  if (step.kind === "working") return <p className="text-sm text-mist">{step.note}</p>;
  if (step.kind === "error")
    return (
      <p className="text-sm text-mist">
        Could not finish the check: {step.message}.{" "}
        <button type="button" onClick={run} className="text-ghost hover:underline">
          Try again
        </button>
      </p>
    );

  const match = step.local === onchainSha;
  return (
    <div className="max-w-2xl space-y-3 rounded-2xl bg-white/[0.03] p-5 ring-1 ring-white/[0.06]">
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
        <dt className="text-mist">On Solana</dt>
        <dd>
          <Hash h={onchainSha} against={onchainSha} />
        </dd>
        <dt className="text-mist">Your browser</dt>
        <dd>
          <Hash h={step.local} against={onchainSha} />
        </dd>
        {step.tampered && (
          <>
            <dt className="text-mist">One digit changed</dt>
            <dd>
              <Hash h={step.tampered.hash} against={onchainSha} />
            </dd>
          </>
        )}
      </dl>
      <p className="leading-relaxed text-cream/90">
        {match ? (
          <>
            <span className="font-serif text-[1.05em] italic text-real">Identical.</span> The {Math.round(step.size / 1024)} KB file on GitHub is exactly the one
            recorded on Solana. Change a single character and the fingerprint changes completely.
          </>
        ) : (
          <>
            <span className="font-serif text-[1.05em] italic text-ghost">Different.</span> The file on GitHub is not the one recorded on Solana.
          </>
        )}
      </p>
      {step.tampered ? (
        <p className="text-sm text-mist">
          Changing {step.tampered.what} from {step.tampered.from} to {step.tampered.to} gives a fingerprint that shares almost nothing with the recorded one.
        </p>
      ) : (
        match && (
          <button type="button" onClick={tamper} className={`${btn} text-mist ring-white/15 hover:text-cream`}>
            Change one digit and hash again
          </button>
        )
      )}
      <p className="text-xs text-mist/60">
        SHA-256 computed with your browser&apos;s own Web Crypto. The file comes from github.com, the fingerprint from Solana; this site&apos;s server is not
        involved.
      </p>
    </div>
  );
}
