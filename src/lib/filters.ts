import { useCallback, useEffect, useState } from "react";
import type { BillStatus } from "../types";
import { CURRENT_SESSION } from "../config";
import { FLAGS } from "../data";
import { buildSessionChips, countShownText, mapVisible, normalizeSessionParam, sessionMatches, validMapSessions } from "./sessionFilter";
import type { FilterableFlag } from "./sessionFilter";
import type { MapSession, SessionChip } from "./sessionFilter";

/** Map status/session filter (Dec 8, 2026). The URL query string carries it: ?status=active,signed&session=2026 */
export interface MapFilterState {
  statuses: BillStatus[];
  session: MapSession;
}

export const STATUS_ORDER: BillStatus[] = ["active", "signed", "failed"];
export const STATUS_LABEL: Record<BillStatus, string> = {
  active: "Active",
  signed: "Signed into law",
  failed: "Failed / Killed",
};

export const SESSION_CHIPS: SessionChip[] = buildSessionChips(FLAGS, CURRENT_SESSION);

/** Default map view: current session (CURRENT_SESSION), Active + Signed into law. */
export const DEFAULT_STATUSES: BillStatus[] = ["active", "signed"];
export const DEFAULT_SESSION: MapSession = CURRENT_SESSION;
export const DEFAULT_FILTER: MapFilterState = { statuses: DEFAULT_STATUSES, session: DEFAULT_SESSION };

const VALID_SESSIONS: MapSession[] = validMapSessions(FLAGS, CURRENT_SESSION);

function normStatuses(list: BillStatus[]): BillStatus[] {
  return STATUS_ORDER.filter((s) => list.includes(s));
}

export function parseFilter(search: string): MapFilterState {
  const q = new URLSearchParams(search);
  let statuses = DEFAULT_FILTER.statuses;
  const st = q.get("status");
  if (st !== null) {
    const parts = st.split(",").map((x) => x.trim().toLowerCase());
    if (parts.includes("all")) statuses = [...STATUS_ORDER];
    else statuses = normStatuses(parts.filter((x): x is BillStatus => (STATUS_ORDER as string[]).includes(x)));
  }
  let session = DEFAULT_FILTER.session;
  const se = q.get("session");
  if (se !== null) session = normalizeSessionParam(se, VALID_SESSIONS, CURRENT_SESSION) ?? session;
  return { statuses, session };
}

export function filterQuery(f: MapFilterState): string {
  return `status=${f.statuses.join(",") || "none"}&session=${f.session}`;
}

/** "Show historical" is on when failed bills are included and the session choice is All sessions. */
export function isHistorical(f: MapFilterState): boolean {
  return f.session === "all" && f.statuses.includes("failed");
}

/** Turn historical on: add failed bills and all sessions (current, prior and later); keep the other status choices. Off: back to defaults. */
export function toggleHistorical(f: MapFilterState): MapFilterState {
  if (isHistorical(f)) return { statuses: [...DEFAULT_FILTER.statuses], session: DEFAULT_FILTER.session };
  return { statuses: normStatuses([...f.statuses, "failed"]), session: "all" };
}

export function inSession(flagSession: "2026" | "2027", selected: MapSession): boolean {
  return sessionMatches(flagSession, selected, CURRENT_SESSION);
}

/** Flags shown on the map for a filter (site binds CURRENT_SESSION). */
export function visibleForFilter<T extends FilterableFlag>(flags: T[], f: MapFilterState, extra: { county?: string; crit?: string } = {}): T[] {
  return mapVisible(flags, f, CURRENT_SESSION, extra);
}

export { countShownText };


export function useMapFilter(): [MapFilterState, (f: MapFilterState) => void] {
  const [state, setState] = useState<MapFilterState>(() =>
    typeof window === "undefined" ? DEFAULT_FILTER : parseFilter(window.location.search),
  );
  useEffect(() => {
    const on = () => setState(parseFilter(window.location.search));
    window.addEventListener("popstate", on);
    return () => window.removeEventListener("popstate", on);
  }, []);
  const update = useCallback((next: MapFilterState) => {
    const s = { statuses: normStatuses(next.statuses), session: next.session };
    setState(s);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("status", s.statuses.join(",") || "none");
      url.searchParams.set("session", s.session);
      window.history.replaceState(window.history.state, "", url.toString());
    } catch {
      /* URL not writable (e.g. sandboxed frame): the filter still works in memory. */
    }
  }, []);
  return [state, update];
}
