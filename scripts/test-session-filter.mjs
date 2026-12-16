// Checks the map's session filter logic with CURRENT_SESSION = 2026 and = 2027.
// Run: npm run validate-data (runs this too).
import { readFileSync } from "node:fs";
import {
  buildSessionChips,
  sessionMatches,
  sessionGroup,
  defaultMapFilter,
  historicalMapFilter,
  mapVisible,
  countShownText,
  nextSession,
  normalizeSessionParam,
  validMapSessions,
  defaultViewSentence,
  sessionEyebrow,
  sessionCountParts,
  provisionalLegend,
  formerLsrLabel,
} from "../src/lib/sessionFilter.ts";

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
// Dec 15, 2026: two 2027 LSRs are now numbered bills, so the 2027 chip reads "2027 bills" unless every 2027 item is provisional.
const allProv2027 = flags.filter((f) => f.session === "2027").every((f) => f.provisional);
const later2027Label = allProv2027 ? "2027 LSRs (provisional)" : "2027 bills";
check(chips.some((c) => c.value === "2027" && c.label === later2027Label), `2027 chip missing or mislabelled (current=2026): expected "${later2027Label}"`);
check(!chips.some((c) => c.value === "prior"), "Prior sessions chip should not appear when no earlier session exists");
check(sessionMatches("2026", "2026", "2026") && !sessionMatches("2027", "2026", "2026"), "default 2026 filter wrong");

// With CURRENT_SESSION = 2027
chips = buildSessionChips(flags, "2027");
check(chips.some((c) => c.value === "2027" && c.label === "2027 bills (current)" ) || chips.some((c) => c.value === "2027" && c.group === "current"), "2027 should be the current-session chip when current=2027");
check(chips.some((c) => c.value === "prior" && c.label === "2026 bills (prior session)"), `prior-session chip should read "2026 bills (prior session)" when current=2027 (${labels("2027").join(", ")})`);
const y27 = flags.filter((f) => f.session === "2027");
const noun2027 = y27.every((f) => f.provisional) ? "2027 LSRs" : y27.some((f) => f.provisional) ? "2027 bills + LSRs" : "2027 bills";
check(chips.some((c) => c.value === "2027" && c.label === `${noun2027} (current)`), `current chip should read "${noun2027} (current)" (${labels("2027").join(", ")})`);
check(buildSessionChips([...flags, { session: "2025", provisional: false }], "2027").some((c) => c.value === "prior" && c.label === "Prior sessions"), "several earlier sessions should share one \"Prior sessions\" chip");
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

