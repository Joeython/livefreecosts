import type { ReactNode } from "react";
import type { Criterion, Evidence, SessionFilter } from "../types";
import { CRIT_TAG, SESSION_LABEL } from "../lib/logic";

export function Chip(props: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className={props.active ? "chip active" : "chip"} aria-pressed={props.active} onClick={props.onClick}>
      {props.children}
    </button>
  );
}

export function SessionChips(props: { value: SessionFilter; onChange: (s: SessionFilter) => void }) {
  return (
    <>
      {(["all", "2026", "2027"] as const).map((s) => (
        <Chip key={s} active={props.value === s} onClick={() => props.onChange(s)}>
          {SESSION_LABEL[s]}
        </Chip>
      ))}
    </>
  );
}

export function CritTags({ criteria }: { criteria: Criterion[] }) {
  return <span className="crit-tag mono">{criteria.map((c) => CRIT_TAG[c]).join(" + ")}</span>;
}

export function Quote({ ev }: { ev: Evidence }) {
  return (
    <blockquote className="quote">
      <div>&ldquo;{ev.q}&rdquo;</div>
      <cite>{ev.src}</cite>
    </blockquote>
  );
}

export function PartialNotice({ children }: { children: ReactNode }) {
  return (
    <div className="notice" role="note">
      <span className="notice-lead mono">SCREENING STATUS</span>
      <span>{children}</span>
    </div>
  );
}

export function Ext({ to, children }: { to: string; children: ReactNode }) {
  return (
    <a href={to} target="_blank" rel="noreferrer">
      {children} ↗
    </a>
  );
}
