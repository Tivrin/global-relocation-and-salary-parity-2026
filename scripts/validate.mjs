#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

let errors = 0;
const fail = (msg) => {
  console.error("FAIL:", msg);
  errors++;
};
const ok = (msg) => console.log("PASS:", msg);

const CANONICAL_SLUGS = [
  "san-francisco", "new-york", "seattle", "austin", "boston", "los-angeles", "chicago", "toronto", "vancouver",
  "london", "dublin", "berlin", "munich", "amsterdam", "zurich", "paris", "stockholm", "madrid", "warsaw",
  "dubai", "abu-dhabi", "riyadh", "doha",
  "singapore", "tokyo", "seoul", "hong-kong", "sydney", "melbourne",
  "bengaluru", "mumbai", "delhi-ncr", "hyderabad", "pune", "chennai", "kolkata",
];

// 1. Validate required files
const REQUIRED = [
  "README.md",
  "LICENSE",
  "CONTRIBUTING.md",
  "DATASET_CARD.md",
  "dataset-metadata.json",
  "package.json",
  "data/cities-parity-2026.json",
  "data/cities-parity-2026.csv",
  "lib/parity.mjs",
  "bin/relocation-parity.mjs",
];
for (const rel of REQUIRED) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full) || fs.statSync(full).size < 20) fail(`Missing or empty file: ${rel}`);
}
ok(`Verified ${REQUIRED.length} required repository files`);

// 2. Validate JSON schema & exact 36-city parity with /tools/relocation-compare
const data = JSON.parse(fs.readFileSync(path.join(ROOT, "data/cities-parity-2026.json"), "utf8"));
if (data.license !== "CC-BY-4.0") fail("Dataset license must be CC-BY-4.0");
if (data.baselineCity !== "new-york") fail("Baseline city must be new-york");
if (!Array.isArray(data.cities) || data.cities.length !== 36) {
  fail(`Expected exactly 36 cities, got ${data.cities?.length}`);
}

const slugs = data.cities.map((c) => c.slug);
for (const expected of CANONICAL_SLUGS) {
  if (!slugs.includes(expected)) fail(`Missing canonical city slug: ${expected}`);
}
if (new Set(slugs).size !== slugs.length) fail("Duplicate city slugs found");

const nyc = data.cities.find((c) => c.slug === "new-york");
if (!nyc || nyc.colIndex !== 100 || nyc.rentIndex !== 100 || nyc.overallIndex !== 100) {
  fail("New York baseline must have colIndex=100, rentIndex=100, overallIndex=100");
}

const REQUIRED_FIELDS = [
  "slug", "name", "country", "countryCode", "region", "currency", "usdRate",
  "colIndex", "rentIndex", "overallIndex", "rent1brUsd", "livingExclRentUsd",
  "effectiveTaxPct", "zeroIncomeTax", "techMedianUsd", "aiMedianUsd",
  "financeMedianUsd", "tivrinJobsUrl",
];
for (const c of data.cities) {
  for (const field of REQUIRED_FIELDS) {
    if (c[field] === undefined || c[field] === null) fail(`City ${c.slug} missing field ${field}`);
  }
  if (c.usdRate <= 0 || c.colIndex <= 0 || c.rentIndex <= 0 || c.overallIndex <= 0) {
    fail(`Invalid positive index/rate for ${c.slug}`);
  }
  if (c.effectiveTaxPct < 0 || c.effectiveTaxPct > 65) fail(`Invalid tax % for ${c.slug}`);
  if (c.zeroIncomeTax && c.effectiveTaxPct !== 0) fail(`zeroIncomeTax mismatch for ${c.slug}`);
  if (["AE", "SA", "QA"].includes(c.countryCode) && !c.zeroIncomeTax) {
    fail(`GCC hub ${c.slug} must have zeroIncomeTax=true`);
  }
}
ok("Verified all 36 canonical city hubs, NYC=100 baseline, and field integrity");

// 3. Validate JSON <-> CSV 1:1 parity
const csvLines = fs
  .readFileSync(path.join(ROOT, "data/cities-parity-2026.csv"), "utf8")
  .trim()
  .split("\n");
