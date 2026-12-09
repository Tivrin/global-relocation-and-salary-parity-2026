<div align="center">

<a href="https://tivrin.com/tools/relocation-compare">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/tivrin/.github/main/profile/assets/tivrin-logo-white-2400.png" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/tivrin/.github/main/profile/assets/tivrin-logo-2400.png" />
    <img alt="Tivrin Global Relocation & Salary Parity 2026" src="https://raw.githubusercontent.com/tivrin/.github/main/profile/assets/tivrin-logo-on-ink-2400.png" width="220" />
  </picture>
</a>

# Global Relocation & Salary Parity Dataset + CLI (2026)

**Open CC-BY-4.0 dataset and zero-dependency Node.js CLI comparing purchasing-power-adjusted Tech, AI/ML, and Finance salaries, 1BR city-center housing, and effective tax rates across 36 global career hubs.**

Maintained by [**Tivrin**](https://tivrin.com) (**500,000+ verified direct-employer roles across 34,000+ employers in 28 global markets**) in exact 1:1 schema parity with the live interactive [**Relocation & Salary Parity Calculator**](https://tivrin.com/tools/relocation-compare) and [**Global Offer Compare**](https://tivrin.com/tools/offer-compare).

<p>
  <a href="https://github.com/Tivrin/global-relocation-and-salary-parity-2026/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Tivrin/global-relocation-and-salary-parity-2026/ci.yml?label=CI%20Validation&style=for-the-badge" alt="CI Status" /></a>
  <a href="https://tivrin.com/tools/relocation-compare"><img src="https://img.shields.io/badge/Interactive_Tool-Relocation_Compare-111111?style=for-the-badge&logo=safari&logoColor=FACC15" alt="Relocation Compare" /></a>
  <a href="https://tivrin.com/tools/offer-compare"><img src="https://img.shields.io/badge/Compare_Offers-Offer_Compare-111111?style=for-the-badge&logo=safari&logoColor=FACC15" alt="Offer Compare" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/Data_License-CC--BY--4.0-16a34a?style=for-the-badge" alt="CC-BY-4.0 License" /></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Global_Hubs-36_Cities-2563eb?style=flat-square" alt="36 Cities" />
  <img src="https://img.shields.io/badge/Baseline-New_York_%3D_100-111111?style=flat-square" alt="New York = 100 Baseline" />
  <img src="https://img.shields.io/badge/Formats-JSON_%7C_CSV_%7C_CLI-16a34a?style=flat-square" alt="JSON CSV CLI" />
</p>

</div>

---

## What's Inside

| File | Description | License |
| :--- | :--- | :---: |
| [`data/cities-parity-2026.json`](data/cities-parity-2026.json) | Complete 36-city JSON dataset (`colIndex`, `rentIndex`, `overallIndex`, 1BR rent, living baseline, effective tax, zero-tax flag, Tech/AI/Finance medians, FX rates) | CC-BY-4.0 |
| [`data/cities-parity-2026.csv`](data/cities-parity-2026.csv) | Flat RFC-4180 CSV generated 1:1 from JSON — ready for Pandas, Polars, DuckDB, R, and Google Sheets | CC-BY-4.0 |
| [`bin/relocation-parity.mjs`](bin/relocation-parity.mjs) | Zero-dependency Node.js 20+ CLI (`compare`, `rank`, `list`, `live-jobs`, `--json`) | MIT |
| [`lib/parity.mjs`](lib/parity.mjs) | Importable ESM calculation engine for purchasing-power & tax-adjusted salary equivalence | MIT |
| [`DATASET_CARD.md`](DATASET_CARD.md) & [`dataset-metadata.json`](dataset-metadata.json) | Hugging Face Hub & Kaggle dataset metadata manifests | CC-BY-4.0 |

---

## Quick Start — Zero-Dependency CLI (10 Seconds)

Requires Node.js 20+ (zero `npm install` needed):

```bash
git clone https://github.com/Tivrin/global-relocation-and-salary-parity-2026.git
cd global-relocation-and-salary-parity-2026

# 1. Compare New York ($195,000 AI role) vs Dubai
node bin/relocation-parity.mjs compare --from new-york --to dubai --salary 195000 --role ai

# 2. Compare a local-currency offer (Bengaluru ₹35,00,000) vs London
node bin/relocation-parity.mjs compare --from bengaluru --to london --salary 3500000 --local

# 3. Rank top 15 global hubs by net annual savings for AI/ML engineers
node bin/relocation-parity.mjs rank --role ai --top 15

# 4. Rank European hubs on a $140,000 remote USD salary
node bin/relocation-parity.mjs rank --remote-salary 140000 --region Europe

# 5. Query live direct-employer jobs in your target city via Tivrin Public API
node bin/relocation-parity.mjs live-jobs --city singapore --role "Software Engineer" --limit 5

# 6. Machine-readable JSON output for scripts & notebooks
node bin/relocation-parity.mjs compare --from london --to zurich --salary 118000 --json
```

Prefer an instant browser UI with shareable comparison cards? Open [**tivrin.com/tools/relocation-compare**](https://tivrin.com/tools/relocation-compare) or compare multi-component equity + bonus packages in [**tivrin.com/tools/offer-compare**](https://tivrin.com/tools/offer-compare).

---

## 36 Global Hubs Snapshot (NYC = 100 Baseline)

| Hub | Region | Currency | Overall Idx | 1BR Rent / mo | Eff. Tax | Tech Median (USD) | AI Median (USD) | Finance Median (USD) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **San Francisco** (`san-francisco`) | North America | USD | 99 | $3,650 | 33% | $215,000 | $265,000 | $175,000 |
| **New York** (`new-york`) | North America | USD | **100** | $3,950 | 32% | $195,000 | $235,000 | $185,000 |
| **Seattle** (`seattle`) | North America | USD | 82 | $2,650 | 24% | $190,000 | $230,000 | $145,000 |
| **Austin** (`austin`) | North America | USD | 68 | $2,050 | 23% | $160,000 | $190,000 | $130,000 |
| **Boston** (`boston`) | North America | USD | 87 | $3,050 | 29% | $175,000 | $210,000 | $160,000 |
| **Los Angeles** (`los-angeles`) | North America | USD | 83 | $2,850 | 32% | $172,000 | $205,000 | $150,000 |
| **Chicago** (`chicago`) | North America | USD | 73 | $2,350 | 28% | $152,000 | $180,000 | $148,000 |
| **Toronto** (`toronto`) | North America | CAD | 64 | $1,950 | 31% | $112,000 | $134,000 | $102,000 |
| **Vancouver** (`vancouver`) | North America | CAD | 67 | $2,100 | 30% | $108,000 | $128,000 | $96,000 |
| **Zurich** (`zurich`) | Europe | CHF | 97 | $3,000 | 23% | $162,000 | $192,000 | $174,000 |
| **London** (`london`) | Europe | GBP | 79 | $2,850 | 33% | $118,000 | $145,000 | $132,000 |
| **Dublin** (`dublin`) | Europe | EUR | 74 | $2,500 | 34% | $106,000 | $128,000 | $98,000 |
| **Amsterdam** (`amsterdam`) | Europe | EUR | 70 | $2,300 | 36% | $104,000 | $124,000 | $98,000 |
| **Munich** (`munich`) | Europe | EUR | 64 | $1,950 | 40% | $102,000 | $122,000 | $96,000 |
| **Berlin** (`berlin`) | Europe | EUR | 57 | $1,650 | 39% | $94,000 | $112,000 | $88,000 |
| **Paris** (`paris`) | Europe | EUR | 63 | $1,820 | 36% | $88,000 | $108,000 | $94,000 |
| **Stockholm** (`stockholm`) | Europe | SEK | 59 | $1,580 | 35% | $84,000 | $100,000 | $82,000 |
| **Madrid** (`madrid`) | Europe | EUR | 49 | $1,450 | 30% | $66,000 | $80,000 | $68,000 |
| **Warsaw** (`warsaw`) | Europe | PLN | 41 | $1,120 | 26% | $62,000 | $75,000 | $56,000 |
| **Dubai** (`dubai`) | Middle East / GCC | AED | 63 | $2,250 | **0%** | $96,000 | $118,000 | $104,000 |
| **Abu Dhabi** (`abu-dhabi`) | Middle East / GCC | AED | 56 | $1,850 | **0%** | $90,000 | $110,000 | $98,000 |
| **Riyadh** (`riyadh`) | Middle East / GCC | SAR | 45 | $1,350 | **0%** | $88,000 | $108,000 | $94,000 |
| **Doha** (`doha`) | Middle East / GCC | QAR | 54 | $1,800 | **0%** | $86,000 | $104,000 | $92,000 |
| **Singapore** (`singapore`) | Asia-Pacific | SGD | 81 | $2,950 | 14% | $112,000 | $136,000 | $118,000 |
| **Hong Kong** (`hong-kong`) | Asia-Pacific | HKD | 77 | $2,750 | 15% | $104,000 | $126,000 | $122,000 |
| **Sydney** (`sydney`) | Asia-Pacific | AUD | 71 | $2,350 | 32% | $106,000 | $126,000 | $104,000 |
| **Melbourne** (`melbourne`) | Asia-Pacific | AUD | 62 | $1,820 | 32% | $98,000 | $116,000 | $96,000 |
| **Tokyo** (`tokyo`) | Asia-Pacific | JPY | 48 | $1,280 | 31% | $74,000 | $92,000 | $78,000 |
| **Seoul** (`seoul`) | Asia-Pacific | KRW | 48 | $1,180 | 26% | $72,000 | $88,000 | $74,000 |
| **Bengaluru** (`bengaluru`) | India | INR | 21 | $520 | 23% | $32,000 | $42,000 | $24,000 |
| **Mumbai** (`mumbai`) | India | INR | 25 | $720 | 23% | $28,000 | $36,000 | $28,000 |
| **Delhi NCR** (`delhi-ncr`) | India | INR | 20 | $480 | 22% | $29,000 | $38,000 | $25,000 |
| **Hyderabad** (`hyderabad`) | India | INR | 19 | $440 | 22% | $27,000 | $35,000 | $21,000 |
| **Pune** (`pune`) | India | INR | 18 | $410 | 21% | $25,000 | $32,000 | $20,000 |
| **Chennai** (`chennai`) | India | INR | 17 | $370 | 21% | $24,000 | $30,000 | $19,000 |
| **Kolkata** (`kolkata`) | India | INR | 16 | $320 | 20% | $20,000 | $26,000 | $17,000 |

---

## Load Directly in Python (Pandas / DuckDB)

```python
import pandas as pd

url = "https://raw.githubusercontent.com/Tivrin/global-relocation-and-salary-parity-2026/main/data/cities-parity-2026.csv"
df = pd.read_csv(url)

df["net_ai_usd"] = df["aiMedianUsd"] * (1 - df["effectiveTaxPct"] / 100)
df["annual_cost_usd"] = (df["rent1brUsd"] + df["livingExclRentUsd"]) * 12
df["annual_savings_usd"] = df["net_ai_usd"] - df["annual_cost_usd"]

print(df.sort_values("annual_savings_usd", ascending=False)[
    ["name", "region", "aiMedianUsd", "effectiveTaxPct", "annual_savings_usd"]
].head(10))
```

---

## Methodology & Notes

- **Baseline Normalization:** `new-york` is anchored at `colIndex: 100`, `rentIndex: 100`, and `overallIndex: 100`.
- **Housing & Living Costs:** `rent1brUsd` reflects a typical 1-bedroom city-center apartment; `livingExclRentUsd` reflects single-professional monthly essentials (groceries, transit, utilities, healthcare/insurance baseline).
- **Tax Model:** `effectiveTaxPct` represents an illustrative mid-career single-filer effective income + mandatory social/payroll rate. GCC hubs (`dubai`, `abu-dhabi`, `riyadh`, `doha`) have `zeroIncomeTax: true` (`0%`).
- **Role Benchmarks:** Mid-career gross USD-equivalent medians across Software Engineering (`techMedianUsd`), AI/ML Engineering (`aiMedianUsd`), and Finance/Banking/FP&A (`financeMedianUsd`). Pair with Tivrin's live stated-pay API (`https://tivrin.com/api/public/salary-benchmarks`) or [`Tivrin/global-salary-benchmarks-2026`](https://github.com/Tivrin/global-salary-benchmarks-2026) for real-time employer-stated postings.

---

## Built by Tivrin

- **Interactive Calculators:** [Relocation & Salary Parity](https://tivrin.com/tools/relocation-compare) · [Global Offer Compare](https://tivrin.com/tools/offer-compare) · [Salary Hike Calculator](https://tivrin.com/tools/salary-hike) · [Notice Period Buyout](https://tivrin.com/tools/notice-period)
- **Apply in 1 Click Everywhere:** [AI Job Copilot Extension (Chrome, Edge, Firefox & Opera)](https://tivrin.com/extension) · [Download Desktop & Mobile Apps](https://tivrin.com/download)
- **Live Open Data & AI Ecosystem:** [2026 Hiring Pulse Report](https://tivrin.com/reports/hiring-pulse-2026) · [Global Salary Benchmarks 2026](https://github.com/Tivrin/global-salary-benchmarks-2026) · [Public Zero-Auth MCP](https://tivrin.com/mcp/public) · [Tivrin MCP Server](https://github.com/Tivrin/tivrin-mcp-server) · [OpenAPI 3.1 Spec](https://tivrin.com/openapi.json) · [Developer Portal](https://tivrin.github.io/)

Dataset licensed under **CC-BY-4.0** · CLI & code licensed under **MIT** © 2026 [Tivrin](https://tivrin.com)


## Tivrin Live Tools & Feeds (`500,000+` Verified Roles · `28` Markets)

- **100%-Remote Global Jobs XML Feed (`10,700+` roles):** [`https://tivrin.com/feeds/generic-remote.xml`](https://tivrin.com/feeds/generic-remote.xml)
- **Global Visa Sponsor & Eligibility Checker:** [tivrin.com/tools/visa-checker](https://tivrin.com/tools/visa-checker)
- **ATS Resume vs JD Match:** [tivrin.com/tools/jd-match](https://tivrin.com/tools/jd-match)
- **ATS Resume Score:** [tivrin.com/tools/resume-score](https://tivrin.com/tools/resume-score)
- **MCP Server (`tivrin-mcp-server 1.3.1`, 9 Tools):** [Connector Docs](https://tivrin.com/connector) (`npx -y github:Tivrin/tivrin-mcp-server` or `https://tivrin.com/mcp/public`)
