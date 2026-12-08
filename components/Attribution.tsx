export function Attribution() {
  return (
    <p className="text-xs text-zinc-500">
      Data by{" "}
      <a className="underline hover:text-zinc-300" href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer">
        CoinGecko API
      </a>
      . Organic Score cross-check by{" "}
      <a className="underline hover:text-zinc-300" href="https://developers.jup.ag" target="_blank" rel="noreferrer">
        Jupiter
      </a>
      .
    </p>
  );
}
