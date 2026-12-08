// Jupiter Organic Score, shown next to our labels as an independent cross-check.
export interface JupiterScore {
  organicScore: number | null;
  organicScoreLabel: string | null;
}

export async function jupiterScores(mints: string[]): Promise<Map<string, JupiterScore>> {
  const out = new Map<string, JupiterScore>();
  for (let i = 0; i < mints.length; i += 50) {
    const batch = mints.slice(i, i + 50);
    try {
      const res = await fetch(`https://lite-api.jup.ag/tokens/v2/search?query=${batch.join(",")}`);
      if (!res.ok) continue;
      const tokens = (await res.json()) as { id: string; organicScore?: number; organicScoreLabel?: string }[];
      for (const t of tokens) {
        out.set(t.id, { organicScore: t.organicScore ?? null, organicScoreLabel: t.organicScoreLabel ?? null });
      }
    } catch {
      // The cross-check is optional; the index does not depend on it.
    }
  }
  return out;
}
