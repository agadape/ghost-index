"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CountUp, EASE, Meter } from "@/components/app/motion";
import { GhostMark } from "@/components/GhostMark";
import { LabelChip } from "@/components/LabelChip";
import { PoweredBy } from "@/components/PoweredBy";
import { pct, usd } from "@/lib/format";

interface Holding {
  mint: string;
  symbol: string | null;
  name: string | null;
  native: boolean;
  balance: number;
  valueUsd: number;
  longTail: boolean;
  today: { pool: string; poolName: string; label: string; circularShare: number } | null;
}

interface WalletResult {
  wallet: string;
  totalValueUsd: number;
  holdings: Holding[];
}

// A verdict for one token: from today's index, from a live check, or not available.
type Verdict =
  | { state: "today" | "live"; label: string; share: number; pool: string; poolName: string }
  | { state: "checking" }
  | { state: "queued" }
  | { state: "unchecked" }
  | { state: "none"; reason: string };

// Long-tail tokens worth at least this much are judged; the rest are listed as small change.
const MIN_USD = 1;
// Tokens outside today's index are checked live, most valuable first, up to this many.
const LIVE_CHECKS = 6;
const GHOSTLY = new Set(["circular", "dust"]);

interface InjectedWallet {
  connect: () => Promise<{ publicKey?: { toString(): string } } | void>;
  publicKey?: { toString(): string } | null;
}

function findWallet(): InjectedWallet | null {
  const w = window as unknown as {
    phantom?: { solana?: InjectedWallet };
    solflare?: InjectedWallet;
    backpack?: { solana?: InjectedWallet };
    solana?: InjectedWallet;
  };
  return w.phantom?.solana ?? w.solflare ?? w.backpack?.solana ?? w.solana ?? null;
}

export function WalletChecker({ sample }: { sample?: { wallet: string; note: string } }) {
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WalletResult | null>(null);
  const [verdicts, setVerdicts] = useState<Record<string, Verdict>>({});

  async function run(target: string) {
    const wallet = target.trim();
    setBusy(true);
    setError(null);
    setResult(null);
    setVerdicts({});
    let body: WalletResult & { error?: string };
    try {
      const res = await fetch(`/api/wallet?address=${encodeURIComponent(wallet)}`);
      body = await res.json();
      if (!res.ok) {
        setError(body.error ?? "Something went wrong.");
        setBusy(false);
        return;
      }
    } catch {
      setError("Could not reach the server.");
      setBusy(false);
      return;
    }
    setBusy(false);
    setResult(body);

    const judged = body.holdings.filter((h) => h.longTail && h.valueUsd >= MIN_USD);
    const first: Record<string, Verdict> = {};
    const live: Holding[] = [];
    for (const h of judged) {
      if (h.today) first[h.mint] = { state: "today", label: h.today.label, share: h.today.circularShare, pool: h.today.pool, poolName: h.today.poolName };
      else if (live.length < LIVE_CHECKS) {
        first[h.mint] = { state: "queued" };
        live.push(h);
      } else first[h.mint] = { state: "unchecked" };
    }
    setVerdicts(first);

    // Live checks run one after another so the CoinGecko budget is spent on the most valuable tokens first.
    for (const h of live) await checkLive(h.mint);
  }

  async function checkLive(mint: string) {
    setVerdicts((v) => ({ ...v, [mint]: { state: "checking" } }));
    let next: Verdict = { state: "none", reason: "no pool found" };
    try {
      const res = await fetch(`/api/check?address=${encodeURIComponent(mint)}`);
      if (res.ok) {
        const c = await res.json();
        next =
          c.score.label === "insufficient_data"
            ? { state: "none", reason: "too few trades" }
            : { state: "live", label: c.score.label, share: c.score.circularShare, pool: c.pool.address, poolName: c.pool.name };
      }
    } catch {
      next = { state: "none", reason: "check failed" };
    }
    setVerdicts((v) => ({ ...v, [mint]: next }));
  }

  async function connect() {
    setError(null);
    const w = findWallet();
    if (!w) {
      setError("No Solana wallet extension found in this browser. Paste an address instead.");
      return;
    }
    try {
      const r = await w.connect();
      const key = (r && r.publicKey?.toString()) || w.publicKey?.toString();
      if (!key) throw new Error("no key");
      setAddress(key);
      run(key);
    } catch {
      setError("The wallet did not share its address.");
    }
  }

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(address);
        }}
        className="flex flex-col gap-4 sm:flex-row sm:items-end"
      >
        <label className="flex-1">
          <span className="sr-only">Solana wallet address</span>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Paste a Solana wallet address"
            spellCheck={false}
            className="w-full border-b border-white/15 bg-transparent pb-4 font-mono text-lg text-cream outline-none transition placeholder:font-sans placeholder:text-mist/40 focus:border-ghost/70 sm:text-2xl"
          />
        </label>
        <button
          type="submit"
          disabled={busy || !address.trim()}
          className="rounded-full bg-real px-8 py-3.5 text-sm font-semibold text-ink shadow-[0_0_30px_rgba(255,181,71,0.35)] transition hover:bg-[#ffc46b] disabled:opacity-30 disabled:shadow-none"
        >
          {busy ? "Reading…" : "Check"}
        </button>
      </form>

      <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-mist">
        <button
          type="button"
          onClick={connect}
          disabled={busy}
          className="rounded-full px-4 py-1.5 text-cream ring-1 ring-ghost/40 transition hover:bg-ghost/10 disabled:opacity-40"
        >
          Connect wallet
        </button>
        {sample && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setAddress(sample.wallet);
              run(sample.wallet);
            }}
            className="rounded-full px-4 py-1.5 text-cream ring-1 ring-white/15 transition hover:bg-white/[0.06] hover:ring-ghost/40 disabled:opacity-40"
          >
            Try {sample.note}
          </button>
        )}
        <span className="text-mist/60">Read-only: nothing to sign, nothing leaves your wallet.</span>
      </div>

      <AnimatePresence mode="wait">
        {busy && <Reading key="busy" />}
        {error && !busy && (
          <motion.p key="error" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-14 text-lg text-ghost">
            {error}
          </motion.p>
        )}
        {result && !busy && <Answer key={result.wallet} result={result} verdicts={verdicts} onCheck={checkLive} />}
      </AnimatePresence>
    </div>
  );
}

