# Ghost Index

**How much of Solana's top long-tail volume is the same wallets trading in circles?**

**Live: [ghost-index-three.vercel.app](https://ghost-index-three.vercel.app)**

![Ghost Index: $887M traded today, $871M of it was ghosts](docs/img/landing-hero.webp)

Ghost Index measures it every day. It takes the Solana pools with the most 24h volume, reads their trades with wallet addresses from the CoinGecko API, and labels each pool by how much of its volume came from wallets that bought and then sold back to where they started. Every label comes with its evidence: the wallets, the windows and the fleet of wallets that trades the same tokens.

On 8 Dec 2026, **98.1%** of the $887.4M 24h volume in the 85 long-tail pools we could label was circular: only $16.5M stayed real. One pool spelled "ՍЅᎠТ" (Armenian, Cyrillic and Cherokee letters posing as USDT) reported $616.6M of daily volume. Pools that have held liquidity for a week tell a different story: 19.4%.

Built for the Long Tail hackathon (Solana × CoinGecko API, Superteam), 1–15 Dec 2026.

## What it shows

| | |
|---|---|
| ![What stays on the ground is real: $16.5M out of $887M](docs/img/landing-skyline.webp) | ![Follow one wallet: bought $11,601, sold back $11,539, 37 trades](docs/img/landing-wallet.webp) |
| Every bar is a pool. Take out the trades that went in a circle and $16.5M stays on the ground. | One real wallet on QRL / SOL: 37 trades, back where it started, minus $62. |
| ![Today: 98.1% of the $887.4M went in a circle](docs/img/today.webp) | ![85 pools, one figure each](docs/img/today-pools.webp) |
| The daily index, read back from its Solana attestation in your browser. | Every labelled pool as one figure, sized by volume, coloured by pattern. |
| ![Follow the money: bought vs sold back per wallet](docs/img/pool-wallets.webp) | ![Fleets: wallets linked to the pools they traded](docs/img/fleets.webp) |
| Each pool's largest wallets: when the two wings match, the wallet ended where it started. | Fleets: wallets that trade the same long-tail tokens, linked to today's pools. |

## What you can do

- **Today**: the daily index, every labelled pool, and Jupiter's Organic Score next to each one as an independent cross-check.
- **Pool page**: the evidence behind a label, including the largest wallets with what they bought and sold, the windows they traded in, and their fleet.
- **Check a token**: paste a token mint or pool address before you buy. It runs the same method live on the last 24 hours.
- **Fleets**: groups of wallets that traded at least five of the same long-tail tokens, and the pools they meet in.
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

A daily run uses about 680 calls. Raw trades are never stored or published; only derived numbers are written to `daily/`.

## How Solana is used

- The whole index is built from Solana onchain activity: DEX pools, trades and wallets.
- Every daily snapshot is recorded on Solana (devnet) through the [Solana Attestation Service](https://solana.com/docs/tools/attestations) (`scripts/attest.ts`). Each record holds the day, the index in basis points, the pool count, the volume, the circular pool count, the method version and the SHA-256 of the snapshot file in `daily/`. Past numbers therefore cannot be revised without it showing.
- The Today page reads that day's attestation straight from Solana in your browser and checks it against the numbers on the page.
- Attester `8uUDcCBN4ttfde7CLRvfS9LQRafg8mUPk65xVwQJcXoS`, credential `3mZNgv9mb9r6WvBEdcZqVPPc812LVdiAvi3Hdp71ayeg`, schema `GhostIndexDaily` v1 `9LRdzFR6Z1kJig5g3ydFseRbFyVYWn51MYcPcXsQghPu`. All records are listed in [daily/attestations.json](daily/attestations.json).
- To check a snapshot yourself, hash the file (`sha256sum daily/<day>.json`) and compare it with `snapshot_sha256` in that day's attestation.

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

Data by [CoinGecko API](https://www.coingecko.com/en/api). Organic Score cross-check by [Jupiter](https://developers.jup.ag). Daily records on Solana via the [Solana Attestation Service](https://solana.com/docs/tools/attestations).
