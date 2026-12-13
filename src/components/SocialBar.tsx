import type { ReactNode } from "react";
import { SOCIALS } from "../socials";
import type { Social } from "../socials";

const ICONS: Record<Social["name"], ReactNode> = {
  X: (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  Instagram: (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  Facebook: (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.4-1.7 1.8-1.7h1.6V3.9c-.3 0-1.3-.2-2.4-.2-2.5 0-4.2 1.5-4.2 4.3v2.5H7.5v3.3h2.8V22z" />
    </svg>
  ),
};

/** One slim row of social links. Entries with an empty url are hidden; nothing renders if all are empty. */
export default function SocialBar() {
  const shown = SOCIALS.filter((s) => s.url.trim() !== "");
  if (shown.length === 0) return null;
  return (
    <nav className="social-bar" aria-label="Social media">
      {shown.map((s) => (
        <a key={s.name} className="social-link" href={s.url} target="_blank" rel="noopener" aria-label={s.name === "X" ? "Follow @LiveFreeCosts on X" : s.name}>
          {ICONS[s.name]}
          {s.name === "X" && <span>Follow @LiveFreeCosts</span>}
        </a>
      ))}
    </nav>
  );
}
