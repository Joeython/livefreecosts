// Checks src/data/*.json for mistakes before a build. Run: npm run validate-data
import { readFileSync } from "node:fs";

const load = (p) => JSON.parse(readFileSync(new URL(`../src/data/${p}`, import.meta.url), "utf8"));
const flags = load("flags.json");
const people = load("legislators.json");
const towns = load("towns.json");
const errors = [];
const err = (m) => errors.push(m);

const CRIT = ["tax", "reg"];
const OUTCOMES = ["killed", "signed", "vetoed", "override", "interim-study", "unconfirmed", "lsr-filed", "other"];
const COUNTIES = ["Belknap", "Carroll", "Cheshire", "Coos", "Grafton", "Hillsborough", "Merrimack", "Rockingham", "Strafford", "Sullivan"];
const ids = new Set();
const pids = new Set(people.map((p) => p.id));

for (const p of people) {
  for (const k of ["id", "last", "first", "honor", "party", "chamber", "district", "towns", "pageUrl"])
    if (typeof p[k] !== "string" || !p[k]) err(`legislator ${p.id}: missing ${k}`);
  for (const k of ["y2026", "y2027"])
    if (!(p[k] === null || (Number.isInteger(p[k]) && p[k] >= 0))) err(`legislator ${p.id}: ${k} must be a whole number or null`);
  if (!["House", "Senate"].includes(p.chamber)) err(`legislator ${p.id}: chamber must be House or Senate`);
}
if (pids.size !== people.length) err("legislators.json has duplicate ids");

for (const f of flags) {
  const at = `flag ${f.id}`;
  if (ids.has(f.id)) err(`${at}: duplicate id`);
  ids.add(f.id);
  for (const k of ["id", "num", "title", "town", "county", "fiscal", "status", "textUrl", "statusUrl"])
    if (typeof f[k] !== "string" || !f[k]) err(`${at}: missing ${k}`);
  if (!["2026", "2027"].includes(f.session)) err(`${at}: session must be "2026" or "2027"`);
  if (typeof f.provisional !== "boolean") err(`${at}: provisional must be true or false`);
  if (!COUNTIES.includes(f.county)) err(`${at}: unknown county ${f.county}`);
  if (!towns[f.town]) err(`${at}: town "${f.town}" has no point in towns.json`);
  if (!Array.isArray(f.criteria) || !f.criteria.length || f.criteria.some((c) => !CRIT.includes(c))) err(`${at}: criteria must list "tax" and/or "reg"`);
  if (!["active", "signed", "failed"].includes(f.billStatus)) err(`${at}: billStatus must be "active", "signed" or "failed"`);
  if ("statusNote" in f && (typeof f.statusNote !== "string" || !f.statusNote)) err(`${at}: statusNote must be a non-empty string`);
  if (!OUTCOMES.includes(f.outcome)) err(`${at}: outcome must be one of ${OUTCOMES.join(", ")}`);
  if (!Array.isArray(f.evidence) || !f.evidence.length) err(`${at}: at least one evidence quote is required`);
  for (const e of f.evidence || []) if (!e.q || !e.src) err(`${at}: each evidence item needs q and src`);
  const primes = (f.sponsors || []).filter((s) => s.role === "prime");
  if (primes.length !== 1) err(`${at}: exactly one prime sponsor is required`);
  for (const s of f.sponsors || []) {
    if (!pids.has(s.id)) err(`${at}: sponsor ${s.id} is not in legislators.json`);
    if (!["prime", "co"].includes(s.role)) err(`${at}: sponsor role must be prime or co`);
  }
  if (f.provisional && f.sponsors.some((s) => s.role === "co")) err(`${at}: provisional LSRs list a prime sponsor only`);
}
for (const p of people)
  if (!flags.some((f) => f.sponsors.some((s) => s.id === p.id))) console.warn(`note: legislator ${p.id} (${p.last}) is on no flag`);

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join("\n"));
  process.exit(1);
}
console.log(`✓ ${flags.length} flags, ${people.length} legislators, ${Object.keys(towns).length} town points: OK`);
