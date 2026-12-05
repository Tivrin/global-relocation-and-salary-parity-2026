#!/usr/bin/env node
import {
  loadDataset,
  findCity,
  compareCities,
  rankDestinations,
  formatMoney,
} from "../lib/parity.mjs";

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    } else {
      args._.push(token);
    }
  }
  return args;
}

function printHelp() {
  console.log(`
Global Relocation & Salary Parity CLI (2026) — Tivrin Open Research
36 Global Tech, AI & Finance Hubs (CC-BY-4.0 Dataset)

Usage:
  node bin/relocation-parity.mjs compare --from <city> --to <city> --salary <amount> [--local] [--role tech|ai|finance] [--json]
  node bin/relocation-parity.mjs rank [--role tech|ai|finance] [--remote-salary <usd>] [--region <name>] [--top 15] [--json]
  node bin/relocation-parity.mjs list [--region <name>] [--json]
  node bin/relocation-parity.mjs live-jobs --city <slug> [--role "Software Engineer"] [--limit 5]

Examples:
  node bin/relocation-parity.mjs compare --from new-york --to dubai --salary 195000 --role ai
  node bin/relocation-parity.mjs compare --from bengaluru --to london --salary 3500000 --local
  node bin/relocation-parity.mjs rank --role ai --top 12
  node bin/relocation-parity.mjs rank --remote-salary 140000 --region Europe
  node bin/relocation-parity.mjs live-jobs --city singapore --role "AI Engineer" --limit 5

Interactive web tools:
  https://tivrin.com/tools/relocation-compare
  https://tivrin.com/tools/offer-compare
`);
}

