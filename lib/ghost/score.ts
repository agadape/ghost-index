import type { PoolLabel, PoolScore, Trade, WalletFlow } from "./types";

export const METHOD_VERSION = "2";

export const THRESHOLDS = {
  flatTolerance: 0.2,
  circular: 0.9,
  botDominated: 0.5,
  dustBuys: 0.6,
  minTrades: 50,
  dustUsd: 1,
} as const;

export function walletFlows(trades: Trade[]): WalletFlow[] {
  const byWallet = new Map<string, WalletFlow>();
  for (const t of trades) {
    let w = byWallet.get(t.wallet);
    if (!w) {
      w = { wallet: t.wallet, buyUsd: 0, sellUsd: 0, trades: 0 };
      byWallet.set(t.wallet, w);
    }
    w.trades++;
    if (t.kind === "buy") w.buyUsd += t.usd;
    else w.sellUsd += t.usd;
  }
  return [...byWallet.values()].sort((a, b) => b.buyUsd + b.sellUsd - (a.buyUsd + a.sellUsd));
}

// A wallet is "flat" when it both bought and sold and ended within the tolerance of where it started.
export function isFlat(w: WalletFlow, tolerance: number = THRESHOLDS.flatTolerance): boolean {
  const total = w.buyUsd + w.sellUsd;
  return w.buyUsd > 0 && w.sellUsd > 0 && Math.abs(w.buyUsd - w.sellUsd) / total < tolerance;
}

export function labelFor(circularShare: number, trades: number, dustBuyShare = 0): PoolLabel {
  if (trades < THRESHOLDS.minTrades) return "insufficient_data";
  if (circularShare >= THRESHOLDS.circular) return "circular";
  if (dustBuyShare >= THRESHOLDS.dustBuys) return "dust";
  if (circularShare >= THRESHOLDS.botDominated) return "bot_dominated";
  return "organic";
}

// windows: trades grouped by sampling window, so bursty pools (active in one window only) are visible.
export function scorePool(windows: Trade[][]): PoolScore {
  const trades = windows.flat();
  const flows = walletFlows(trades);
  const volumeUsd = flows.reduce((s, w) => s + w.buyUsd + w.sellUsd, 0);
  const flatVolume = flows.filter((w) => isFlat(w)).reduce((s, w) => s + w.buyUsd + w.sellUsd, 0);
  const top5 = flows.slice(0, 5).reduce((s, w) => s + w.buyUsd + w.sellUsd, 0);
  const buys = trades.filter((t) => t.kind === "buy");
  const dustBuys = buys.filter((t) => t.usd < THRESHOLDS.dustUsd).length;
  const circularShare = volumeUsd > 0 ? flatVolume / volumeUsd : 0;
  const dustBuyShare = buys.length > 0 ? dustBuys / buys.length : 0;
  return {
    trades: trades.length,
    volumeUsd,
    wallets: flows.length,
    circularShare,
    top5Share: volumeUsd > 0 ? top5 / volumeUsd : 0,
    dustBuyShare,
    activeWindows: windows.filter((w) => w.length > 0).length,
    totalWindows: windows.length,
    label: labelFor(circularShare, trades.length, dustBuyShare),
    topWallets: flows.slice(0, 5),
  };
}