// ---------- The January 1 flip: CURRENT_SESSION = 2027, with a synthetic numbered 2027 bill ----------
{
  const C = "2027";
  // Synthetic fixture only (not real data): one numbered 2027 bill that started as LSR 2027-9001, plus a failed 2027 item.
  const synth = [
    { id: "2027-9001", lsr: "2027-9001", session: "2027", provisional: false, num: "HB 9001", billStatus: "active" },
    { id: "2027-9002", session: "2027", provisional: true, num: "LSR 2027-9002", billStatus: "failed" },
    { id: "2027-9003", session: "2027", provisional: false, num: "SB 9003", lsr: "2027-9003", billStatus: "signed" },
  ];
  const all = [...flags, ...synth];
  const ids = (list) => new Set(list.map((f) => f.id));
  const def = defaultMapFilter(C);
  check(def.session === "2027" && def.statuses.join(",") === "active,signed", "flip: default filter should be session 2027, active+signed");
  const shown = mapVisible(all, def, C);
  const shownIds = ids(shown);
  check(shownIds.has("2027-9001"), "flip: numbered 2027 bill (active) should be in the default view");
  check(shownIds.has("2027-9003"), "flip: numbered 2027 bill (signed) should be in the default view");
  check(y2027.filter((f) => f.provisional && f.billStatus !== "failed").every((f) => shownIds.has(f.id)), "flip: provisional 2027 LSRs (active) should be in the default view");
  check(!shownIds.has("2027-9002"), "flip: failed 2027 item should be hidden in the default view");
  check(shown.every((f) => f.session === "2027"), "flip: default view must contain only 2027 items");
  check(y2026.every((f) => !shownIds.has(f.id)), "flip: 2026 bills must not be in the default view");

  // 2026 only under Prior sessions
  const prior = mapVisible(all, { statuses: def.statuses, session: "prior" }, C);
  check(y2026.filter((f) => f.billStatus !== "failed").every((f) => ids(prior).has(f.id)), "flip: Prior sessions should show active/signed 2026 bills");
  check(y2026.filter((f) => f.billStatus === "failed").every((f) => !ids(prior).has(f.id)), "flip: Prior sessions alone must not show failed 2026 bills");
  check(prior.every((f) => f.session === "2026"), "flip: Prior sessions must not include 2027 items");

  // Show historical: failed + all sessions
  const hist = historicalMapFilter(def, C);
  const histShown = mapVisible(all, hist, C);
  check(histShown.length === all.length, `flip: Show historical should show every flag (${histShown.length} of ${all.length})`);
  check(y2026.some((f) => f.billStatus === "failed" && ids(histShown).has(f.id)), "flip: Show historical should include failed 2026 bills");
  const back = historicalMapFilter(hist, C);
  check(back.session === "2027" && back.statuses.join(",") === "active,signed", "flip: turning Show historical off should return to the 2027 default");

  // Failed chip selected on the 2027 session: failed 2027 items appear, 2026 still hidden
  const failedSel = mapVisible(all, { statuses: ["failed"], session: "2027" }, C);
  check(ids(failedSel).has("2027-9002") && failedSel.every((f) => f.session === "2027" && f.billStatus === "failed"), "flip: Failed chip should show failed 2027 items only");

  // Live counts
  const expected = all.filter((f) => f.session === "2027" && f.billStatus !== "failed").length;
  check(shown.length === expected, `flip: live count wrong (${shown.length}, expected ${expected})`);
  check(countShownText(shown.length, all.length) === `${expected} of ${all.length} flags shown`, "flip: live count text wrong");
  const realDefault = mapVisible(flags, def, C);
  check(countShownText(realDefault.length, flags.length) === `${realDefault.length} of ${flags.length} flags shown`, "flip: live count text for real data wrong");
  const cur = "2026";
  const nowShown = mapVisible(flags, defaultMapFilter(cur), cur);
  const nowExpected = flags.filter((f) => f.session === "2026" && f.billStatus !== "failed").length;
  check(nowShown.length === nowExpected, "current setting (2026): default view count wrong");

  // LSR id kept beside the bill number
  check(formerLsrLabel(synth[0]) === "was LSR 2027-9001", "numbered bill from an LSR should show 'was LSR 2027-9001'");
  check(y2027.filter((f) => f.provisional).every((f) => formerLsrLabel(f) === ""), "a provisional LSR should not show a 'was LSR' label");
  check(y2027.filter((f) => f.lsr).every((f) => formerLsrLabel(f) === `was LSR ${f.lsr}`), "a numbered 2027 bill should show 'was LSR <id>'");

  // Derived display text
  const eyebrowWant = `NEW HAMPSHIRE · 2026 SESSION${y2027.some((f) => !f.provisional) ? " + 2027 SESSION" : ""}${y2027.some((f) => f.provisional) ? " + 2027 LSRS" : ""}`;
  check(sessionEyebrow(flags) === eyebrowWant, `eyebrow text changed: ${sessionEyebrow(flags)} (expected ${eyebrowWant})`);
  const n26 = flags.filter((f) => f.session === "2026").length;
  const n27 = flags.filter((f) => f.session === "2027" && f.provisional && f.billStatus !== "failed").length;
  const w27 = flags.filter((f) => f.session === "2027" && f.billStatus === "failed").length;
  const v27 = flags.filter((f) => f.session === "2027" && !f.provisional).length;
  const countWant = [`${n26} verified 2026 bills`, ...(v27 ? [`${v27} verified 2027 bill${v27 === 1 ? "" : "s"}`] : []), `${n27} provisional 2027 LSRs${w27 ? ` (plus ${w27} withdrawn)` : ""}`].join(" and ");
  check(sessionCountParts(flags).join(" and ") === countWant, `count line changed: ${sessionCountParts(flags).join(" and ")} (expected ${countWant})`);
  // After every 2027 LSR is numbered: only the synthetic numbered bills remain in 2027.
  const afterNumbering = all.filter((f) => f.session !== "2027" || !f.provisional);
  check(sessionEyebrow(afterNumbering) === "NEW HAMPSHIRE · 2026 SESSION + 2027 SESSION", `eyebrow after numbering: ${sessionEyebrow(afterNumbering)}`);
  check(provisionalLegend(all) === "2027 LSR, title only (provisional)", `legend: ${provisionalLegend(all)}`);
}

