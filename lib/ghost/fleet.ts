// Fleets: wallets that traded many of the same long-tail tokens, found as connected groups.
export interface WalletTokens {
  wallet: string;
  tokens: string[];
}

export interface Fleet {
  wallets: string[];
  sharedTokens: string[];
}

export function findFleets(input: WalletTokens[], minShared = 5): Fleet[] {
  const sets = new Map(input.map((w) => [w.wallet, new Set(w.tokens)]));
  const wallets = [...sets.keys()];
  const parent = new Map(wallets.map((w) => [w, w]));
  const find = (w: string): string => {
    let r = w;
    while (parent.get(r) !== r) r = parent.get(r)!;
    parent.set(w, r);
    return r;
  };
  for (let i = 0; i < wallets.length; i++) {
    for (let j = i + 1; j < wallets.length; j++) {
      const a = sets.get(wallets[i])!, b = sets.get(wallets[j])!;
      let shared = 0;
      for (const t of a) if (b.has(t) && ++shared >= minShared) break;
      if (shared >= minShared) parent.set(find(wallets[i]), find(wallets[j]));
    }
  }
  const groups = new Map<string, string[]>();
  for (const w of wallets) {
    const r = find(w);
    if (!groups.has(r)) groups.set(r, []);
    groups.get(r)!.push(w);
  }
  return [...groups.values()]
    .filter((g) => g.length >= 2)
    .map((g) => {
      const counts = new Map<string, number>();
      for (const w of g) for (const t of sets.get(w)!) counts.set(t, (counts.get(t) ?? 0) + 1);
      const sharedTokens = [...counts.entries()].filter(([, c]) => c >= 2).map(([t]) => t);
      return { wallets: g, sharedTokens };
    })
    .sort((a, b) => b.wallets.length - a.wallets.length);
}
