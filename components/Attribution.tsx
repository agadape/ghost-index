export function Attribution() {
  return (
    <p className="text-xs leading-relaxed text-mist/70">
      Data by{" "}
      <a className="text-mist underline decoration-white/20 underline-offset-4 hover:text-cream" href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer">
        CoinGecko API
      </a>
      . Organic Score cross-check by{" "}
      <a className="text-mist underline decoration-white/20 underline-offset-4 hover:text-cream" href="https://developers.jup.ag" target="_blank" rel="noreferrer">
        Jupiter
      </a>
      . Records on Solana via the Solana Attestation Service.
    </p>
  );
}
