/** Public site origin used in shared links, so a share from localhost or a preview still points to the live site. */
export const SHARE_ORIGIN = "https://livefreecosts.com";

/**
 * Shareable card URL, e.g. https://livefreecosts.com/flag/2027-0240. That static page (built by
 * scripts/build-og.mjs) carries the flag's link-preview image and sends people on to #/flag/<id>.
 */
export function flagShareUrl(id: string): string {
  return SHARE_ORIGIN + "/flag/" + encodeURIComponent(id);
}

/**
 * Shareable legislator record URL, e.g. https://livefreecosts.com/rep/9874. That static page (built by
 * scripts/build-og.mjs) carries the record's link-preview image and sends people on to #/records/<id>.
 */
export function repShareUrl(id: string): string {
  return SHARE_ORIGIN + "/rep/" + encodeURIComponent(id);
}

// X counts any link as 23 characters. With the URL, a space before it and " via @LiveFreeCosts",
// the text itself can be at most 280 - 1 - 23 - 19 = 237 characters.
const X_TEXT_MAX = 280 - 1 - 23 - " via @LiveFreeCosts".length;

/** Neutral share text: "<Number>: <title>. Flagged on the NH Bill Map", with long titles cut with an ellipsis. */
export function xShareText(num: string, title: string): string {
  const tail = ". Flagged on the NH Bill Map";
  const t = title.trim().replace(/\.+$/, "");
  const full = `${num}: ${t}${tail}`;
  if (full.length <= X_TEXT_MAX) return full;
  const room = X_TEXT_MAX - `${num}: `.length - tail.length - 1; // 1 for the ellipsis
  let cut = t.slice(0, Math.max(0, room));
  const sp = cut.lastIndexOf(" ");
  if (sp > room * 0.6) cut = cut.slice(0, sp);
  cut = cut.replace(/[\s,;:.]+$/, "");
  return `${num}: ${cut}…${tail}`;
}

export function xIntentUrl(id: string, num: string, title: string): string {
  const p = new URLSearchParams({ text: xShareText(num, title), url: flagShareUrl(id), via: "LiveFreeCosts" });
  return "https://x.com/intent/post?" + p.toString();
}

export function facebookShareUrl(id: string): string {
  return "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(flagShareUrl(id));
}

/** Neutral share text for a legislator record: "Legislator record: Rep. Lucius Parshall (D, Cheshire 8). Flagged bills on the NH Bill Map". */
export function repShareText(name: string, where: string): string {
  return "Legislator record: " + name + " (" + where + "). Flagged bills on the NH Bill Map";
}

export function repXIntentUrl(id: string, name: string, where: string): string {
  const p = new URLSearchParams({ text: repShareText(name, where), url: repShareUrl(id), via: "LiveFreeCosts" });
  return "https://x.com/intent/post?" + p.toString();
}

export function repFacebookShareUrl(id: string): string {
  return "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(repShareUrl(id));
}
