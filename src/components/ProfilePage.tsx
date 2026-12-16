import { useState } from "react";
import type { SessionFilter } from "../types";
import { buildRecord, displayName, personById, roleOn } from "../lib/logic";
import { href } from "../lib/router";
import { provisionalPhrase, provisionalTag } from "../lib/sessionFilter";
import { FLAGS } from "../data";
import { CritTags, Ext, Quote, SessionChips } from "./ui";
import ShareButtons from "./ShareButtons";

export default function ProfilePage({ id }: { id: string }) {
  const [session, setSession] = useState<SessionFilter>("all");
  const p = personById(id);
  if (!p) {
    return (
      <div className="page">
        <h1 className="page-title">Record not found</h1>
        <p>
          No legislator with id {id} is on a flagged bill. <a href={href.records}>All records</a>
        </p>
      </div>
    );
  }
  const r = buildRecord(p, session);
  return (
    <div className="page">
      <div className="panel-top">
        <a className="chip" href={href.records}>
          ← All records
        </a>
      </div>
      <div className="eyebrow">LEGISLATOR RECORD</div>
      <h1 className="page-title">
        {displayName(p)}
        <ShareButtons person={p} />
      </h1>
      <p className="sub">
        {p.party} · {p.chamber} · {p.district} · {p.towns}
      </p>
      <p className="small dim">
        A flag is not a judgment of the legislator. Filing is not passage. See{" "}
        <a href={href.methodology("tallies")}>how tallies are counted</a>.
      </p>
      <div className="filters">
        <SessionChips value={session} onChange={setSession} />
      </div>
      <div className="stats">
        <div className="stat">
          <div className="stat-n mono">{r.primeN}</div>
          <div className="stat-l">Prime flags{r.hasProv ? ` (includes ${provisionalPhrase(FLAGS)})` : ""}</div>
        </div>
        <div className="stat">
          <div className="stat-n mono">{r.coN}</div>
          <div className="stat-l">Cosponsor flags</div>
        </div>
        <div className="stat wide">
          <div className="stat-n mono smaller">{r.xy}</div>
          <div className="stat-l">Flagged as prime of bills filed as prime sponsor</div>
        </div>
        <div className="stat wide">
          <div className="stat-n mono smaller">{r.outcomes}</div>
          <div className="stat-l">Outcomes (prime flags)</div>
        </div>
      </div>
      {r.mine.length === 0 && <p className="dim">No flags in this session.</p>}
      {r.mine.map((f) => {
        const role = roleOn(f, p.id);
        return (
          <article key={f.id} className="record-flag">
            <div className="row">
              <a className="mono flag-num-sm" href={href.flag(f.id)}>
                {f.num}
              </a>
              <span className="mono small red">
                <CritTags criteria={f.criteria} />
              </span>
              <span className="mono small dim">
                {role === "prime" ? "Prime sponsor" : "Cosponsor"}
                {f.provisional ? ` · ${provisionalTag(f)}` : ""}
              </span>
            </div>
            <div className="sub">{f.title}</div>
            {f.evidence.map((ev, i) => (
              <Quote key={i} ev={ev} />
            ))}
            {f.note && <p className="note">Note: {f.note}</p>}
            <p className="small sub">Status: {f.status}</p>
            <div className="links">
              <Ext to={f.textUrl}>{f.provisional ? "Official LSR search" : "Official bill text"}</Ext>
              <a href={href.flag(f.id)}>Show on map →</a>
              <a href={href.methodology()} className="muted-link">
                How flags are decided →
              </a>
            </div>
          </article>
        );
      })}
      <div className="links" style={{ marginTop: 20 }}>
        <Ext to={p.pageUrl}>Official member page</Ext>
      </div>
    </div>
  );
}
