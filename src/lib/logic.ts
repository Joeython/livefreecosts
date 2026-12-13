import { FLAGS, LEGISLATORS } from "../data";
import type { BillStatus, Criterion, Flag, Legislator, Outcome, Role, SessionFilter } from "../types";

export const CRIT_ORDER: Criterion[] = ["tax", "reg", "restrict"];
export const CRIT_LABEL: Record<Criterion, string> = { tax: "Tax / fee", reg: "Regulation", restrict: "Individual restriction" };
export const CRIT_TAG: Record<Criterion, string> = { tax: "TAX/FEE", reg: "REG", restrict: "RESTRICT" };
export const CRIT_LONG: Record<Criterion, string> = {
  tax: "(a) creates or raises a tax or fee",
  reg: "(b) new license, permit, mandate or reporting requirement",
  restrict: "(c) new restriction on individuals",
};
export const OUTCOME_LABEL: Record<Outcome, string> = {
  killed: "killed",
  signed: "signed",
  vetoed: "vetoed (veto sustained)",
  override: "enacted over veto",
  "interim-study": "interim study",
  unconfirmed: "unconfirmed",
  "lsr-filed": "LSR filed",
  withdrawn: "withdrawn",
  other: "other",
};
export const BILL_STATUS_LABEL: Record<BillStatus, string> = {
  active: "Active",
  signed: "Signed into law",
  failed: "Failed / Killed",
};
export const SESSION_LABEL: Record<SessionFilter, string> = {
  all: "All sessions",
  "2026": "2026 bills",
  "2027": "2027 LSRs",
};

export function personById(id: string): Legislator | undefined {
  return LEGISLATORS.find((p) => p.id === id);
}
export function displayName(p: Legislator): string {
  return `${p.honor} ${p.first} ${p.last}`;
}
/** Official roster party code (R, D, L, I, ...), or "" when the roster does not list one. */
export function partyCode(p: Legislator): string {
  return /^[A-Z]{1,3}$/.test(p.party) ? p.party : "";
}
/** "Rep. Bridle (R)"; no label when the roster lists no party. */
export function shortNameParty(p: Legislator): string {
  const c = partyCode(p);
  return `${p.honor} ${p.last}${c ? ` (${c})` : ""}`;
}
export function primeOf(f: Flag): Legislator | undefined {
  const s = f.sponsors.find((x) => x.role === "prime");
  return s ? personById(s.id) : undefined;
}
export function roleOn(f: Flag, id: string): Role | null {
  const s = f.sponsors.find((x) => x.id === id);
  return s ? s.role : null;
}
export function flagById(id: string): Flag | undefined {
  return FLAGS.find((f) => f.id === id);
}
export function flagsForSession(session: SessionFilter): Flag[] {
  return session === "all" ? FLAGS : FLAGS.filter((f) => f.session === session);
}
const OUTCOME_ORDER: Outcome[] = ["killed", "signed", "override", "vetoed", "interim-study", "unconfirmed", "lsr-filed", "withdrawn", "other"];

export function tallyOutcomes(flags: Flag[]): string {
  const parts = OUTCOME_ORDER.map((o) => {
    const n = flags.filter((f) => f.outcome === o).length;
    return n ? `${n} ${OUTCOME_LABEL[o]}` : "";
  }).filter(Boolean);
  return parts.length ? parts.join(", ") : "—";
}

function frac(x: number, y: number | null): string {
  return y === null ? `${x} of n/a` : `${x} of ${y}`;
}

export interface RecordRow {
  p: Legislator;
  mine: Flag[];
  primeFlags: Flag[];
  primeN: number;
  coN: number;
  /** Flags meeting each criterion. A flag can meet more than one, so these can add up to more than the flag count. */
  tax: number;
  reg: number;
  restrict: number;
  outcomes: string;
  xy: string;
  hasProv: boolean;
}

export function buildRecord(p: Legislator, session: SessionFilter): RecordRow {
  const pool = flagsForSession(session);
  const mine = pool.filter((f) => roleOn(f, p.id) !== null);
  const primeFlags = mine.filter((f) => roleOn(f, p.id) === "prime");
  const coN = mine.length - primeFlags.length;
  const tax = mine.filter((f) => f.criteria.includes("tax")).length;
  const reg = mine.filter((f) => f.criteria.includes("reg")).length;
  const restrict = mine.filter((f) => f.criteria.includes("restrict")).length;
  const p2026 = FLAGS.filter((f) => f.session === "2026" && roleOn(f, p.id) === "prime").length;
  const p2027 = FLAGS.filter((f) => f.session === "2027" && roleOn(f, p.id) === "prime").length;
  let xy: string;
  if (session === "2026") xy = frac(p2026, p.y2026);
  else if (session === "2027") xy = frac(p2027, p.y2027);
  else xy = `${frac(p2026, p.y2026)} (2026) · ${frac(p2027, p.y2027)} (2027 LSRs)`;
  return {
    p,
    mine,
    primeFlags,
    primeN: primeFlags.length,
    coN,
    tax,
    reg,
    restrict,
    outcomes: tallyOutcomes(primeFlags),
    xy,
    hasProv: primeFlags.some((f) => f.provisional),
  };
}

export type SortKey = "name" | "district" | "prime" | "co";

export function buildRecords(session: SessionFilter, sort: SortKey): RecordRow[] {
  const pool = flagsForSession(session);
  const rows = LEGISLATORS.filter((p) => pool.some((f) => roleOn(f, p.id) !== null)).map((p) =>
    buildRecord(p, session),
  );
  const byName = (a: RecordRow, b: RecordRow) =>
    a.p.last.localeCompare(b.p.last, undefined, { sensitivity: "base" }) || a.p.first.localeCompare(b.p.first);
  rows.sort((a, b) => {
    if (sort === "prime") return b.primeN - a.primeN || b.coN - a.coN || byName(a, b);
    if (sort === "co") return b.coN - a.coN || byName(a, b);
    if (sort === "district")
      return (
        a.p.chamber.localeCompare(b.p.chamber) ||
        a.p.district.localeCompare(b.p.district, undefined, { numeric: true }) ||
        byName(a, b)
      );
    return byName(a, b);
  });
  return rows;
}

export function critSummary(r: RecordRow): string {
  const parts: string[] = [];
  if (r.tax) parts.push(`${r.tax} tax/fee`);
  if (r.reg) parts.push(`${r.reg} regulation`);
  if (r.restrict) parts.push(`${r.restrict} individual restriction`);
  return parts.join(", ") || "—";
}
