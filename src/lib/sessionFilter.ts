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

export function buildSessionChips(flags: { session: Session; provisional: boolean }[], current: Session): SessionChip[] {
  const years = Array.from(new Set(flags.map((f) => f.session))).sort((a, b) => Number(a) - Number(b));
  const chips: SessionChip[] = [{ value: "all", label: "All sessions", group: "all" }];
  chips.push({ value: current, label: `${current} bills (current)`, group: "current" });
  if (years.some((y) => sessionGroup(y, current) === "prior")) chips.push({ value: "prior", label: "Prior sessions", group: "prior" });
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