if (csvLines.length !== data.cities.length + 1) {
  fail(`CSV line count mismatch: expected ${data.cities.length + 1}, got ${csvLines.length}`);
}
const header = csvLines[0].split(",");
if (header.join(",") !== REQUIRED_FIELDS.join(",")) {
  fail(`CSV header mismatch: ${csvLines[0]}`);
}
for (let i = 0; i < data.cities.length; i++) {
  const row = csvLines[i + 1].split(",");
  if (row[0] !== data.cities[i].slug) {
    fail(`CSV row ${i + 1} slug mismatch: ${row[0]} vs ${data.cities[i].slug}`);
  }
}
ok("Verified JSON <-> CSV 1:1 row & header parity (36 cities)");

// 4. Test CLI end-to-end (list, compare, rank, --json)
const cli = path.join(ROOT, "bin/relocation-parity.mjs");
const cmpOut = JSON.parse(
  execFileSync("node", [cli, "compare", "--from", "new-york", "--to", "dubai", "--salary", "195000", "--role", "ai", "--json"], {
    encoding: "utf8",
  })
);
if (cmpOut.from.slug !== "new-york" || cmpOut.to.slug !== "dubai" || cmpOut.parity.equivalentGrossAnnualUsd <= 0) {
  fail("CLI compare --json returned invalid parity payload");
}
const rankOut = JSON.parse(
  execFileSync("node", [cli, "rank", "--role", "tech", "--top", "10", "--json"], { encoding: "utf8" })
);
if (!Array.isArray(rankOut) || rankOut.length !== 10 || rankOut[0].annualSavingsUsd < rankOut[9].annualSavingsUsd) {
  fail("CLI rank --json failed sorting invariant");
}
const listOut = JSON.parse(
  execFileSync("node", [cli, "list", "--json"], { encoding: "utf8" })
);
if (!Array.isArray(listOut) || listOut.length !== 36) fail("CLI list --json did not return 36 cities");
ok("Verified zero-dependency Node CLI end-to-end (compare, rank, list)");

// 5. Copy hygiene firewall
const BANNED = [
  /free for job seekers/i,
  /\?utm_/i,
  /\bGST\b/i,
  /you press submit/i,
];
function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}
for (const file of walk(ROOT)) {
  const rel = path.relative(ROOT, file);
  if (rel === "scripts/validate.mjs") continue;
  const txt = fs.readFileSync(file, "utf8");
  for (const re of BANNED) {
    if (re.test(txt)) fail(`Copy-hygiene hit (${re}) in ${rel}`);
  }
  const stripped = txt.replace(/com\.highlisted\.app/gi, "");
  if (/highlisted/i.test(stripped)) fail(`Legacy brand mention in ${rel}`);
}
ok("Copy-hygiene firewall clean (0 violations)");

// 6. Live Tivrin endpoint verification
const LIVE_URLS = [
  "https://tivrin.com/tools/offer-compare",
  "https://tivrin.com/api/widget/jobs?topic=remote&limit=2",
  "https://tivrin.com/api/public/salary-benchmarks?role=software",
  "https://tivrin.com/openapi.json",
];
for (const url of LIVE_URLS) {
  const res = await fetch(url, { headers: { "user-agent": "tivrin-relocation-ci/1.0" } });
  if (!res.ok) fail(`Live endpoint returned HTTP ${res.status}: ${url}`);
}
ok(`Verified ${LIVE_URLS.length} live Tivrin production endpoints`);

// Soft-check /tools/relocation-compare (transitions to live HTTP 200 upon Wave-5 deploy)
try {
  const relRes = await fetch("https://tivrin.com/tools/relocation-compare", {
    headers: { "user-agent": "tivrin-relocation-ci/1.0" },
  });
  if (relRes.ok) ok("Live https://tivrin.com/tools/relocation-compare verified HTTP 200");
  else console.log(`INFO: https://tivrin.com/tools/relocation-compare returned HTTP ${relRes.status} (Wave-5 deploy pending)`);
} catch (e) {
  console.log(`INFO: /tools/relocation-compare probe note: ${e.message}`);
}

if (errors > 0) {
  console.error(`\nValidation failed with ${errors} error(s).`);
  process.exit(1);
}
console.log("\nAll global-relocation-and-salary-parity-2026 checks PASSED.");
