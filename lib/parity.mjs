import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.resolve(__dirname, "../data/cities-parity-2026.json");

export function loadDataset() {
  return JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));
}

export function findCity(cities, query) {
  if (!query) return null;
  const q = String(query).trim().toLowerCase();
  return (
    cities.find((c) => c.slug === q) ||
    cities.find((c) => c.name.toLowerCase() === q) ||
    cities.find((c) => c.slug.includes(q) || c.name.toLowerCase().includes(q)) ||
    null
  );
}

export function getRoleMedianUsd(city, role = "tech") {
  const r = String(role || "tech").toLowerCase();
  if (r === "ai" || r === "ml" || r === "ai-ml") return city.aiMedianUsd;
  if (r === "finance" || r === "ib" || r === "consulting") return city.financeMedianUsd;
  return city.techMedianUsd;
}

/**
 * Compute exact purchasing-power & tax-adjusted salary parity between two cities.
 *
 * Formulas:
 * - Gross -> Net take-home (USD): grossUsd * (1 - effectiveTaxPct / 100)
 * - Monthly essential cost (USD): rent1brUsd + livingExclRentUsd
 * - Net lifestyle parity (maintain exact same purchasing-power lifestyle + USD savings ratio):
 *   1) Lifestyle Cost Ratio = to.overallIndex / from.overallIndex
 *   2) Equivalent Net Needed (USD) = fromNetUsd * Lifestyle Cost Ratio
 *   3) Equivalent Gross Needed (USD) = Equivalent Net Needed / (1 - to.effectiveTaxPct / 100)
 */
export function compareCities(fromCity, toCity, annualSalary, options = {}) {
  const { currencyMode = "usd", role = "tech" } = options;
  const salaryNum = Number(annualSalary);
  if (!Number.isFinite(salaryNum) || salaryNum <= 0) {
    throw new Error("Salary must be a positive number");
  }

  const fromGrossUsd =
    currencyMode === "local" ? salaryNum / fromCity.usdRate : salaryNum;
  const fromGrossLocal = fromGrossUsd * fromCity.usdRate;

  const fromNetAnnualUsd = fromGrossUsd * (1 - fromCity.effectiveTaxPct / 100);
  const fromMonthlyNetUsd = fromNetAnnualUsd / 12;
  const fromMonthlyCostUsd = fromCity.rent1brUsd + fromCity.livingExclRentUsd;
  const fromAnnualSavingsUsd = (fromMonthlyNetUsd - fromMonthlyCostUsd) * 12;

  const colRatio = toCity.overallIndex / fromCity.overallIndex;
  const equivalentNetAnnualUsd = fromNetAnnualUsd * colRatio;
  const equivalentGrossAnnualUsd =
    equivalentNetAnnualUsd / (1 - toCity.effectiveTaxPct / 100);
  const equivalentGrossLocal = equivalentGrossAnnualUsd * toCity.usdRate;

  // Compare keeping the SAME USD gross salary vs earning the target city's role median
  const toMonthlyCostUsd = toCity.rent1brUsd + toCity.livingExclRentUsd;
  const toMedianUsd = getRoleMedianUsd(toCity, role);
  const toMedianNetAnnualUsd = toMedianUsd * (1 - toCity.effectiveTaxPct / 100);
  const toMedianAnnualSavingsUsd = toMedianNetAnnualUsd - toMonthlyCostUsd * 12;

  const sameUsdGrossNetAnnual = fromGrossUsd * (1 - toCity.effectiveTaxPct / 100);
  const sameUsdAnnualSavings = sameUsdGrossNetAnnual - toMonthlyCostUsd * 12;

  return {
    role,
    from: {
      slug: fromCity.slug,
      name: fromCity.name,
      country: fromCity.country,
      currency: fromCity.currency,
      grossAnnualUsd: Math.round(fromGrossUsd),
      grossAnnualLocal: Math.round(fromGrossLocal),
      effectiveTaxPct: fromCity.effectiveTaxPct,
      netAnnualUsd: Math.round(fromNetAnnualUsd),
      monthlyCostUsd: fromMonthlyCostUsd,
      annualSavingsUsd: Math.round(fromAnnualSavingsUsd),
      roleMedianUsd: getRoleMedianUsd(fromCity, role),
    },
    to: {
      slug: toCity.slug,
      name: toCity.name,
      country: toCity.country,
      currency: toCity.currency,
      effectiveTaxPct: toCity.effectiveTaxPct,
      zeroIncomeTax: toCity.zeroIncomeTax,
      monthlyCostUsd: toMonthlyCostUsd,
      rent1brUsd: toCity.rent1brUsd,
      livingExclRentUsd: toCity.livingExclRentUsd,
      roleMedianUsd: toMedianUsd,
      roleMedianLocal: Math.round(toMedianUsd * toCity.usdRate),
      roleMedianAnnualSavingsUsd: Math.round(toMedianAnnualSavingsUsd),
      tivrinJobsUrl: toCity.tivrinJobsUrl,
    },
    parity: {
      overallIndexRatio: Number(colRatio.toFixed(3)),
      costDiffPct: Number(((colRatio - 1) * 100).toFixed(1)),
      equivalentGrossAnnualUsd: Math.round(equivalentGrossAnnualUsd),
      equivalentGrossAnnualLocal: Math.round(equivalentGrossLocal),
      equivalentNetAnnualUsd: Math.round(equivalentNetAnnualUsd),
      sameGrossUsdAnnualSavingsUsd: Math.round(sameUsdAnnualSavings),
      savingsDeltaAtSameGrossUsd: Math.round(
        sameUsdAnnualSavings - fromAnnualSavingsUsd
      ),
      savingsDeltaAtTargetMedianUsd: Math.round(
        toMedianAnnualSavingsUsd - fromAnnualSavingsUsd
      ),
    },
    links: {
      relocationCompare: "https://tivrin.com/tools/relocation-compare",
      offerCompare: "https://tivrin.com/tools/offer-compare",
      destinationJobs: toCity.tivrinJobsUrl,
    },
  };
}

