// Checks the map's session filter logic with CURRENT_SESSION = 2026 and = 2027.
// Run: npm run validate-data (runs this too).
import { readFileSync } from "node:fs";
import { buildSessionChips, sessionMatches, sessionGroup } from "../src/lib/sessionFilter.ts";

const flags = JSON.parse(readFileSync(new URL("../src/data/flags.json", import.meta.url), "utf8"));
const config = readFileSync(new URL("../src/config.ts", import.meta.url), "utf8");
const m = config.match(/export const CURRENT_SESSION:[^=]*=\s*"(\d{4})"/);
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };
check(!!m, "src/config.ts must define CURRENT_SESSION");
const configured = m ? m[1] : null;

const labels = (current) => buildSessionChips(flags, current).map((c) => `${c.value}=${c.label}`);

// With CURRENT_SESSION = 2026
let chips = buildSessionChips(flags, "2026");
check(chips.some((c) => c.value === "2026" && c.label === "2026 bills (current)"), "2026 current chip missing (current=2026)");
check(chips.some((c) => c.value === "2027" && c.label === "2027 LSRs (provisional)"), "2027 provisional chip missing (current=2026)");
check(!chips.some((c) => c.value === "prior"), "Prior sessions chip should not appear when no earlier session exists");
check(sessionMatches("2026", "2026", "2026") && !sessionMatches("2027", "2026", "2026"), "default 2026 filter wrong");

// With CURRENT_SESSION = 2027
chips = buildSessionChips(flags, "2027");
check(chips.some((c) => c.value === "2027" && c.label === "2027 bills (current)" ) || chips.some((c) => c.value === "2027" && c.group === "current"), "2027 should be the current-session chip when current=2027");
check(chips.some((c) => c.value === "prior" && c.label === "Prior sessions"), "Prior sessions chip missing when current=2027");
check(!chips.some((c) => c.value === "2026"), "2026 should not have its own chip when current=2027; it belongs under Prior sessions");
const y2026 = flags.filter((f) => f.session === "2026");
check(y2026.length > 0 && y2026.every((f) => sessionGroup(f.session, "2027") === "prior"), "2026 bills should be prior-session when current=2027");
check(y2026.every((f) => sessionMatches(f.session, "prior", "2027")), "Prior sessions chip should include 2026 bills when current=2027");
check(y2026.every((f) => !sessionMatches(f.session, "2027", "2027")), "default (current=2027) should exclude 2026 bills");
const y2027 = flags.filter((f) => f.session === "2027");
check(y2027.every((f) => sessionMatches(f.session, "2027", "2027")), "2027 items should be in the default when current=2027");
check(flags.every((f) => sessionMatches(f.session, "all", "2027")), "All sessions should include everything");

if (errors.length) {
  console.error(errors.map((e) => `✗ session filter: ${e}`).join("\n"));
  process.exit(1);
}
console.log(`✓ session filter logic: CURRENT_SESSION in config = ${configured}; chips with 2026: ${labels("2026").join(", ")}; chips with 2027: ${labels("2027").join(", ")}`);
