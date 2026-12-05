---
license: cc-by-4.0
task_categories:
  - tabular-regression
  - other
language:
  - en
pretty_name: Global Relocation & Salary Parity Dataset (2026)
size_categories:
  - n<1K
tags:
  - salaries
  - cost-of-living
  - relocation
  - purchasing-power
  - labor-market
  - tech-careers
  - ai-careers
  - finance-careers
  - tivrin
---

# Global Relocation & Salary Parity Dataset (2026)

Structured open dataset covering **36 global career hubs** across North America (9), Europe (10), Middle East / GCC (4), Asia-Pacific (6), and India (7), normalized to New York City (`colIndex=100`, `rentIndex=100`, `overallIndex=100`).

## Schema (`data/cities-parity-2026.csv` / `.json`)

- `slug`, `name`, `country`, `countryCode`, `region`
- `currency`, `usdRate` (local currency units per 1 USD)
- `colIndex`, `rentIndex`, `overallIndex` (NYC = 100)
- `rent1brUsd`, `livingExclRentUsd` (monthly USD baseline)
- `effectiveTaxPct`, `zeroIncomeTax`
- `techMedianUsd`, `aiMedianUsd`, `financeMedianUsd`
- `tivrinJobsUrl`

## Source & Interactive Calculator

Published by [Tivrin](https://tivrin.com) — interactive browser version at [tivrin.com/tools/relocation-compare](https://tivrin.com/tools/relocation-compare) and total-comp offer breakdown at [tivrin.com/tools/offer-compare](https://tivrin.com/tools/offer-compare).
