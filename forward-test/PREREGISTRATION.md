# Ghost Index forward test: pre-registration

Written on 10 Dec 2026, about 13:00 UTC. This was before any data on what happened to these pools after the snapshot had been fetched. The SHA-256 of this file is recorded on Solana mainnet in a memo signed by the Ghost Index attester (`8uUDcCBN4ttfde7CLRvfS9LQRafg8mUPk65xVwQJcXoS`). The transaction is listed in `prereg-record.json`. This file is not edited after that. Any analysis that is not described here is labelled exploratory.

## The question

The index says that volume going round in a circle is not real demand. If that is right, the circular volume should not last, and neither should the price it props up. This test checks that claim forward in time, with rules fixed in advance.

## The cohort

- **Snapshot:** `daily/2026-12-10.json`
  - SHA-256 `fd2a1e55c2c36adaff3c34cc39aa3493df40e1f29f7a9f17464b6b033ea999e6`
  - Recorded on Solana in attestation `EGBtjbRjAjzWM5gV3tzUmnvLamGdV99Js3k2i2F49rKK`
- **t0:** the snapshot's `generatedAt`, `2026-12-10T11:12:44.547Z`.
- **Tested group:** the 75 pools labelled `circular` in that snapshot.
- **Context group:** the other 8 pools (6 `bot_dominated` and 2 `organic`). They are reported alongside but not tested, because 8 is too few. Most of them are also months old, while most of the tested pools are under a day old.

What the author already knew when writing this: the snapshot itself, and that only 4 of the 88 pools listed on 9 Dec were still listed on 10 Dec.

## Checkpoints

| Checkpoint | Time (UTC) | Status |
|---|---|---|
| t0 + 48 h | 2026-12-12T11:12:44Z | interim |
| t0 + 72 h | 2026-12-13T11:12:44Z | final |

Each checkpoint is graded by the first run of the hourly GitHub workflow (`daily.yml`, `scripts/forward-test.ts`) at or after that time. The result is committed to this folder as `grade-48h.json` and `grade-72h.json`.

## Measures, per pool

- **V (volume kept):**
  - Definition: the pool's 24 h volume at the checkpoint divided by its `volume24hUsd` in the snapshot.
  - Checkpoint volume: `volume_usd.h24` from `GET /onchain/networks/solana/pools/multi/{addresses}`.
- **P (price kept):**
  - Definition: the base token's price at the checkpoint divided by its price at t0.
  - Price at t0: the close of the hourly candle that ends at or before t0, i.e. the candle for 10:00–11:00 UTC on 10 Dec, from `GET /onchain/networks/solana/pools/{pool}/ohlcv/hour` with `token=base` and `currency=usd`.
  - Price at the checkpoint: `base_token_price_usd` from the same `pools/multi` call.
- **Listed:** whether the pool's address appears in the index snapshot for the checkpoint's day (`daily/2026-12-12.json`, `daily/2026-12-13.json`). If that file does not exist yet at grading time, `daily/latest.json` is used instead, and the grade file says so.
- **Missing data:**
  - A pool that CoinGecko no longer returns counts as V = 0, and its P is missing.
  - A pool with no price at t0 or at the checkpoint is left out of the P median.
  - Every missing value is counted and listed in the grade file.

## Predictions for the tested group, judged at t0 + 72 h

| | Prediction | Holds if |
|---|---|---|
| **H1** | The volume does not last | median V < 0.10 |
| **H2** | The pools do not stay in the index | at most 7 of the 75 (under 10%) are listed on 13 Dec |
| **H3** | The price does not hold | median P < 0.50, among pools with both prices |

H2 is the easy one, given the churn seen from 9 to 10 Dec. H1 and H3 are the real tests.

Each prediction is reported as **held** or **did not hold**, with its number, on the How sure are we? page, whatever the result. The 48 h grade is shown as interim only.

## What this does not show

New tokens often fade even when their trading is real. So a result where all three predictions hold is consistent with the index's reading, but it does not prove that circular trading caused the fall. A result where they do not hold counts against the index, and it will be shown that way.
