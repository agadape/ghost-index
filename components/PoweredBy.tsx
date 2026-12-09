import Image from "next/image";

// CoinGecko's attribution guide asks for the credit and its logo "close to where the data is displayed",
// and the API terms ask for "Powered by Coingecko" in a legible font of at least 10px.
export function PoweredBy({ className = "" }: { className?: string }) {
  return (
    <p className={`text-xs text-mist/70 ${className}`}>
      <a
        href="https://www.coingecko.com/en/api/"
        target="_blank"
        rel="noreferrer"
        className="group inline-flex items-center gap-1.5 transition hover:text-cream"
      >
        <Image src="/coingecko-mark.png" alt="CoinGecko" width={14} height={14} className="rounded-full" />
        Powered by <span className="text-mist underline decoration-white/20 underline-offset-4 group-hover:text-cream">CoinGecko API</span>
      </a>
    </p>
  );
}
