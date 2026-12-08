// Symbols spelled with look-alike letters from other scripts, e.g. "ՍЅᎠТ" (Armenian, Cyrillic, Cherokee) posing as USDT.
const CONFUSABLES: Record<string, string> = {
  "А": "A", "В": "B", "С": "C", "Е": "E", "Н": "H", "І": "I", "Ј": "J", "К": "K", "М": "M", "О": "O", "Р": "P", "Ѕ": "S", "Т": "T", "Х": "X", "Ү": "Y",
  "а": "a", "е": "e", "і": "i", "ј": "j", "о": "o", "р": "p", "с": "c", "ѕ": "s", "у": "y", "х": "x",
  "Ս": "U", "Օ": "O", "Ո": "N",
  "Ꭰ": "D", "Ꭺ": "A", "Ꮯ": "C", "Ꭼ": "E", "Ꮋ": "H", "Ꮶ": "K", "Ꮇ": "M", "Ꮲ": "P", "Ꮪ": "S", "Ꭲ": "T", "Ꮃ": "W",
  "Α": "A", "Β": "B", "Ε": "E", "Η": "H", "Ι": "I", "Κ": "K", "Μ": "M", "Ν": "N", "Ο": "O", "Ρ": "P", "Τ": "T", "Χ": "X", "Υ": "Y", "Ζ": "Z",
  "ο": "o", "ν": "v",
};

const WATCHED = ["USDT", "USDC", "SOL", "USD1", "PYUSD", "JUP", "BONK", "TRUMP", "WIF", "BTC", "ETH"];

export function lookalikeOf(symbol?: string): string | null {
  if (!symbol) return null;
  let changed = false;
  const skeleton = [...symbol]
    .map((ch) => {
      const m = CONFUSABLES[ch];
      if (m) changed = true;
      return m ?? ch;
    })
    .join("")
    .toUpperCase();
  if (!changed) return null;
  return WATCHED.includes(skeleton) ? skeleton : null;
}
