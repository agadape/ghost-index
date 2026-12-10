# Ghost Index method (v2)

Ghost Index measures how much of the trading volume in Solana's top long-tail pools comes from wallets that buy and then sell back to where they started. It describes trading patterns with numbers. It does not say who is behind a wallet or why.

## Pools

- Daily, the top Solana pools by 24h volume are taken from the CoinGecko API pool megafilter (`/onchain/pools/megafilter`, `networks=solana`, sorted by 24h volume).
- Pools whose base token is SOL, a staked SOL, a stablecoin, a wrapped major or a blue chip are left out (`lib/ghost/majors.ts`).

- For comparison, a second set is scored the same way: up to 40 long-tail pools with at least $50k liquidity, at least 7 days of age and at least $100k of 24h volume (megafilter `reserve_in_usd_min`, `pool_created_hour_min`, `h24_volume_usd_min`). Its index is shown next to the main one, but only the main index is recorded onchain.

## Sampling

- For each pool, trades are read from six one-hour windows that start 24, 20, 16, 12, 6 and 1 hours ago (`/onchain/networks/solana/pools/{pool}/trades/range`, up to 300 trades per window).
- Each trade gives the sending wallet, buy or sell, and its USD value.
- Trades that CoinGecko flags as anomalous are excluded, which is the API default.
- Many of these pools trade in short bursts. When the six windows hold fewer than 50 trades, the pool's latest trades of the last 24 hours (up to 300, from `/onchain/networks/solana/pools/{pool}/trades`) are added, and the page says so.

## Per-pool numbers

| Number | Meaning |
|---|---|
| Circular share | Share of sampled volume from wallets that both bought and sold, and whose buys and sells differ by less than 20% |
| Top-5 share | Share of sampled volume from the five largest wallets |
| Dust-buy share | Share of buys worth less than $1 |
| Active windows | How many of the six windows had any trades |

## Labels

| Label | Rule |
|---|---|
| Circular | Circular share ≥ 90% |
| Dust buys | Not circular, but ≥ 60% of buys are worth less than $1, the pattern used to inflate buyer and holder counts |
| Bot-dominated | Circular share 50–90%. Often arbitrage or market making, which keep prices aligned and are not a problem in themselves |
| Organic | Circular share < 50% and dust buys < 60% |
| Insufficient data | Fewer than 50 sampled trades |

Each label also shows how much it rests on. This is a reading of the sample only: it never changes a label or the index.

| Confidence | Rule |
|---|---|
| High | At least 300 trades and 20 wallets read, all from the six windows spread over the day |
| Medium | Anything between low and high, including pools whose windows were thin and needed the latest trades added |
| Low | Fewer than 100 trades or fewer than 10 wallets read |

## Daily index

Ghost Index = the sum of (circular share × 24h volume) over all labelled pools, divided by their total 24h volume.

## Fleets

- For the largest wallets in circular pools, the list of long-tail tokens each wallet traded comes from the wallet PnL endpoint (`/onchain/wallets/{address}/pnl`).
- Wallets that traded at least five of the same tokens are joined into one fleet.

## Look-alike symbols

A pool is flagged when its token symbol is spelled with look-alike letters from other alphabets and reads as a well-known symbol. For example, "ՍЅᎠТ" uses Armenian, Cyrillic and Cherokee letters to pass for USDT.

## Cross-check

Jupiter's Organic Score for the same tokens is shown next to each pool. We do not claim that detecting circular volume is new. Jupiter's score already rates these tokens low.

## Onchain record

- Each day's index, the method version and a SHA-256 hash of that day's snapshot file are recorded on Solana devnet through the Solana Attestation Service.
- Only derived numbers and the hash go onchain, not raw CoinGecko data. Past numbers therefore cannot be revised without it showing.
- There is one attester. The code is open, so anyone can rerun the method and compare.

## Known limits

- Up to 300 trades per window means busy pools are sampled for only part of each hour.
- A wallet that round-trips across more than one sampled window is still counted, but a fleet that spreads buys and sells across different wallets is not caught by the circular share. The fleet view is the partial answer.
- Native SOL transfers are not available from the API, so funding sources are not traced.
- Wallet PnL does not separate circular wallets from arbitrage wallets (both end near break-even). It is shown for information only.

### Where the index can read wrong, and in which direction

The circular share measures one thing: wallets that bought and sold back to where they started within the sample. These are the cases where that differs from fake volume.

| Case | What happens | Effect on the index |
|---|---|---|
| A market maker on a young pool | It buys and sells all day by design and ends near flat, so it reads as circular | Too high. The control on How sure are we? checks this: 1 of 15 long-tail pools that CoinGecko rates well came out circular, against 57 of 60 index pools. One market maker on a thin new pool can still tip it. |
| Arbitrage | Atomic arbitrage buys in one pool and sells in another within one transaction, so inside any single pool it is a one-way trade and does not round-trip. Slower arbitrage that buys and later sells the same pool does round-trip. | Too high only for the slower kind. Pools where it dominates tend to land in Bot-dominated (50–90%), not Circular. |
| One address signing for many people | If a trading service signs from one shared address for many users, those users look like one wallet | Too high for that pool. Not seen in the evidence so far, but not ruled out. |
| Wash trading across several wallets | Wallet A buys, wallet B sells. No single wallet round-trips. | Too low. The fleets view catches some of it across tokens, but it never raises a pool's score. |
| Pools with too few trades | Under 50 sampled trades gives no label. Look-alikes such as the "ՍЅᎠТ" pool fall here. | None: those pools are left out of the index. Today shows how many there are and the volume they reported. |

So the index is a reading of single-wallet round trips. It can be pushed up by market making on young pools, and it misses multi-wallet schemes.