function Reading() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-20 flex flex-col items-center gap-6 text-center">
      <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}>
        <GhostMark className="h-16 w-16 text-[#f1edff] drop-shadow-[0_0_18px_rgba(201,191,255,0.6)]" />
      </motion.div>
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-mist">Reading the wallet</p>
    </motion.div>
  );
}

function Answer({ result, verdicts, onCheck }: { result: WalletResult; verdicts: Record<string, Verdict>; onCheck: (mint: string) => void }) {
  const long = result.holdings.filter((h) => h.longTail && h.valueUsd >= MIN_USD).sort((a, b) => b.valueUsd - a.valueUsd);
  const small = result.holdings.filter((h) => h.longTail && h.valueUsd < MIN_USD);
  const majors = result.holdings.filter((h) => !h.longTail && h.valueUsd >= MIN_USD);
  const longUsd = long.reduce((s, h) => s + h.valueUsd, 0);
  const majorUsd = majors.reduce((s, h) => s + h.valueUsd, 0);
  const judged = long.filter((h) => ["today", "live"].includes(verdicts[h.mint]?.state ?? ""));
  const judgedUsd = judged.reduce((s, h) => s + h.valueUsd, 0);
  const ghostUsd = judged.reduce((s, h) => {
    const v = verdicts[h.mint];
    return v && (v.state === "today" || v.state === "live") && GHOSTLY.has(v.label) ? s + h.valueUsd : s;
  }, 0);
  const pending = long.some((h) => ["queued", "checking"].includes(verdicts[h.mint]?.state ?? ""));
  const short = `${result.wallet.slice(0, 4)}…${result.wallet.slice(-4)}`;

  return (
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: EASE }} className="mt-20">
      <p className="font-mono text-sm text-mist">{short}</p>
      {long.length === 0 ? (
        <p className="mt-6 max-w-3xl font-display text-4xl font-medium leading-[1.05] tracking-[-0.04em] text-cream sm:text-5xl">
          No long-tail tokens worth more than ${MIN_USD} here.{" "}
          <span className="font-serif font-normal italic text-real">Nothing to judge.</span>
        </p>
      ) : (
        <>
          <p className="mt-6 font-display text-[clamp(3.5rem,11vw,7rem)] font-medium leading-[0.9] tracking-[-0.05em] text-ghost [text-shadow:0_0_50px_rgba(201,191,255,0.3)]">
            <CountUp to={ghostUsd} kind="usd" />
          </p>
          <p className="mt-4 max-w-3xl text-xl leading-relaxed text-mist">
            of the {usd(judgedUsd)} judged{judged.length < long.length ? ` (out of ${usd(longUsd)} in ${long.length} long-tail tokens)` : ` in ${long.length} long-tail ${long.length === 1 ? "token" : "tokens"}`} sits in tokens whose
            trading is mostly the same wallets going in circles{pending ? ", so far" : ""}.
          </p>
          <div className="mt-8 max-w-4xl">
            <Meter ghost={judgedUsd > 0 ? ghostUsd / judgedUsd : 0} className="h-3" />
          </div>

          <ul className="mt-14 max-w-4xl">
            {long.map((h) => (
              <Row key={h.mint} h={h} v={verdicts[h.mint]} onCheck={() => onCheck(h.mint)} />
            ))}
          </ul>
          <PoweredBy className="mt-4" />
        </>
      )}

      <div className="mt-10 max-w-3xl space-y-2 text-sm text-mist/70">
        {majors.length > 0 && (
          <p>
            Not judged: {usd(majorUsd)} in SOL, stablecoins and blue chips ({majors.map((h) => h.symbol).join(", ")}).
          </p>
        )}
        {small.length > 0 && <p>{small.length} more long-tail tokens are worth under ${MIN_USD} each, often airdropped dust.</p>}
        <p>Balances by CoinGecko. A label describes how a token traded in the last 24 hours, not whether to hold it.</p>
      </div>
    </motion.div>
  );
}

