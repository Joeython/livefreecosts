// Session chips for the map, derived from CURRENT_SESSION and the sessions present in the data.
// Pure functions (no React) so scripts/validate-data.mjs can test them with CURRENT_SESSION = 2027.
import type { Session } from "../types";

/** Map session filter value: "all", "prior" (every session before current), or a session year. */
export type MapSession = "all" | "prior" | Session;
export type SessionGroup = "current" | "prior" | "later";

export interface SessionChip {
  value: MapSession;
  label: string;
  group: SessionGroup | "all";
}

export function sessionGroup(session: Session, current: Session): SessionGroup {
  const s = Number(session);
  const c = Number(current);
  if (s === c) return "current";
  return s < c ? "prior" : "later";
}

export function sessionMatches(flagSession: Session, selected: MapSession, current: Session): boolean {
  if (selected === "all") return true;
  if (selected === "prior") return sessionGroup(flagSession, current) === "prior";
  return flagSession === selected;
}

/** "2027 LSRs" when every flag in the session is a provisional LSR, "2027 bills + LSRs" when mixed, else "2027 bills". */
export function sessionNoun(flags: { session: Session; provisional: boolean }[], year: Session): string {
  const list = flags.filter((f) => f.session === year);
  const prov = list.filter((f) => f.provisional).length;
  if (list.length > 0 && prov === list.length) return `${year} LSRs`;
  if (prov > 0) return `${year} bills + LSRs`;
  return `${year} bills`;
}

export function buildSessionChips(flags: { session: Session; provisional: boolean }[], current: Session): SessionChip[] {
  const years = Array.from(new Set(flags.map((f) => f.session))).sort((a, b) => Number(a) - Number(b));
  const chips: SessionChip[] = [{ value: "all", label: "All sessions", group: "all" }];
  chips.push({ value: current, label: `${sessionNoun(flags, current)} (current)`, group: "current" });
  // One earlier session: name it ("2026 bills (prior session)"). Several: "Prior sessions".
  const priorYears = years.filter((y) => sessionGroup(y, current) === "prior");
  if (priorYears.length === 1) chips.push({ value: "prior", label: `${sessionNoun(flags, priorYears[0])} (prior session)`, group: "prior" });
  else if (priorYears.length > 1) chips.push({ value: "prior", label: "Prior sessions", group: "prior" });
  for (const y of years) {
    if (sessionGroup(y, current) !== "later") continue;
    const prov = flags.filter((f) => f.session === y).every((f) => f.provisional);
    chips.push({ value: y, label: prov ? `${y} LSRs (provisional)` : `${y} bills`, group: "later" });
  }
  return chips;
}

export function validMapSessions(flags: { session: Session; provisional: boolean }[], current: Session): MapSession[] {
  return buildSessionChips(flags, current).map((c) => c.value);
}

/**
 * Read a ?session= value. Valid chip values pass through. An earlier year that has no chip of its own
 * (e.g. an old shared link with session=2026 once 2027 is current) maps to "prior". Anything else is null.
 */
export function normalizeSessionParam(raw: string, valid: MapSession[], current: Session): MapSession | null {
  if ((valid as string[]).includes(raw)) return raw as MapSession;
  if (/^\d{4}$/.test(raw) && Number(raw) < Number(current) && valid.includes("prior")) return "prior";
  return null;
}

// ---------- Display text derived from the data (no hardcoded session years) ----------

export interface SessionTextFlag {
  session: Session;
  provisional: boolean;
  billStatus?: string;
}

const uniq = (xs: string[]) => Array.from(new Set(xs)).sort((a, b) => Number(a) - Number(b));

/** "2026 SESSION + 2027 LSRS": verified sessions as "<year> SESSION", sessions that still have provisional LSRs as "<year> LSRS". */
export function sessionEyebrow(flags: SessionTextFlag[]): string {
  const parts: string[] = [];
  for (const y of uniq(flags.map((f) => f.session))) {
    const list = flags.filter((f) => f.session === y);
    if (list.some((f) => !f.provisional)) parts.push(`${y} SESSION`);
    if (list.some((f) => f.provisional)) parts.push(`${y} LSRS`);
  }
  return `NEW HAMPSHIRE · ${parts.join(" + ")}`;
}

/** e.g. ["155 verified 2026 bills", "2 provisional 2027 LSRs"] */
export function sessionCountParts(flags: SessionTextFlag[]): string[] {
  const out: string[] = [];
  for (const y of uniq(flags.map((f) => f.session))) {
    const list = flags.filter((f) => f.session === y);
    const v = list.filter((f) => !f.provisional).length;
    const p = list.filter((f) => f.provisional && f.billStatus !== "failed").length;
    const w = list.filter((f) => f.provisional && f.billStatus === "failed").length;
    if (v) out.push(`${v} verified ${y} bill${v === 1 ? "" : "s"}`);
    if (p || w) out.push(`${p} provisional ${y} LSR${p === 1 ? "" : "s"}${w ? ` (plus ${w} withdrawn)` : ""}`);
  }
  return out;
}

/** Legend text for the hollow marker, e.g. "2027 LSR, title only (provisional)". */
export function provisionalLegend(flags: SessionTextFlag[]): string {
  const ys = uniq(flags.filter((f) => f.provisional).map((f) => f.session));
  return `${ys.length ? ys.join(" and ") + " " : ""}LSR, title only (provisional)`;
}

/** e.g. "2027 LSR (provisional)" or "2026" for one flag (Bills table session column). */
export function flagSessionLabel(f: SessionTextFlag): string {
  return f.provisional ? `${f.session} LSR (provisional)` : f.session;
}

/** e.g. "provisional 2027 LSR" for record labels. */
export function provisionalTag(f: SessionTextFlag): string {
  return `provisional ${f.session} LSR`;
}

