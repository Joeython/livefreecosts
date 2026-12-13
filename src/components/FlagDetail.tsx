import type { Flag } from "../types";
import { BILL_STATUS_LABEL, CRIT_LONG, CRIT_TAG, displayName, partyCode, personById, primeOf } from "../lib/logic";
import { href } from "../lib/router";
import { formerLsrLabel } from "../lib/sessionFilter";
import { Ext, Quote } from "./ui";
import ShareButtons from "./ShareButtons";

/** Full flag record. Used in map popups and in the side panel. */
export default function FlagDetail({ flag, compact = false }: { flag: Flag; compact?: boolean }) {
  const prime = primeOf(flag);
  return (
    <div className={compact ? "flag-detail compact" : "flag-detail"}>
      <div className={flag.provisional ? "eyebrow amber" : "eyebrow"}>
        {flag.session} SESSION · {flag.provisional ? "LSR · PROVISIONAL (TITLE ONLY)" : "BILL · TEXT VERIFIED"}
      </div>
      <div className="flag-num mono">
        {flag.num}
        {formerLsrLabel(flag) && <span className="small dim lsr-was"> · {formerLsrLabel(flag)}</span>}
        <ShareButtons flag={flag} />
      </div>
      <div className="flag-title">{flag.title}</div>
      <div className="tags">
        {flag.criteria.map((c) => (
          <span key={c} className={c === "restrict" ? "tag restrict mono" : "tag mono"}>
            {CRIT_TAG[c]} · {CRIT_LONG[c]}
          </span>
        ))}
      </div>
      {flag.placeNote && (
        <p className="place-note small">{flag.placeNote.charAt(0).toUpperCase() + flag.placeNote.slice(1)}.</p>
      )}
      <dl className="kv">
        <dt>Prime sponsor</dt>
        <dd>{prime ? <a href={href.record(prime.id)}>{displayName(prime)}</a> : "—"}{prime && partyCode(prime) ? ` (${partyCode(prime)})` : ""}</dd>
        {prime && (
          <>
            <dt>Party (as listed)</dt>
            <dd>{prime.party}</dd>
            <dt>District</dt>
            <dd>{prime.district}</dd>
            <dt>Towns represented</dt>
            <dd>{prime.towns}</dd>
          </>
        )}
        <dt>All sponsors</dt>
        <dd>
          {flag.sponsors.map((s, i) => {
            const p = personById(s.id);
            return (
              <span key={s.id}>
                {i > 0 ? ", " : ""}
                {p ? <a href={href.record(p.id)}>{displayName(p)}</a> : s.id}
                {p && partyCode(p) ? ` (${partyCode(p)})` : ""}
                {s.role === "prime" ? " (prime)" : ""}
              </span>
            );
          })}
          {flag.provisional && <span className="dim"> · LSRs list a prime sponsor only</span>}
        </dd>
        <dt>Map location</dt>
        <dd>
          {flag.town}, {flag.county} County
        </dd>
      </dl>
      <div className="label mono">EVIDENCE (QUOTED)</div>
      {flag.evidence.map((ev, i) => (
        <Quote key={i} ev={ev} />
      ))}
      <div className="label mono">FISCAL NOTE</div>
      <p className="sub">{flag.fiscal}</p>
      <div className="label mono">STATUS</div>
      <p className="sub">{flag.status}</p>
      <p className="small dim">
        Status group: {BILL_STATUS_LABEL[flag.billStatus]}
        {flag.statusNote ? ` · ${flag.statusNote}` : ""}
      </p>
      {flag.note && <p className="note">Note: {flag.note}</p>}
      <div className="links">
        <Ext to={flag.textUrl}>{flag.provisional ? "Official LSR search" : "Official bill text"}</Ext>
        {!flag.provisional && <Ext to={flag.statusUrl}>Bill status</Ext>}
        {prime && <a href={href.record(prime.id)}>Legislator record →</a>}
        <a href={href.methodology()} className="muted-link">
          Methodology: how flags are decided →
        </a>
      </div>
    </div>
  );
}
