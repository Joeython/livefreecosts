import { useMemo, useState } from "react";
import type { SessionFilter } from "../types";
import { buildRecords, critSummary } from "../lib/logic";
import type { SortKey } from "../lib/logic";
import { href } from "../lib/router";
import { provisionalPhrase } from "../lib/sessionFilter";
import { FLAGS } from "../data";
import { SITE } from "../config";
import { Chip, PartialNotice, SessionChips } from "./ui";

const SORTS: [SortKey, string][] = [
  ["name", "Name"],
  ["district", "District"],
  ["prime", "Prime flags"],
  ["co", "Cosponsor flags"],
];

export default function RecordsPage() {
  const [session, setSession] = useState<SessionFilter>("all");
  const [sort, setSort] = useState<SortKey>("prime");
  const rows = useMemo(() => buildRecords(session, sort), [session, sort]);
  const go = (id: string) => (window.location.hash = href.record(id));

  const th = (k: SortKey | null, label: string, right = false) => (
    <th
      className={(right ? "right " : "") + (k ? "sortable" : "")}
      onClick={k ? () => setSort(k) : undefined}
      aria-sort={k && sort === k ? (k === "name" || k === "district" ? "ascending" : "descending") : undefined}
    >
      {label}
      {k && sort === k ? " •" : ""}
    </th>
  );

  return (
    <div className="page">
      <h1 className="page-title">Legislator records</h1>
      <PartialNotice>
        {SITE.unscreenedNote} A legislator's count can change if one of those bills is flagged later. This is not a ranking, and a flag is not a judgment of the legislator.
      </PartialNotice>
      <p className="lead">
        Each row is a legislator who appears on at least one flagged bill in the selected session, either as prime
        sponsor or as a cosponsor named on the official bill page. The headline count is flags as prime sponsor, shown as
        X of Y bills filed as prime sponsor. Click a row for the record. See{" "}
        <a href={href.methodology("tallies")}>how tallies are counted</a>.
      </p>
      <div className="filters">
        <SessionChips value={session} onChange={setSession} />
        <span className="divider" />
        {SORTS.map(([k, l]) => (
          <Chip key={k} active={sort === k} onClick={() => setSort(k)}>
            Sort: {l}
          </Chip>
        ))}
        <span className="mono small dim">{rows.length} legislators</span>
      </div>
      {session === "2027" && (
        <p className="small dim">
          2027 denominators are House and Senate LSRs (HB and SB) filed as prime sponsor, as listed on the official LSR
          search and its Withdrawn LSRs page on Dec 10, 2026. Bill text is not yet public; these flags are provisional.
        </p>
      )}
      <div className="table-wrap">
        <table className="table records">
          <thead>
            <tr>
              {th("name", "Legislator")}
              {th("prime", "Prime flags", true)}
              {th("co", "Cosponsor flags", true)}
              {th(null, "Flagged as prime (X of Y)")}
              {th(null, "Criteria")}
              {th(null, "Outcomes (prime)")}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.p.id} className="clickable" onClick={() => go(r.p.id)}>
                <td>
                  <a href={href.record(r.p.id)} onClick={(e) => e.stopPropagation()}>
                    {r.p.first} {r.p.last}
                  </a>
                  <div className="small dim">
                    {r.p.party} · {r.p.chamber} · {r.p.district}
                  </div>
                  <div className="small dim">{r.p.towns}</div>
                </td>
                <td className="right mono big">
                  {r.primeN}
                  {r.hasProv ? "*" : ""}
                </td>
                <td className="right mono">{r.coN}</td>
                <td className="mono small sub">{r.xy}</td>
                <td className="small sub">{critSummary(r)}</td>
                <td className="small sub">{r.outcomes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small dim">
        * Includes {provisionalPhrase(FLAGS)} (title only). Default order: prime-sponsor flags (high to low), then cosponsor flags (high to low), then last name A to Z; click a column to sort by it instead. This order is not a ranking. Prime-sponsor flags are
        the headline count. Cosponsors are included only when the official bill page lists them. 2026 denominators count
        House and Senate bills (HB and SB) filed as prime sponsor in the official General Court data dump fetched Dec 6,
        2026. Constitutional amendments and resolutions are excluded from Y. "n/a" means the denominator could not be
        verified; it is never estimated.
      </p>
    </div>
  );
}
