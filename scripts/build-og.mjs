// Builds link-preview pages and images for every flag and every legislator. Runs after "vite build" (see package.json "build").
//   dist/flag/<id>/index.html : static page with Open Graph and X card tags; sends people on to /#/flag/<id>
//   dist/og/<id>.png          : 1200x630 card image of the flag
//   dist/rep/<id>/index.html  : static page for a legislator's record; sends people on to /#/records/<id>
//   dist/og/rep/<id>.png      : 1200x630 card image of the legislator's record
//   dist/og/default.png       : site-wide preview image used by the home page
// Pure Node (satori + @resvg/resvg-js) with bundled Geist fonts, so it runs on Vercel's build machine.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { repStats } from "./rep-stats.mjs";

const SITE = "https://livefreecosts.com";
const root = new URL("../", import.meta.url);
const dist = new URL("dist/", root);
const load = (p) => JSON.parse(readFileSync(new URL("src/data/" + p, root), "utf8"));
const font = (f) => readFileSync(new URL("scripts/og-fonts/" + f, root));

if (!existsSync(new URL("index.html", dist))) {
  console.error("build-og: dist/index.html not found. Run vite build first.");
  process.exit(1);
}

const flags = load("flags.json");
const people = new Map(load("legislators.json").map((p) => [p.id, p]));
const fonts = [
  { name: "Geist", data: font("Geist-Regular.ttf"), weight: 400, style: "normal" },
  { name: "Geist", data: font("Geist-SemiBold.ttf"), weight: 600, style: "normal" },
  { name: "Geist Mono", data: font("GeistMono-Regular.ttf"), weight: 400, style: "normal" },
];

const C = { bg: "#09090b", panel: "#18181b", border: "#27272a", strong: "#3f3f46", text: "#fafafa", sub: "#a1a1aa", dim: "#71717a", cyan: "#22d3ee", red: "#ef4444", amber: "#f59e0b" };
const CRIT = {
  tax: { tag: "TAX/FEE", long: "creates or raises a tax or fee", color: C.red, border: "rgba(239,68,68,0.55)" },
  reg: { tag: "REG", long: "new license, permit, mandate or reporting rule", color: C.red, border: "rgba(239,68,68,0.55)" },
  restrict: { tag: "RESTRICT", long: "new restriction on individuals", color: C.amber, border: "rgba(245,158,11,0.55)" },
};

// Tiny hyperscript helper: satori takes React-like element objects.
const h = (type, style, ...children) => ({ type, props: { style: { display: "flex", flexShrink: 0, ...style }, children: children.flat().filter((c) => c !== null && c !== false && c !== undefined) } });

const cut = (s, n) => {
  if (s.length <= n) return s;
  const c = s.slice(0, n);
  const sp = c.lastIndexOf(" ");
  return (sp > n * 0.6 ? c.slice(0, sp) : c).replace(/[\s,;:.]+$/, "") + "…";
};
const cleanTitle = (t) => {
  const s = t.trim().replace(/\.+$/, "");
  return s.charAt(0).toUpperCase() + s.slice(1);
};
const primeOf = (f) => {
  const s = f.sponsors.find((x) => x.role === "prime");
  return s ? people.get(s.id) : undefined;
};
const partyCode = (p) => (/^[A-Z]{1,3}$/.test(p.party) ? p.party : "");
const sponsorLine = (p) => {
  if (!p) return "";
  const c = partyCode(p);
  return p.honor + " " + p.first + " " + p.last + (c ? " (" + c + ")" : "") + " · " + p.district;
};
const eyebrow = (f) => f.session + " SESSION · " + (f.provisional ? "LSR · PROVISIONAL (TITLE ONLY)" : "BILL · TEXT VERIFIED");

const flagMark = (size) => ({
  type: "svg",
  props: {
    width: size, height: size, viewBox: "0 0 16 16",
    children: [
      { type: "path", props: { d: "M4 2v12", stroke: "#e4e4e7", strokeWidth: 1.5 } },
      { type: "path", props: { d: "M4 2l9 3-9 3z", fill: C.red } },
    ],
  },
});

