# Ghost Index

[![Ghost Index, data by CoinGecko API](https://ghost-index-three.vercel.app/badge.svg)](https://ghost-index-three.vercel.app/today)

**How much of Solana's top long-tail volume is the same wallets trading in circles?**

Volume is the number everyone uses to decide what is busy. On Solana's long tail most of it is the same wallets trading with themselves. Ghost Index shows which volume to ignore and what is left: on 10 Dec, none of the 10 pools with the most reported volume were in the top 10 by real volume.

**Live: [ghost-index-three.vercel.app](https://ghost-index-three.vercel.app)**

![Ghost Index: $887M traded today, $871M of it was ghosts](docs/img/landing-hero.webp)

Ghost Index measures it every day. It takes the Solana pools with the most 24h volume, reads their trades with wallet addresses from the CoinGecko API, and labels each pool by how much of its volume came from wallets that bought and then sold back to where they started. Every label comes with its evidence: the wallets, the windows and the fleet of wallets that trades the same tokens.

On 8 Dec 2026, **98.1%** of the $887.4M 24h volume in the 85 long-tail pools we could label was circular: only $16.5M stayed real. One pool spelled "ՍЅᎠТ" (Armenian, Cyrillic and Cherokee letters posing as USDT) reported $616.6M of daily volume. It is not in that figure: only 12 of its trades turned up, too few to judge, so it is left out. Nor is the figure one pool's story. Without the largest pool it is still 98.1%, and with each pool counted once instead of by volume it is 98.4%. Pools that have held liquidity for a week tell a different story: 19.4%.

Built for the Long Tail hackathon (Solana × CoinGecko API, Superteam), 1–15 Dec 2026. Everything here was made during the hackathon, from scratch and not from the Builder Kit recipes: the method was first tried in throwaway scripts on 2 Dec, and this repository was started on 8 Dec. Its first commit and every daily snapshot since are in the history.

## What it shows

| | | |
|---|---|---|
| ![Today: 98.1% of the $887.4M went in a circle](docs/img/today.webp) | ![Follow one wallet: bought $11,601, sold back $11,539, 37 trades](docs/img/landing-wallet.webp) | ![Follow the money: bought vs sold back per wallet](docs/img/pool-wallets.webp) |
| The daily index, read back from its Solana attestation in your browser. | One real wallet on QRL / SOL: 37 trades, back where it started, minus $62. | Each pool's largest wallets: when the two wings match, the wallet ended where it started. |

## For judges: where to look

| Criterion | Where to see it |
|---|---|
| Usefulness | [Check a wallet](https://ghost-index-three.vercel.app/wallet): connect or paste any Solana wallet and see which of its long-tail tokens trade mostly in circles. [Check a token](https://ghost-index-three.vercel.app/check) does the same for one mint or pool. Both have one-click examples. |
| CoinGecko data at work | Six onchain endpoints, four of them Analyst-plan only (`megafilter`, `trades/range` with `cursor`, wallet balances, wallet PnL) ([table below](#how-coingecko-api-is-used)). Every view that shows data carries "Powered by CoinGecko API" next to it. |
| Execution | Real data end to end, no mocks. A GitHub Action builds each day's snapshot and records it on Solana. `npm test` runs the method's unit tests. |
| Solana | Each day's index and snapshot hash are attested on **Solana mainnet** with the Solana Attestation Service, and [Today](https://ghost-index-three.vercel.app/today) reads the record back from Solana in your browser. One button then downloads the snapshot file from GitHub and hashes it in your browser to show it is the one recorded. |
| Insight | Every day gets a recap at `/day/<date>` with what changed overnight. On [9 Dec](https://ghost-index-three.vercel.app/day/2026-12-09): 97.6% of $918.6M in the top 87 pools went in a circle, 69 of the previous day's 86 pools had dropped out of the list, and a pool imitating USDT reported $998.1M from 17 sampled trades for the second day running. The [method](https://ghost-index-three.vercel.app/method) states every rule and limit. |
| Accuracy | [How sure are we?](https://ghost-index-three.vercel.app/accuracy): the method re-run on live data with every trade read (cursor pagination), anomalous trades let back in, the threshold moved, and pools CoinGecko rates well as a control (`scripts/validate.mts`). Plus a forward test: three predictions about the 10 Dec pools were [written down](forward-test/PREREGISTRATION.md) and their fingerprint recorded on Solana mainnet before the outcome, then graded automatically at 48 h and 72 h. |

### What to do with it

| If you | Use |
|---|---|
| are about to buy a token | [Check a token](https://ghost-index-three.vercel.app/check). If it reads circular, its volume, and any trending list built on it, is not a reason. Every reading ends with what it means for you: the real volume and the liquidity to get out. |
| already hold tokens | [Check a wallet](https://ghost-index-three.vercel.app/wallet) gives every token in it the same reading. |
| write about tokens | Quote real volume, not reported. Each day has a [recap](https://ghost-index-three.vercel.app/today), a thread draft and a 9:16 card. |
| build a ranking or a feed | Sort by real volume. Today ranks every pool both ways, and [`/api/index`](https://ghost-index-three.vercel.app/api/index) plus the daily snapshots are open, each fingerprinted on Solana. |

## Review it in 5 steps

1. **Open [Today](https://ghost-index-three.vercel.app/today).** The big number is the share of volume in Solana's busiest long-tail pools that came from wallets which bought and sold back to where they started. Under it, the page reads that day's record from Solana mainnet in your browser.
2. **Press "Check the fingerprint yourself"** under that record. Your browser downloads the day's snapshot from GitHub, hashes it, and lines the SHA-256 up against the one on Solana. Then press "Change one digit and hash again" to see any edit break the match.
3. **Open [Check a wallet](https://ghost-index-three.vercel.app/wallet)** and press "Try a wallet from today's largest fleet" (or connect your own; nothing is signed). Each long-tail token it holds gets a label from today's index or a live check.
4. **Open [How sure are we?](https://ghost-index-three.vercel.app/accuracy).** The method re-run on 124,825 trades with cursor pagination, the threshold moved from 5% to 30%, and pools CoinGecko rates well as a control: 1 of 15 came out circular, against 57 of the 60 index pools tested.
5. **Open the [latest daily recap](https://ghost-index-three.vercel.app/day/2026-12-09)** for what changed overnight, the share card and a drafted thread. Any pool name on the site opens its evidence: the largest wallets, what each bought and sold back, and the fleet it belongs to.

## What you can do

- **Today**: the daily index, every labelled pool, and Jupiter's Organic Score next to each one as an independent cross-check.
- **Pool page**: the evidence behind a label, including the largest wallets with what they bought and sold, the windows they traded in, and their fleet.
- **Daily recap** (`/day/<date>`): what changed overnight (which pools left the list, how long look-alikes have run, which fleet wallets return), a share card, and a drafted X thread to copy. A new page appears with every daily snapshot.
- **Check a wallet**: connect a wallet (read-only, nothing to sign) or paste any address. Its balances come from CoinGecko, and each long-tail token is labelled from today's index or checked live.
- **Check a token**: paste a token mint or pool address before you buy. It runs the same method live on the last 24 hours.
- **Fleets**: groups of wallets that traded at least five of the same long-tail tokens, and the pools they meet in.
- **Method**: the full rules and their limits ([docs/METHOD.md](docs/METHOD.md)).

## Open data

The index is free to reuse, with credit to Ghost Index and "Data by CoinGecko API". All three update with each daily snapshot.

- **JSON feed**: [`/api/index`](https://ghost-index-three.vercel.app/api/index). Every day's index, volume and pool counts, the established-pools figure, the raw snapshot file, and its Solana record. CORS is open, so any page can read it.
- **Badge**: [`/badge.svg`](https://ghost-index-three.vercel.app/badge.svg), like the one at the top of this file. To embed it:
  `<a href="https://ghost-index-three.vercel.app/today"><img src="https://ghost-index-three.vercel.app/badge.svg" alt="Ghost Index"></a>`
- **Story card**: `/story/<date>`, a 9:16 image of the day's recap for Instagram, TikTok and YouTube Shorts ([10 Dec](https://ghost-index-three.vercel.app/story/2026-12-10)).

## Labels

| Label | Rule |
|---|---|
| Circular | ≥ 90% of sampled volume from wallets that bought and sold within 20% of each other |
| Dust buys | ≥ 60% of buys under $1, the pattern used to inflate buyer counts |
| Bot-dominated | 50–90% circular, often arbitrage or market making |
| Organic | Below both thresholds |

Labels describe trading patterns only. They say nothing about who is behind a wallet or why.

## How CoinGecko API is used

| Endpoint | Use | Plan |
|---|---|---|
| `/onchain/pools/megafilter` | Today's top Solana pools by 24h volume, and the well-rated control pools on [/accuracy](https://ghost-index-three.vercel.app/accuracy) | Analyst+ |
| `/onchain/networks/solana/pools/{pool}/trades/range` | Trades with wallet addresses in six one-hour windows, read to the end with `cursor` | Analyst+ |
| `/onchain/networks/solana/pools/{pool}/trades` | Latest trades for pools that trade in short bursts | `cursor`, `per_page`: Analyst+ |
| `/onchain/wallets/{address}/balances` | What a wallet holds, for Check a wallet | Analyst+ |
| `/onchain/wallets/{address}/pnl` | Tokens each large wallet traded, to group wallets into fleets | Analyst+ |
| `/onchain/networks/solana/pools/{pool}` and `/tokens/{mint}/pools` | Resolving a pasted address in Check a token | |

**Why the Analyst plan is needed.** Without it, a pool's trades stop at the last 300 of the past 24 hours, which in a busy pool is a few minutes. Ghost Index needs trades spread over the day (time ranges), every trade in a window (`cursor`), a way to pick and compare pools (`megafilter`), and what a wallet holds (wallet balances). Plan requirements are as listed in the [CoinGecko API reference](https://docs.coingecko.com/reference/pool-trades-contract-address-range).

A daily run uses about 680 calls. Raw trades are never stored or published; only derived numbers are written to `daily/`.

## How Solana is used

- The whole index is built from Solana onchain activity: DEX pools, trades and wallets.
- Every daily snapshot is recorded on **Solana mainnet** through the [Solana Attestation Service](https://solana.com/docs/tools/attestations) (`scripts/attest.ts`). Each record holds the day, the index in basis points, the pool count, the volume, the circular pool count, the method version and the SHA-256 of the snapshot file in `daily/`. Past numbers therefore cannot be revised without it showing.
- The Today page and each daily recap read that day's attestation straight from Solana in your browser and check it against the numbers on the page.
- **Check the fingerprint yourself**: a button downloads `daily/<day>.json` from GitHub, computes its SHA-256 with the browser's Web Crypto and lines it up against `snapshot_sha256` from Solana. A second button changes one digit and hashes again, to show that any edit breaks the match. Neither step goes through this site's server.
- Attester `8uUDcCBN4ttfde7CLRvfS9LQRafg8mUPk65xVwQJcXoS`, credential `3mZNgv9mb9r6WvBEdcZqVPPc812LVdiAvi3Hdp71ayeg`, schema `GhostIndexDaily` v1 `9LRdzFR6Z1kJig5g3ydFseRbFyVYWn51MYcPcXsQghPu`. The same addresses exist on mainnet and on devnet, where the first records were made; 8 and 9 Dec were recorded again on mainnet with the same files and hashes. All records are listed in [daily/attestations.json](daily/attestations.json).
- To check from a terminal instead, hash the file (`sha256sum daily/<day>.json`) and compare it with `snapshot_sha256` in that day's attestation.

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
