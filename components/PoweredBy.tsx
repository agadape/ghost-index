// CoinGecko's attribution guide asks for the credit "close to where the data is displayed",
// and the API terms ask for "Powered by Coingecko" in a legible font of at least 10px.
export function PoweredBy({ className = "" }: { className?: string }) {
  return (
    <p className={`text-xs text-mist/70 ${className}`}>
      Powered by{" "}
      <a
        href="https://www.coingecko.com/en/api/"
        target="_blank"
        rel="noreferrer"
        className="text-mist underline decoration-white/20 underline-offset-4 transition hover:text-cream"
      >
        CoinGecko API
      </a>
    </p>
  );
}
