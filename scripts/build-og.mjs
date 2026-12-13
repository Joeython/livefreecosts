// Builds link-preview pages and images for every flag. Runs after "vite build" (see package.json "build").
//   dist/flag/<id>/index.html : static page with Open Graph and X card tags; sends people on to /#/flag/<id>
//   dist/og/<id>.png          : 1200x630 card image of the flag
//   dist/og/default.png       : site-wide preview image used by the home page
// Pure Node (satori + @resvg/resvg-js) with bundled Geist fonts, so it runs on Vercel's build machine.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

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
console.log("build-og: " + n + " flag pages and images + default image in " + ((performance.now() - t0) / 1000).toFixed(1) + "s");