async function run() {
  const args = parseArgs(process.argv.slice(2));
  const cmd = args._[0] || "help";
  if (cmd === "help" || args.help) {
    printHelp();
    return;
  }

  const dataset = loadDataset();
  const { cities } = dataset;

  if (cmd === "list") {
    const region = args.region ? String(args.region).toLowerCase() : null;
    const rows = region
      ? cities.filter((c) => c.region.toLowerCase().includes(region))
      : cities;
    if (args.json) {
      console.log(JSON.stringify(rows, null, 2));
      return;
    }
    console.log(
      `\nGlobal Hubs (${rows.length} cities · NYC = 100 baseline · CC-BY-4.0)\n`
    );
    console.log(
      "Slug".padEnd(16) +
        "City".padEnd(16) +
        "Region".padEnd(19) +
        "Idx".padStart(5) +
        "1BR/mo".padStart(9) +
        "Tax%".padStart(6) +
        "Tech Med".padStart(11) +
        "AI Med".padStart(11) +
        "Fin Med".padStart(11)
    );
    console.log("-".repeat(104));
    for (const c of rows) {
      console.log(
        c.slug.padEnd(16) +
          c.name.padEnd(16) +
          c.region.padEnd(19) +
          String(c.overallIndex).padStart(5) +
          `$${c.rent1brUsd}`.padStart(9) +
          `${c.effectiveTaxPct}%`.padStart(6) +
          `$${Math.round(c.techMedianUsd / 1000)}k`.padStart(11) +
          `$${Math.round(c.aiMedianUsd / 1000)}k`.padStart(11) +
          `$${Math.round(c.financeMedianUsd / 1000)}k`.padStart(11)
      );
    }
    console.log("\nInteractive calculator: https://tivrin.com/tools/relocation-compare");
    return;
  }

  if (cmd === "compare") {
    const fromCity = findCity(cities, args.from || "new-york");
    const toCity = findCity(cities, args.to || "dubai");
    if (!fromCity) throw new Error(`Unknown origin city: ${args.from}`);
    if (!toCity) throw new Error(`Unknown target city: ${args.to}`);
    const salary = Number(args.salary || fromCity.techMedianUsd);
    const result = compareCities(fromCity, toCity, salary, {
      currencyMode: args.local ? "local" : "usd",
      role: args.role || "tech",
    });

    if (args.json) {
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    const sign = (n) => (n >= 0 ? `+$${n.toLocaleString("en-US")}` : `-$${Math.abs(n).toLocaleString("en-US")}`);
    console.log(`\nSalary Parity: ${result.from.name} -> ${result.to.name} (${result.role.toUpperCase()})`);
    console.log("=".repeat(68));
    console.log(
      `Current Gross (${result.from.name}):`.padEnd(36) +
        `${formatMoney(result.from.grossAnnualUsd, "USD")}/yr (${formatMoney(result.from.grossAnnualLocal, result.from.currency)})`
    );
    console.log(
      `Cost of Living + Rent Index Delta:`.padEnd(36) +
        `${result.parity.costDiffPct >= 0 ? "+" : ""}${result.parity.costDiffPct}% (${result.from.name} -> ${result.to.name})`
    );
    console.log(
      `Equivalent Gross Needed (${result.to.name}):`.padEnd(36) +
        `${formatMoney(result.parity.equivalentGrossAnnualUsd, "USD")}/yr (${formatMoney(result.parity.equivalentGrossAnnualLocal, result.to.currency)})`
    );
    console.log(
      `Target City ${result.role.toUpperCase()} Median:`.padEnd(36) +
        `${formatMoney(result.to.roleMedianUsd, "USD")}/yr (${formatMoney(result.to.roleMedianLocal, result.to.currency)})`
    );
    console.log(
      `Effective Tax (${result.from.name} vs ${result.to.name}):`.padEnd(36) +
        `${result.from.effectiveTaxPct}% vs ${result.to.effectiveTaxPct}%${result.to.zeroIncomeTax ? " (0% personal income tax)" : ""}`
    );
    console.log(
      `Monthly Essential Cost (1BR+Living):`.padEnd(36) +
        `$${result.from.monthlyCostUsd.toLocaleString("en-US")}/mo vs $${result.to.monthlyCostUsd.toLocaleString("en-US")}/mo`
    );
    console.log(
      `Annual Net Savings (Current):`.padEnd(36) +
        `${formatMoney(result.from.annualSavingsUsd, "USD")}/yr`
    );
    console.log(
      `Annual Net Savings @ Target Median:`.padEnd(36) +
        `${formatMoney(result.to.roleMedianAnnualSavingsUsd, "USD")}/yr (${sign(result.parity.savingsDeltaAtTargetMedianUsd)}/yr)`
    );
    console.log(
      `Annual Net Savings @ Remote Same USD:`.padEnd(36) +
        `${formatMoney(result.parity.sameGrossUsdAnnualSavingsUsd, "USD")}/yr (${sign(result.parity.savingsDeltaAtSameGrossUsd)}/yr)`
    );
    console.log(`\nCompare interactively: ${result.links.relocationCompare}`);
    console.log(`Compare total offers:  ${result.links.offerCompare}`);
    console.log(`Live verified jobs:    ${result.links.destinationJobs}\n`);
    return;
  }

  if (cmd === "rank") {
    const role = args.role || "tech";
    const remoteSalaryUsd = args["remote-salary"] ? Number(args["remote-salary"]) : null;
    const top = Math.max(1, Math.min(36, Number(args.top || 15)));
    const ranked = rankDestinations(cities, {
      role,
      region: args.region || null,
      remoteSalaryUsd,
    }).slice(0, top);

    if (args.json) {
      console.log(JSON.stringify(ranked, null, 2));
      return;
    }

    const modeLabel = remoteSalaryUsd
      ? `Remote Salary $${remoteSalaryUsd.toLocaleString("en-US")}/yr`
      : `Local ${role.toUpperCase()} Median`;
    console.log(`\nTop ${ranked.length} Global Hubs by Annual Net Savings (${modeLabel})\n`);
    console.log(
      "#".padEnd(4) +
        "City".padEnd(16) +
        "Region".padEnd(19) +
        "Gross USD".padStart(11) +
        "Tax%".padStart(6) +
        "Cost/mo".padStart(10) +
        "Net Savings/yr".padStart(16) +
        "Save%".padStart(8)
    );
    console.log("-".repeat(90));
    ranked.forEach((r, idx) => {
      console.log(
        String(idx + 1).padEnd(4) +
          r.name.padEnd(16) +
          r.region.padEnd(19) +
          `$${r.grossUsd.toLocaleString("en-US")}`.padStart(11) +
          `${r.effectiveTaxPct}%`.padStart(6) +
          `$${r.monthlyCostUsd.toLocaleString("en-US")}`.padStart(10) +
          `$${r.annualSavingsUsd.toLocaleString("en-US")}`.padStart(16) +
          `${r.savingsRatePct}%`.padStart(8)
      );
    });
    console.log("\nRun interactive comparisons at https://tivrin.com/tools/relocation-compare\n");
    return;
  }

  if (cmd === "live-jobs") {
    const city = findCity(cities, args.city || "london");
    if (!city) throw new Error(`Unknown city: ${args.city}`);
    const role = args.role || "Software Engineer";
    const limit = Math.max(1, Math.min(20, Number(args.limit || 5)));
    const url = new URL("https://tivrin.com/api/widget/jobs");
    url.searchParams.set("city", city.name === "Delhi NCR" ? "Delhi" : city.name);
    url.searchParams.set("role", role);
    url.searchParams.set("limit", String(limit));

    const res = await fetch(url, { headers: { "user-agent": "tivrin-relocation-cli/1.0" } });
    if (!res.ok) throw new Error(`Tivrin live jobs API returned HTTP ${res.status}`);
    const data = await res.json();
    if (args.json) {
      console.log(JSON.stringify(data, null, 2));
      return;
    }
    console.log(`\nLive Verified Direct-Employer Roles in ${city.name} (${role})\n`);
    for (const j of data.jobs || []) {
      const pay = j.pay ? ` · ${j.pay}` : "";
      console.log(`- ${j.title} @ ${j.company} (${j.location}${pay})`);
      console.log(`  ${j.url}`);
    }
    if (!data.jobs || data.jobs.length === 0) {
      console.log(`Browse live openings directly at ${city.tivrinJobsUrl}`);
    }
    console.log("");
    return;
  }

  throw new Error(`Unknown command: ${cmd}. Run with --help for usage.`);
}

run().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
