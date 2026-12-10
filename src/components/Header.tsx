import { useState } from "react";
import { href } from "../lib/router";

const LINKS: [string, string, string][] = [
  ["map", "Map", href.home],
  ["bills", "Flagged bills", href.bills],
  ["records", "Legislator records", href.records],
  ["methodology", "Methodology", href.methodology()],
  ["sources", "Sources", href.sources()],
];

export default function Header({ active }: { active: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav">
      <div className="nav-inner">
        <a className="brand" href={href.home} onClick={() => setOpen(false)}>
          <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true">
            <path d="M3 1v16" stroke="#e4e4e7" strokeWidth="1.5" />
            <path d="M3 2l10 3.5L3 9z" fill="#ef4444" />
          </svg>
          <span>NH Bill Map</span>
        </a>
        <button className="nav-toggle" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
        <nav className={open ? "nav-links open" : "nav-links"}>
          {LINKS.map(([key, label, to]) => (
            <a
              key={key}
              href={to}
              className={(active === key ? "active " : "") + (key === "methodology" ? "nav-method" : "")}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