/** e.g. "a provisional 2027 LSR" (sessions taken from the provisional flags in the data). */
export function provisionalPhrase(flags: SessionTextFlag[]): string {
  const ys = uniq(flags.filter((f) => f.provisional).map((f) => f.session));
  return `a provisional ${ys.length ? ys.join(" and ") + " " : ""}LSR`;
}

/** Lower-case list of sessions other than current: ["2027 LSRs"] or ["2026 bills"]. */
export function otherSessionParts(flags: SessionTextFlag[], current: Session): string[] {
  const years = uniq(flags.map((f) => f.session)).filter((y) => y !== current);
  return years.map((y) => {
    const list = flags.filter((f) => f.session === y);
    const allProv = list.length > 0 && list.every((f) => f.provisional);
    return `${y} ${allProv ? "LSRs" : "bills"}`;
  });
}

const LIST_WORD = (xs: string[]) => (xs.length <= 1 ? xs.join("") : xs.slice(0, -1).join(", ") + " and " + xs[xs.length - 1]);

/**
 * e.g. "By default the map shows 2027 LSRs that are active or signed into law; 2026 bills are one click away under
 * "2026 bills (prior session)", and failed or withdrawn items stay hidden until "Show historical" is on."
 */
export function defaultViewSentence(flags: SessionTextFlag[], current: Session): string {
  const head = `By default the map shows ${sessionNoun(flags, current)} that are active or signed into law`;
  const prior = uniq(flags.map((f) => f.session)).filter((y) => sessionGroup(y as Session, current) === "prior") as Session[];
  const later = otherSessionParts(flags, current).filter((p) => sessionGroup(p.slice(0, 4) as Session, current) === "later");
  const parts: string[] = [];
  if (prior.length === 1) parts.push(`${sessionNoun(flags, prior[0])} that are active or signed are one click away under "${sessionNoun(flags, prior[0])} (prior session)"`);
  else if (prior.length > 1) parts.push(`active and signed bills from earlier sessions are one click away under "Prior sessions"`);
  if (later.length) parts.push(`${LIST_WORD(later)} are hidden until selected`);
  parts.push(`failed, killed and withdrawn items stay hidden until "Show historical" is on`);
  return `${head}; ${parts.join("; ")}.`;
}

/** Clicking a session chip selects it; clicking the selected chip again (other than the current session) returns to the current session. */
export function nextSession(selected: MapSession, clicked: MapSession, current: Session): MapSession {
  return selected === clicked && clicked !== current ? current : clicked;
}

/** e.g. "2026 bills (verified), plus 2027 LSRs (provisional, title only)" */
export function sessionsCoveredText(flags: SessionTextFlag[]): string {
  const years = uniq(flags.map((f) => f.session));
  const parts: string[] = [];
  for (const y of years) {
    const list = flags.filter((f) => f.session === y);
    if (list.some((f) => !f.provisional)) parts.push(`${y} bills (verified)`);
    if (list.some((f) => f.provisional)) parts.push(`${y} LSRs (provisional, title only)`);
  }
  return parts.join(", plus ");
}

// ---------- LSR id kept beside the official bill number ----------

export interface LsrFlag {
  id: string;
  num: string;
  session: Session;
  provisional: boolean;
  lsr?: string;
}

/** "LSR 2027-0047" form of an LSR id. */
export const lsrLabel = (lsr: string) => (lsr.startsWith("LSR ") ? lsr : `LSR ${lsr}`);

/**
 * Small label shown next to the bill number when a numbered bill started as an LSR:
 * "was LSR 2027-0047". Empty for provisional LSRs (their own number already is the LSR id).
 */
export function formerLsrLabel(f: LsrFlag): string {
  const lsr = f.lsr ?? (/^\d{4}-\d{4}$/.test(f.id) ? f.id : undefined);
  if (!lsr || f.provisional) return "";
  return `was ${lsrLabel(lsr)}`;
}

// ---------- Map filter (pure, current session passed in so tests can use 2027) ----------

export type StatusBucket = "active" | "signed" | "failed";

export interface FilterableFlag extends SessionTextFlag {
  billStatus: StatusBucket;
  county?: string;
  criteria?: string[];
}

export interface MapFilterLike {
  statuses: StatusBucket[];
  session: MapSession;
}

export const DEFAULT_STATUS_BUCKETS: StatusBucket[] = ["active", "signed"];

export function defaultMapFilter(current: Session): MapFilterLike {
  return { statuses: [...DEFAULT_STATUS_BUCKETS], session: current };
}

/** Same rule as the "Show historical" toggle on the site: failed bills plus All sessions; off returns to the default. */
export function historicalMapFilter(f: MapFilterLike, current: Session): MapFilterLike {
  const on = f.session === "all" && f.statuses.includes("failed");
  if (on) return defaultMapFilter(current);
  const order: StatusBucket[] = ["active", "signed", "failed"];
  return { statuses: order.filter((s) => f.statuses.includes(s) || s === "failed"), session: "all" };
}

export function mapVisible<T extends FilterableFlag>(
  flags: T[],
  f: MapFilterLike,
  current: Session,
  extra: { county?: string; crit?: string } = {},
): T[] {
  return flags.filter(
    (x) =>
      (!extra.county || extra.county === "All" || x.county === extra.county) &&
      (!extra.crit || extra.crit === "all" || (x.criteria ?? []).includes(extra.crit)) &&
      sessionMatches(x.session, f.session, current) &&
      f.statuses.includes(x.billStatus),
  );
}

/** Live count text, e.g. "46 of 157 flags shown". */
export function countShownText(shown: number, total: number): string {
  return `${shown} of ${total} flags shown`;
}