const frame = (...children) =>
  h("div", { width: 1200, height: 630, background: C.bg, padding: 36, boxSizing: "border-box", fontFamily: "Geist" },
    h("div", { flexDirection: "column", width: 1128, height: 558, boxSizing: "border-box", overflow: "hidden", background: C.panel, border: "2px solid " + C.border, borderRadius: 24, padding: "44px 56px" }, children));

const brand = () =>
  h("div", { alignItems: "center", gap: 12 }, flagMark(34), h("div", { fontSize: 28, fontWeight: 600, color: C.text }, "NH Bill Map"));

function flagCard(f) {
  const title = cut(cleanTitle(f.title), 150);
  const titleSize = title.length > 110 ? 36 : title.length > 70 ? 42 : 48;
  const prime = primeOf(f);
  return frame(
    h("div", { justifyContent: "space-between", alignItems: "center" },
      h("div", { fontFamily: "Geist Mono", fontSize: 22, letterSpacing: 2, color: f.provisional ? C.sub : C.cyan }, eyebrow(f)),
      brand()),
    h("div", { fontFamily: "Geist Mono", fontSize: 76, color: C.text, marginTop: 22, lineHeight: 1.1 }, f.num),
    h("div", { fontSize: titleSize, color: "#e4e4e7", marginTop: 14, lineHeight: 1.25, maxHeight: titleSize * 1.25 * 3, overflow: "hidden" }, title),
    h("div", { flexWrap: "wrap", gap: 12, marginTop: 24 },
      // One criterion: tag and its meaning. Several: tags only, so they fit on one line.
      f.criteria.map((c) =>
        h("div", { fontFamily: "Geist Mono", fontSize: 22, color: CRIT[c].color, border: "2px solid " + CRIT[c].border, borderRadius: 10, padding: "6px 14px" }, f.criteria.length === 1 ? CRIT[c].tag + " · " + CRIT[c].long : CRIT[c].tag))),
    h("div", { flexGrow: 1, flexShrink: 1 }),
    h("div", { justifyContent: "space-between", alignItems: "flex-end", borderTop: "2px solid " + C.border, paddingTop: 20 },
      h("div", { flexDirection: "column", gap: 4 },
        h("div", { fontSize: 20, color: C.dim }, "Prime sponsor"),
        h("div", { fontSize: 28, color: C.text }, prime ? sponsorLine(prime) : "Not listed")),
      h("div", { fontFamily: "Geist Mono", fontSize: 28, color: C.cyan }, "livefreecosts.com")),
  );
}

function defaultCard() {
  return frame(
    h("div", { justifyContent: "space-between", alignItems: "center" },
      h("div", { fontFamily: "Geist Mono", fontSize: 22, letterSpacing: 2, color: C.cyan }, "NEW HAMPSHIRE · ONE WRITTEN TEST, EVERY SPONSOR"),
      brand()),
    h("div", { fontSize: 60, fontWeight: 600, color: C.text, marginTop: 34, lineHeight: 1.1 }, "See what's been filed for your town"),
    h("div", { fontSize: 30, color: C.sub, marginTop: 20, lineHeight: 1.3, maxWidth: 980 },
      "A map of New Hampshire bills that add a tax or fee, a new regulation, or a new restriction on individuals. One written test, applied to every sponsor."),
    h("div", { gap: 12, marginTop: 26 },
      ["tax", "reg", "restrict"].map((c) =>
        h("div", { fontFamily: "Geist Mono", fontSize: 22, color: CRIT[c].color, border: "2px solid " + CRIT[c].border, borderRadius: 10, padding: "6px 14px" }, CRIT[c].tag))),
    h("div", { flexGrow: 1, flexShrink: 1 }),
    h("div", { justifyContent: "flex-end", borderTop: "2px solid " + C.border, paddingTop: 20 },
      h("div", { fontFamily: "Geist Mono", fontSize: 28, color: C.cyan }, "livefreecosts.com")),
  );
}

