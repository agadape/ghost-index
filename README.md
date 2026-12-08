# Ghost Index

**How much of Solana's top long-tail volume is the same wallets trading in circles?**

Ghost Index measures it every day. It takes the Solana pools with the most 24h volume, reads their trades with wallet addresses from the CoinGecko API, and labels each pool by how much of its volume came from wallets that bought and then sold back to where they started. Every label comes with its evidence: the wallets, the windows and the fleet of wallets that trades the same tokens.

On 8 Dec 2026, **98.5%** of the $898.7M 24h volume in the 85 long-tail pools we could label was circular. One pool spelled "ՍЅᎠТ" (Armenian, Cyrillic and Cherokee letters posing as USDT) reported $617M of daily volume.

Built for the Long Tail hackathon (Solana × CoinGecko API, Superteam), 1–15 Dec 2026.

## What you can do

- **Today**: the daily index, every labelled pool, and Jupiter's Organic Score next to each one as an independent cross-check.
- **Pool page**: the evidence behind a label, including the largest wallets with what they bought and sold, the windows they traded in, and their fleet.
- **Check a token**: paste a token mint or pool address before you buy. It runs the same method live on the last 24 hours.
- **Method**: the full rules and their limits ([docs/METHOD.md](docs/METHOD.md)).

## Labels

| Label | Rule |
|---|---|
| Circular | ≥ 90% of sampled volume from wallets that bought and sold within 20% of each other |
| Dust buys | ≥ 60% of buys under $1, the pattern used to inflate buyer counts |
| Bot-dominated | 50–90% circular, often arbitrage or market making |
| Organic | Below both thresholds |

Labels describe trading patterns only. They say nothing about who is behind a wallet or why.

## How CoinGecko API is used

| Endpoint | Use |
|---|---|
| `/onchain/pools/megafilter` | Today's top Solana pools by 24h volume |
| `/onchain/networks/solana/pools/{pool}/trades/range` | Trades with wallet addresses in six one-hour windows |
| `/onchain/networks/solana/pools/{pool}/trades` | Latest trades for pools that trade in short bursts |
| `/onchain/wallets/{address}/pnl` | Tokens each large wallet traded, to group wallets into fleets |
| `/onchain/networks/solana/pools/{pool}` and `/tokens/{mint}/pools` | Resolving a pasted address in Check a token |

A daily run uses about 570 calls. Raw trades are never stored or published; only derived numbers are written to `daily/`.

## How Solana is used

- The whole index is built from Solana onchain activity: DEX pools, trades and wallets.
- Wallets and fleets link to their Solana accounts.
- Recording each day's index and snapshot hash onchain through the Solana Attestation Service is in progress.

## Run it

```bash
npm install
cp .env.example .env.local    # then add your CoinGecko API key (Analyst plan or above)
npm run dev                   # http://localhost:3000
npm test                      # method unit tests
npx tsx --env-file=.env.local scripts/daily.ts   # build today's snapshot into daily/
```

A GitHub Actions workflow (`.github/workflows/daily.yml`) runs the snapshot daily and commits it; the site rebuilds from `daily/latest.json`.

## Credits

Data by [CoinGecko API](https://www.coingecko.com/en/api). Organic Score cross-check by [Jupiter](https://developers.jup.ag).