function Row({ h, v, onCheck }: { h: Holding; v?: Verdict; onCheck: () => void }) {
  const name = h.symbol ?? h.name ?? `${h.mint.slice(0, 4)}…`;
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2 border-b border-white/[0.06] py-4 sm:grid-cols-[minmax(0,1fr)_7rem_minmax(0,14rem)]">
      <div className="min-w-0">
        <p className="truncate font-display text-xl text-cream">{name}</p>
        {h.name && h.name !== h.symbol && <p className="truncate text-sm text-mist/70">{h.name}</p>}
      </div>
      <p className="text-right font-display text-lg text-cream sm:order-none">{usd(h.valueUsd)}</p>
      <div className="col-span-2 flex items-center gap-3 sm:col-span-1 sm:justify-end">
        {!v || v.state === "queued" ? (
          <span className="text-sm text-mist/50">waiting</span>
        ) : v.state === "checking" ? (
          <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.4, repeat: Infinity }} className="text-sm text-ghost">
            checking live…
          </motion.span>
        ) : v.state === "unchecked" ? (
          <button type="button" onClick={onCheck} className="rounded-full px-3 py-1 text-sm text-cream ring-1 ring-white/15 transition hover:ring-ghost/40">
            Check
          </button>
        ) : v.state === "none" ? (
          <span className="text-sm text-mist/60">{v.reason}</span>
        ) : (
          <Link
            href={v.state === "today" ? `/pool/${v.pool}` : `https://www.geckoterminal.com/solana/pools/${v.pool}`}
            target={v.state === "today" ? undefined : "_blank"}
            className="group flex items-center gap-3"
            title={`${v.poolName}${v.state === "today" ? " in today's index" : ", checked live"}`}
          >
            <LabelChip label={v.label} />
            <span className={`font-mono text-sm ${GHOSTLY.has(v.label) ? "text-ghost" : "text-real"}`}>{pct(v.share)}</span>
            <span className="text-ghost transition group-hover:translate-x-1">→</span>
          </Link>
        )}
      </div>
    </li>
  );
}
