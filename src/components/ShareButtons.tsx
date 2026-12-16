import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import type { Flag, Legislator } from "../types";
import { displayName, partyCode } from "../lib/logic";
import {
  facebookShareUrl,
  flagShareUrl,
  repFacebookShareUrl,
  repShareUrl,
  repXIntentUrl,
  xIntentUrl,
} from "../lib/share";

function copyFallback(text: string): boolean {
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Small inline share icons (X, Facebook, copy link) shown next to a flag's number, or next to a legislator's
 * name on their record page. Plain links only.
 */
export default function ShareButtons(props: { flag: Flag } | { person: Legislator }) {
  let label: string;
  let url: string;
  let xHref: string;
  let fbHref: string;
  if ("flag" in props) {
    const { flag } = props;
    label = flag.num;
    url = flagShareUrl(flag.id);
    xHref = xIntentUrl(flag.id, flag.num, flag.title);
    fbHref = facebookShareUrl(flag.id);
  } else {
    const { person } = props;
    const code = partyCode(person);
    // The roster sometimes has no first name and the data says "(not listed)"; leave that placeholder out of the post text.
    const name = displayName(person).replace(" (not listed)", "");
    label = name + "'s record";
    url = repShareUrl(person.id);
    xHref = repXIntentUrl(person.id, name, code ? code + ", " + person.district : person.district);
    fbHref = repFacebookShareUrl(person.id);
  }
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) ok = copyFallback(url);
    setCopied(ok ? "ok" : "fail");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied("idle"), 1800);
  }

  // Keep clicks from reaching the map or Leaflet popup handlers.
  const stop = (e: SyntheticEvent) => e.stopPropagation();

  return (
    <span className="share-btns" role="group" aria-label={`Share ${label}`} onClick={stop} onDoubleClick={stop}>
      <a
        className="share-btn"
        href={xHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Share ${label} on X`}
        title="Share on X"
      >
        <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" focusable="false">
          <path
            fill="currentColor"
            d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
          />
        </svg>
      </a>
      <a
        className="share-btn"
        href={fbHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Share ${label} on Facebook`}
        title="Share on Facebook"
      >
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">
          <path
            fill="currentColor"
            d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94z"
          />
        </svg>
      </a>
      <button
        type="button"
        className="share-btn"
        onClick={copy}
        aria-label={`Copy link to ${label}`}
        title="Copy link"
      >
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"
          />
        </svg>
      </button>
      <span className="share-copied mono" role="status" aria-live="polite">
        {copied === "ok" ? "Copied" : copied === "fail" ? "Copy failed" : ""}
      </span>
    </span>
  );
}
