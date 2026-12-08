// Base tokens that are not "long tail": SOL and its staked forms, stablecoins, wrapped majors, blue chips.
export const MAJOR_SYMBOLS = new Set([
  "SOL", "WSOL", "USDC", "USDT", "USD1", "PYUSD", "USDS", "USDG", "FDUSD", "EURC",
  "mSOL", "JitoSOL", "jitoSOL", "bSOL", "jupSOL", "INF", "JSOL", "hSOL", "bbSOL", "dSOL", "vSOL", "BNSOL", "lstSOL",
  "cbBTC", "WBTC", "zBTC", "ETH", "WETH", "JUP", "JTO", "RAY", "PYTH", "JLP",
]);

export const isLongTail = (symbol?: string) => !!symbol && !MAJOR_SYMBOLS.has(symbol);