async function png(node) {
  const svg = await satori(node, { width: 1200, height: 630, fonts });
  return new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function flagHtml(f) {
  const id = encodeURIComponent(f.id);
  const page = SITE + "/flag/" + id;
  const spa = "/#/flag/" + id;
  const img = SITE + "/og/" + id + ".png";
  const title = f.num + ": " + cut(cleanTitle(f.title), 120) + " · NH Bill Map";
  const prime = primeOf(f);
  const desc = cut(
    "Flagged: " + f.criteria.map((c) => CRIT[c].long).join("; ") + "." +
      (prime ? " Prime sponsor: " + sponsorLine(prime) + "." : "") +
      (f.provisional ? " Provisional: title only, bill text not yet released." : "") +
      " See the sponsors, quoted evidence and official links.",
    290);
  const alt = f.num + " flag card: " + cut(cleanTitle(f.title), 200);
  return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="UTF-8" />\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1" />\n' +
    '<meta name="theme-color" content="#09090b" />\n' +
    "<title>" + esc(title) + "</title>\n" +
    '<meta name="description" content="' + esc(desc) + '" />\n' +
    '<link rel="canonical" href="' + esc(page) + '" />\n' +
    '<meta property="og:type" content="article" />\n' +
    '<meta property="og:site_name" content="NH Bill Map" />\n' +
    '<meta property="og:title" content="' + esc(title) + '" />\n' +
    '<meta property="og:description" content="' + esc(desc) + '" />\n' +
    '<meta property="og:url" content="' + esc(page) + '" />\n' +
    '<meta property="og:image" content="' + esc(img) + '" />\n' +
    '<meta property="og:image:width" content="1200" />\n<meta property="og:image:height" content="630" />\n' +
    '<meta property="og:image:alt" content="' + esc(alt) + '" />\n' +
    '<meta name="twitter:card" content="summary_large_image" />\n' +
    '<meta name="twitter:site" content="@LiveFreeCosts" />\n' +
    '<meta name="twitter:title" content="' + esc(title) + '" />\n' +
    '<meta name="twitter:description" content="' + esc(desc) + '" />\n' +
    '<meta name="twitter:image" content="' + esc(img) + '" />\n' +
    '<meta name="twitter:image:alt" content="' + esc(alt) + '" />\n' +
    // People go straight to the map card. Link-preview crawlers do not run scripts, so they keep this page's tags.
    // There is deliberately no meta refresh: Facebook's crawler follows it and would show the home page preview instead.
    "<script>location.replace(" + JSON.stringify(spa) + ");</script>\n" +
    '<style>body{margin:0;background:#09090b;color:#fafafa;font:16px/1.5 ui-sans-serif,system-ui,sans-serif;padding:40px 20px}a{color:#22d3ee}</style>\n' +
    "</head>\n<body>\n" +
    "<p><strong>" + esc(f.num) + "</strong>: " + esc(cleanTitle(f.title)) + "</p>\n" +
    '<p><a href="' + esc(spa) + '">Open this flag on the NH Bill Map →</a></p>\n' +
    "</body>\n</html>\n";
}

function pageHtml({ page, spa, img, title, desc, alt, type, body }) {
  return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="UTF-8" />\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1" />\n' +
    '<meta name="theme-color" content="#09090b" />\n' +
    "<title>" + esc(title) + "</title>\n" +
    '<meta name="description" content="' + esc(desc) + '" />\n' +
    '<link rel="canonical" href="' + esc(page) + '" />\n' +
    '<meta property="og:type" content="' + type + '" />\n' +
    '<meta property="og:site_name" content="NH Bill Map" />\n' +
    '<meta property="og:title" content="' + esc(title) + '" />\n' +
    '<meta property="og:description" content="' + esc(desc) + '" />\n' +
    '<meta property="og:url" content="' + esc(page) + '" />\n' +
    '<meta property="og:image" content="' + esc(img) + '" />\n' +
    '<meta property="og:image:width" content="1200" />\n<meta property="og:image:height" content="630" />\n' +
    '<meta property="og:image:alt" content="' + esc(alt) + '" />\n' +
    '<meta name="twitter:card" content="summary_large_image" />\n' +
    '<meta name="twitter:site" content="@LiveFreeCosts" />\n' +
    '<meta name="twitter:title" content="' + esc(title) + '" />\n' +
    '<meta name="twitter:description" content="' + esc(desc) + '" />\n' +
    '<meta name="twitter:image" content="' + esc(img) + '" />\n' +
    '<meta name="twitter:image:alt" content="' + esc(alt) + '" />\n' +
    // Same as the flag pages: no meta refresh, because Facebook's crawler follows it and would show the home page preview.
    "<script>location.replace(" + JSON.stringify(spa) + ");</script>\n" +
    '<style>body{margin:0;background:#09090b;color:#fafafa;font:16px/1.5 ui-sans-serif,system-ui,sans-serif;padding:40px 20px}a{color:#22d3ee}</style>\n' +
    "</head>\n<body>\n" + body + "</body>\n</html>\n";
}

// ---------- Legislator records (/rep/<id>) ----------
// The roster sometimes has no first name and the data says "(not listed)"; leave that placeholder off the card and share text.
const repName = (p) => [p.honor, p.first.replace(/^\(not listed\)$/i, ""), p.last].filter(Boolean).join(" ");
const repWhere = (p) => {
  const c = partyCode(p);
  return c ? c + ", " + p.district : p.district;
};
const repChamber = (p) => (p.chamber === "Senate" ? "NH SENATE" : "NH HOUSE");
// Whole towns only, never cut mid-name: "Harrisville, Marlborough, Nelson + 2 more". Empty for the roster's placeholder text.
function repTowns(p, max) {
  if (/^not yet recorded/i.test(p.towns)) return "";
  const list = p.towns.split(",").map((t) => t.trim()).filter(Boolean);
  let out = "";
  for (let i = 0; i < list.length; i++) {
    const more = list.length - i - 1;
    const next = out ? out + ", " + list[i] : list[i];
    const tail = more > 0 ? " + " + more + " more" : "";
    if ((next + tail).length > max && i > 0) return out + " + " + (list.length - i) + " more";
    out = next;
  }
  return out;
}

const tile = (w, big, label) =>
  h("div", { flexDirection: "column", width: w, border: "2px solid " + C.border, background: C.bg, borderRadius: 16, padding: "14px 22px", gap: 4 },
    h("div", { fontFamily: "Geist Mono", fontSize: 52, color: C.text, lineHeight: 1 }, String(big)),
    h("div", { fontSize: 22, color: C.sub, lineHeight: 1.2 }, label));

function repCard(p, st) {
  const name = repName(p);
  const nameSize = name.length > 26 ? 56 : 68;
  const towns = repTowns(p, 66);
  const party = partyCode(p);
  const foot = "A flag is not a judgment of the legislator." + (st.total > 0 && st.has2027 ? " 2027 flags are provisional." : "");
  return frame(
    h("div", { justifyContent: "space-between", alignItems: "center" },
      h("div", { fontFamily: "Geist Mono", fontSize: 22, letterSpacing: 2, color: C.cyan }, "LEGISLATOR RECORD · " + repChamber(p)),
      brand()),
    h("div", { fontSize: nameSize, fontWeight: 600, color: C.text, marginTop: 20, lineHeight: 1.1 }, name),
    h("div", { fontSize: 32, color: "#e4e4e7", marginTop: 10 }, (party ? party + " · " : "") + p.chamber + " · " + p.district),
    towns ? h("div", { fontSize: 26, color: C.dim, marginTop: 8, lineHeight: 1.25, maxHeight: 26 * 1.25 * 2, overflow: "hidden" }, towns) : null,
    st.total === 0
      ? h("div", { fontSize: 32, color: C.sub, marginTop: 30 }, "No flagged bills or requests on the map yet.")
      : h("div", { gap: 16, marginTop: 22 },
          tile(210, st.primeN, "Prime-sponsor flags"),
          tile(210, st.coN, "Cosponsor flags"),
          h("div", { flexDirection: "column", flexGrow: 1, justifyContent: "center", border: "2px solid " + C.border, background: C.bg, borderRadius: 16, padding: "10px 22px", gap: 6 },
            h("div", { fontSize: 20, color: C.dim }, "Flagged as prime sponsor"),
            h("div", { alignItems: "baseline", gap: 14 },
              h("div", { fontFamily: "Geist Mono", fontSize: 34, color: C.cyan }, st.xy2027), h("div", { fontSize: 24, color: C.sub }, "2027 LSRs")),
            h("div", { alignItems: "baseline", gap: 14 },
              h("div", { fontFamily: "Geist Mono", fontSize: 34, color: C.cyan }, st.xy2026), h("div", { fontSize: 24, color: C.sub }, "2026 bills")))),
    h("div", { flexGrow: 1, flexShrink: 1 }),
    h("div", { justifyContent: "space-between", alignItems: "flex-end", borderTop: "2px solid " + C.border, paddingTop: 18 },
      h("div", { fontSize: 22, color: C.dim }, foot),
      h("div", { fontFamily: "Geist Mono", fontSize: 28, color: C.cyan }, "livefreecosts.com")),
  );
}

function repHtml(p, st) {
  const id = encodeURIComponent(p.id);
  const page = SITE + "/rep/" + id;
  const spa = "/#/records/" + id;
  const img = SITE + "/og/rep/" + id + ".png";
  const who = repName(p) + " (" + repWhere(p) + ")";
  const title = who + " · NH Bill Map record";
  let desc;
  if (st.total === 0) {
    desc = "No flagged bills or requests on the NH Bill Map yet for " + who + ". See the record and how flags are decided. A flag is not a judgment of the legislator.";
  } else {
    const bits = [];
    if (st.p2027 > 0) bits.push("Flagged 2027 bill requests filed by " + who + ": " + st.p2027 + ".");
    else bits.push("Flagged bills with " + who + " as prime sponsor: " + st.primeN + ".");
    if (st.p2027 > 0 && st.p2026 > 0) bits.push("Flagged 2026 bills as prime sponsor: " + st.p2026 + ".");
    if (st.coN > 0) bits.push("Named as cosponsor on " + st.coN + " more.");
    bits.push("See each one, the flag reason and quoted evidence. A flag is not a judgment of the legislator.");
    desc = bits.join(" ");
  }
  desc = cut(desc, 290);
  const alt = repName(p) + " record card: " + st.primeN + " prime-sponsor and " + st.coN + " cosponsor flags on the NH Bill Map";
  return pageHtml({ page, spa, img, title, desc, alt, type: "profile", body: "<p><strong>" + esc(repName(p)) + "</strong> (" + esc(repWhere(p)) + ")</p>\n" +
    '<p><a href="' + esc(spa) + '">Open this record on the NH Bill Map →</a></p>\n' });
}

const t0 = performance.now();
mkdirSync(new URL("og/", dist), { recursive: true });
writeFileSync(new URL("og/default.png", dist), await png(defaultCard()));
let n = 0;
for (const f of flags) {
  if (!/^[A-Za-z0-9-]+$/.test(f.id)) throw new Error("build-og: unexpected flag id " + f.id);
  writeFileSync(new URL("og/" + f.id + ".png", dist), await png(flagCard(f)));
  mkdirSync(new URL("flag/" + f.id + "/", dist), { recursive: true });
  writeFileSync(new URL("flag/" + f.id + "/index.html", dist), flagHtml(f));
  n++;
}
let nr = 0;
mkdirSync(new URL("og/rep/", dist), { recursive: true });
for (const p of people.values()) {
  if (!/^[A-Za-z0-9-]+$/.test(p.id)) throw new Error("build-og: unexpected legislator id " + p.id);
  const st = repStats(p, flags);
  writeFileSync(new URL("og/rep/" + p.id + ".png", dist), await png(repCard(p, st)));
  mkdirSync(new URL("rep/" + p.id + "/", dist), { recursive: true });
  writeFileSync(new URL("rep/" + p.id + "/index.html", dist), repHtml(p, st));
  nr++;
}
console.log("build-og: " + n + " flag pages and images + " + nr + " legislator pages and images + default image in " + ((performance.now() - t0) / 1000).toFixed(1) + "s");