// ---------- Dec 10, 2026: 2027 is the default view; 2026 active + signed one chip away ----------
{
  const C = "2027";
  check(configured === "2027", `src/config.ts CURRENT_SESSION should be "2027" (found ${configured})`);
  const ids = (list) => new Set(list.map((f) => f.id));
  const def = defaultMapFilter(C);
  const shown = mapVisible(flags, def, C);
  const want27 = flags.filter((f) => f.session === "2027" && f.billStatus !== "failed");
  check(shown.length === want27.length && shown.every((f) => f.session === "2027"), "default view must be the 2027 active/signed items only");
  check(shown.length > 2, "default view should include the newly added 2027 LSRs");
  // Dec 15, 2026: SB 44 and SB 24 are numbered 2027 bills (solid markers); every other active 2027 item is still provisional.
  check(shown.filter((f) => !f.provisional).every((f) => f.lsr), "a non-provisional 2027 item in the default view must be a numbered bill that kept its LSR id");
  // Withdrawn LSRs are failed: hidden by default, shown with Show historical.
  const withdrawn = flags.filter((f) => f.outcome === "withdrawn");
  check(withdrawn.every((f) => f.billStatus === "failed"), "withdrawn LSRs must have billStatus failed");
  check(withdrawn.every((f) => !ids(shown).has(f.id)), "withdrawn LSRs must be hidden in the default view");
  // The 2026 chip: one click shows 2026 active + signed, no failed items.
  const prior = mapVisible(flags, { statuses: def.statuses, session: nextSession(def.session, "prior", C) }, C);
  const want26 = flags.filter((f) => f.session === "2026" && f.billStatus !== "failed");
  check(prior.length === want26.length && prior.every((f) => f.session === "2026" && f.billStatus !== "failed"), "2026 chip must show 2026 active + signed only");
  check(nextSession("prior", "prior", C) === "2027", "clicking the selected 2026 chip again must return to the 2027 default");
  check(nextSession("2027", "2027", C) === "2027", "clicking the current chip keeps the current session");
  check(nextSession("2027", "all", C) === "all" && nextSession("all", "all", C) === "2027", "All sessions chip toggles too");
  const valid27 = validMapSessions(flags, C);
  check(normalizeSessionParam("2026", valid27, C) === "prior", "old shared links with session=2026 must open the 2026 (prior session) chip");
  check(normalizeSessionParam("2027", valid27, C) === "2027" && normalizeSessionParam("all", valid27, C) === "all", "valid session values pass through");
  check(normalizeSessionParam("bogus", valid27, C) === null, "unknown session values fall back to the default");
  // Show historical: every flag, including failed 2026 bills and withdrawn LSRs.
  const hist = mapVisible(flags, historicalMapFilter(def, C), C);
  check(hist.length === flags.length, `Show historical should show all ${flags.length} flags (got ${hist.length})`);
  check(withdrawn.every((f) => ids(hist).has(f.id)), "Show historical should include withdrawn LSRs");
  // Live counts for each of the three views.
  check(countShownText(shown.length, flags.length) === `${want27.length} of ${flags.length} flags shown`, "default count text wrong");
  check(countShownText(prior.length, flags.length) === `${want26.length} of ${flags.length} flags shown`, "2026 chip count text wrong");
  // Criteria / county narrowing still applies on top of the session filter.
  const taxOnly = mapVisible(flags, def, C, { crit: "tax" });
  check(taxOnly.every((f) => f.criteria.includes("tax") && f.session === "2027"), "criterion filter should narrow the 2027 default view");
  const restrictOnly = mapVisible(flags, def, C, { crit: "restrict" });
  check(restrictOnly.length > 0 && restrictOnly.every((f) => f.criteria.includes("restrict") && f.session === "2027"), "the restrict chip should narrow the 2027 default view to individual-restriction flags");
  check(new RegExp(`${noun2027.replace(/[+]/g, "\\+")} that are active or signed`).test(defaultViewSentence(flags, C)) && /2026 bills \(prior session\)/.test(defaultViewSentence(flags, C)), `default view sentence: ${defaultViewSentence(flags, C)}`);
  console.log(`✓ 2027 default: ${countShownText(shown.length, flags.length)}; 2026 chip: ${countShownText(prior.length, flags.length)}; historical: ${countShownText(hist.length, flags.length)}`);
}

// Legislator Record must not depend on the map filter or CURRENT_SESSION.
{
  const logic = readFileSync(new URL("../src/lib/logic.ts", import.meta.url), "utf8");
  const profile = readFileSync(new URL("../src/components/ProfilePage.tsx", import.meta.url), "utf8");
  const records = readFileSync(new URL("../src/components/RecordsPage.tsx", import.meta.url), "utf8");
  for (const [name, src] of [["logic.ts", logic], ["ProfilePage.tsx", profile], ["RecordsPage.tsx", records]]) {
    check(!/CURRENT_SESSION|useMapFilter|from "\.\.\/lib\/filters"/.test(src), `${name}: Legislator Record code must not use the map filter or CURRENT_SESSION`);
  }
}

// Report every check above (the first report only covers the chip checks).
if (errors.length) {
  console.error(errors.map((e) => `✗ session filter: ${e}`).join("\n"));
  process.exit(1);
}
console.log("✓ session filter: flip, 2027 default, 2026 chip, historical and Legislator Record checks pass");