export function rankDestinations(cities, options = {}) {
  const { role = "tech", region = null, remoteSalaryUsd = null } = options;
  const filtered = region
    ? cities.filter((c) => c.region.toLowerCase().includes(region.toLowerCase()))
    : cities;

  return filtered
    .map((c) => {
      const grossUsd = remoteSalaryUsd
        ? Number(remoteSalaryUsd)
        : getRoleMedianUsd(c, role);
      const netAnnualUsd = grossUsd * (1 - c.effectiveTaxPct / 100);
      const annualCostUsd = (c.rent1brUsd + c.livingExclRentUsd) * 12;
      const annualSavingsUsd = Math.round(netAnnualUsd - annualCostUsd);
      const savingsRatePct = Number(
        ((annualSavingsUsd / Math.max(netAnnualUsd, 1)) * 100).toFixed(1)
      );
      return {
        slug: c.slug,
        name: c.name,
        country: c.country,
        region: c.region,
        currency: c.currency,
        grossUsd: Math.round(grossUsd),
        effectiveTaxPct: c.effectiveTaxPct,
        zeroIncomeTax: c.zeroIncomeTax,
        overallIndex: c.overallIndex,
        monthlyCostUsd: c.rent1brUsd + c.livingExclRentUsd,
        annualSavingsUsd,
        savingsRatePct,
      };
    })
    .sort((a, b) => b.annualSavingsUsd - a.annualSavingsUsd);
}

export function formatMoney(amount, currency = "USD") {
  const rounded = Math.round(amount).toLocaleString("en-US");
  const symbols = {
    USD: "$",
    CAD: "CA$",
    GBP: "£",
    EUR: "€",
    CHF: "CHF ",
    SEK: "SEK ",
    PLN: "PLN ",
    AED: "AED ",
    SAR: "SAR ",
    QAR: "QAR ",
    SGD: "S$",
    JPY: "¥",
    KRW: "₩",
    HKD: "HK$",
    AUD: "A$",
    INR: "₹",
  };
  return `${symbols[currency] || `${currency} `}${rounded}`;
}
