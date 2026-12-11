# NH Bill Map

A static website that maps filed New Hampshire bills which meet one written flag test:

- **(a) Tax or fee:** the bill's text or LBA fiscal note creates or raises a tax or fee paid by residents or businesses.
- **(b) Regulation:** the bill's text or fiscal note adds a new license, permit, mandate or reporting requirement on residents or businesses.

It includes a Leaflet map with county, criterion and session filters, a flagged-bills table, legislator records
(prime and cosponsor counts with official denominators), the full methodology (v0.3), and sources.

Stack: React 19 + Vite 8 + TypeScript 5.9 + Leaflet 1.9 (react-leaflet 5). No server, no database, no tracking.
The build is plain static files that any static host can serve.

---

## Run it locally

Requires Node.js 20.19+ (tested on Node 24).

```bash
npm install
npm run dev          # http://localhost:5173
```

Other scripts:

| Command | What it does |
|---|---|
| `npm run build` | Type-checks and builds static files into `dist/` |
| `npm run preview` | Serves the built `dist/` locally |
| `npm run typecheck` | TypeScript only |
| `npm run lint` | ESLint |
| `npm run validate-data` | Checks `src/data/*.json` (ids, sponsors, towns, outcomes) |
| `npm run check` | All of the above, then build. Run this before every deploy. |

### Dark basemap key (recommended)

The intended basemap is CARTO "Dark Matter". Since September 2026 CARTO requires a free API key.

1. Request a key at <https://carto.com/basemaps/apikey> (free, by email; requesting it accepts the CARTO Basemaps Terms).
2. Copy `.env.example` to `.env` and set `VITE_CARTO_KEY=...` (for hosted builds, add `VITE_CARTO_KEY` as an environment variable in the host's build settings).
3. Rebuild.

Without a key the map uses standard OpenStreetMap tiles, darkened with a CSS filter. See [Licensing](#licensing).
The key ends up in the public JavaScript, which is normal for tile keys. In the CARTO dashboard, restrict it to your domain.

---

## Routes

The site uses hash routes, so it works on any static host with no rewrite rules:

| URL | Page |
|---|---|
| `#/` | Map (opens on SE NH; "Statewide" button) |
| `#/flag/HB1480` | Map with that flag selected and its popup open (shareable) |
| `#/bills` | Flagged bills table |
| `#/records` | Legislator records table |
| `#/records/687` | One legislator's record (official person id) |
| `#/methodology` and `#/methodology/corrections` (or other section ids) | Methodology |
| `#/sources` and `#/sources/open-items` | Sources and open items |

`netlify.toml`, `vercel.json` and `public/_redirects` also include an "everything goes to index.html" rewrite as a safety net.

---

## Deploy

Every host below runs `npm run build` and serves the `dist/` folder.
If you use the CARTO key, add `VITE_CARTO_KEY` to the host's environment variables first.

### Netlify
1. Push this folder to a Git repo (GitHub, GitLab or Bitbucket).
2. Netlify → **Add new site → Import an existing project** → pick the repo.
3. The settings are read from `netlify.toml` (build `npm run build`, publish `dist`). Deploy.
4. Without Git, you can run `npm run build` and drag the `dist/` folder onto <https://app.netlify.com/drop>.

### Vercel
1. Vercel → **Add New → Project** → import the repo.
2. The Vite framework preset is detected; `vercel.json` sets the build command and `dist` output. Deploy.

### Cloudflare Pages
1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
2. Framework preset **Vite** (or build command `npm run build`, output directory `dist`).
3. `public/_redirects` is copied into `dist/` and Cloudflare Pages honors it.

### GitHub Pages
The Vite config uses `base: "./"`, so the build works from a sub-path like `https://user.github.io/repo/`.

1. Add `.github/workflows/pages.yml`:

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm run check
        env:
          VITE_CARTO_KEY: ${{ secrets.VITE_CARTO_KEY }}
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

2. Repo **Settings → Pages → Source: GitHub Actions**. Optionally add `VITE_CARTO_KEY` under **Settings → Secrets and variables → Actions**.
3. `public/.nojekyll` is included so GitHub serves the files as-is.

### Custom domain
Point the domain at the host (each host's "Domains" settings explains the DNS records), turn on HTTPS, then
update `correctionsEmail` in `src/config.ts`.

---

## Add or edit a flag

All content is in `src/data/`. The schema is documented in [`src/data/SCHEMA.md`](src/data/SCHEMA.md).

1. Read the official bill text and fiscal note. Apply the test in `#/methodology` (including the opt-in exclusion).
2. Add an object to `src/data/flags.json`:
   - `id`, `num`, `title` (verbatim), `session`, `provisional` (true only for title-only LSRs)
   - `criteria`: `["tax"]`, `["reg"]` or both
   - `evidence`: at least one verbatim quote with its section
   - `fiscal`, `status` (latest docket action with date), `outcome`
   - `textUrl`, `statusUrl`: official gc.nh.gov links
   - `sponsors`: exactly one `prime`; add `co` entries only if they are named on the official bill page
   - `town` and `county`: a town the prime sponsor represents (from their official member page)
   - `note`: optional plain explanation of a judgment call
3. If a sponsor is new, add them to `src/data/legislators.json`, with party, district and towns copied from the official
   page, and `y2026` / `y2027` from the official counts (`null` if unverified, which shows "n/a"; never estimate).
4. If the town is new, add its `[lat, lng]` to `src/data/towns.json` from the Census Gazetteer county subdivisions file
   (`INTPTLAT`, `INTPTLONG`).
5. Run `npm run check`. Update `lastUpdated` in `src/config.ts` and add a changelog entry in
   `src/components/MethodologyPage.tsx`.

To remove a flag, delete its object. If a legislator then appears on no flag, `validate-data` prints a note and you can
remove them from `legislators.json`. Record the removal in the changelog.

### Methodology checklist (for every new or changed flag)

- [ ] Bill text or fiscal note read on gc.nh.gov (not a summary or news story)
- [ ] Meets criterion (a) and/or (b) as written
- [ ] Opt-in exclusion checked: a fee paid only for an optional add-on product or upgrade (specialty, vanity or decal plates, optional programs) does **not** qualify. Mandatory fees and taxes, charges on use of public facilities or services, and fees required to work, operate a business or comply **do** qualify
- [ ] Not excluded for other reasons: fees on state agencies only, enabling-only local options, credits, repeals, rate cuts, studies, commissions, duties binding only state agencies
- [ ] Evidence quote copied verbatim, with section
- [ ] Fiscal figures copied from the LBA note, not estimated
- [ ] Status and date from the latest docket entry; `outcome` set to match
- [ ] Prime sponsor and any cosponsors match the official SPONSORS line
- [ ] Party, district and towns copied from the official member or Senate district page
- [ ] Denominators `y2026` / `y2027` from official counts, or `null`
- [ ] Wording is neutral: no characterization of any person, no ranking language
- [ ] Second reviewer opened every link and confirmed the quote
- [ ] `npm run check` passes; changelog and last-updated date updated

---

## Changing the current session

The map's default session comes from one constant in `src/config.ts`:

```ts
export const CURRENT_SESSION: "2026" | "2027" = "2027";
```

Since Dec 10, 2026 the current session is 2027. To move it again, change the value on that line and rebuild. Nothing else needs editing:

- The default map view is current-session items that are Active or Signed into law (now: 2027 LSRs).
- The session chips are generated from `CURRENT_SESSION` and the sessions in `flags.json`:
  - `<CURRENT_SESSION> LSRs (current)` / `bills + LSRs (current)` / `bills (current)` is the default, worded from the data.
  - With one earlier session, its chip is named for it, e.g. `2026 bills (prior session)`; it shows that session's Active and Signed bills only. With several earlier sessions the chip is `Prior sessions`. Clicking the selected chip again returns to the current session.
  - "Show historical (prior sessions + failed)" switches the session choice to All sessions and adds Failed / Killed (including withdrawn LSRs).
  - Later sessions keep their own chip, e.g. `2027 LSRs (provisional)`.
- The URL keeps working: `?session=2027`, `?session=prior`, `?session=all`. Old shared links with `?session=2026` open the `2026 bills (prior session)` chip.

`npm run validate-data` runs `scripts/test-session-filter.mjs`, which checks this logic with `CURRENT_SESSION` set to 2026 and to 2027.

The Page (prototype) has the same constant at the top of its source (`const CURRENT_SESSION`).

Display text that names sessions is also derived from the data, so it follows the flip without edits:

- The map eyebrow (`NEW HAMPSHIRE · 2026 SESSION + 2027 LSRS`) and the hero count line (e.g. `155 verified 2026 bills and 80 provisional 2027 LSRs (plus 2 withdrawn)`) come from `sessionEyebrow()` and `sessionCountParts()` in `src/lib/sessionFilter.ts`. They group flags by their `session` and by `provisional`.
- The map legend for the hollow marker, the Flagged bills page intro and session column, and the "includes a provisional … LSR" notes on the legislator records use the same helpers.
- The Methodology sentence about the default view uses `defaultViewSentence(FLAGS, CURRENT_SESSION)`.
- Dated changelog entries and the screening-status note are records of what happened and are not changed by the flip.

## When an LSR gets a bill number

A 2027 LSR can later get an official bill number (HB/SB) and public text. Update only its entry in `src/data/flags.json`. No code change is needed, and it then draws as a solid, verified flag instead of the hollow dashed one, because the marker style depends only on `provisional`.

1. Find the flag by its LSR id, e.g. `"id": "2027-0047"`.
2. **Keep `id` unchanged** (the LSR id). Links such as `#/flag/2027-0047` keep working.
3. Add `"lsr"` with the same LSR id, e.g. `"lsr": "2027-0047"`. The flag detail and the Flagged bills table then show "was LSR 2027-0047" beside the bill number.
4. Set `"num"` to the official bill number, e.g. `"HB 612"`.
5. Set `"provisional": false` once the official bill text is public and the quote has been checked against it.
6. Update `title` if the official bill title differs, `evidence` (quote from the official text, with its section), `textUrl` and `statusUrl` (official bill text and status pages), `fiscal`, `status` (latest docket action) and `outcome` / `billStatus`. Remove the `statusNote` `"2027 LSR, pre-filing"` if it no longer applies. Add cosponsors only if the official bill page lists them.
7. Run `npm run check`.

`validate-data` checks this: `lsr` must look like `2027-0047` and match `session`; a provisional flag must use its LSR id as `id` and `num` = `"LSR …"`; a verified flag must have `num` = an official bill number (`"HB 612"`), and its `id` may be the bill number or the LSR id it came from; one LSR id cannot be used by two flags.

## Project layout

```
public/
  data/nh-counties.geojson   NH county boundaries (derived from Census TIGER/Line 2024)
  data/nh-towns.geojson      NH towns and cities (Census TIGER/Line 2024 county subdivisions)
  _redirects, .nojekyll      static-host helpers
src/
  data/flags.json            the flags (237: 155 verified 2026 bills, 82 provisional 2027 LSRs, 2 of them withdrawn)
  data/legislators.json      47 legislators on those flags
  data/towns.json            marker points for flagged towns
  data/SCHEMA.md             field-by-field schema
  config.ts                  last updated date, placeholders, tiles, map views
  components/                pages and UI
  lib/logic.ts               tallies, sorting, outcomes
  lib/router.ts              hash routing
scripts/validate-data.mjs    data checks
docs/bill-map-spec-v0.3.md   product spec
```

### Boundary files: how they were made

Source: U.S. Census Bureau TIGER/Line 2024 county subdivisions for New Hampshire (`tl_2024_33_cousub.zip`,
<https://www2.census.gov/geo/tiger/TIGER2024/COUSUB/>). Water-only subdivisions (ALAND = 0) were dropped, town
shapes were simplified (tolerance 0.0015°), counties were dissolved from towns (tolerance 0.002°), and coordinates were rounded to
4 decimals. Marker points come from the Census Gazetteer county subdivisions file (`INTPTLAT`, `INTPTLONG`).

---

## Licensing

- **Map boundaries and marker points:** U.S. Census Bureau TIGER/Line and Gazetteer files are U.S. Government works
  and in the public domain. Citing the Census Bureau is courteous and is done on the map and in the footer.
- **CARTO basemap (with key):** free up to 5M requests a month for non-commercial use (personal projects, research,
  teaching, non-profits), and free up to 1M a month for commercial use, under the CARTO Basemaps Terms
  (<https://carto.com/basemaps/apikey>). Decide which category the site falls under; a site run by a political committee or
  business may count as commercial. The attribution "© OpenStreetMap contributors, © CARTO" must stay visible.
- **OpenStreetMap tiles (fallback, no key):** governed by the OSMF Tile Usage Policy
  (<https://operations.osmfoundation.org/policies/tiles/>). Allowed with attribution for light use, with no heavy traffic
  and no guaranteed service. Don't rely on them for a high-traffic launch. Use the CARTO key or another provider.
- **OpenStreetMap data** (in both basemaps) is © OpenStreetMap contributors, ODbL. Attribution is required and is shown.
- **Leaflet** (BSD-2-Clause), **React / react-leaflet** (MIT). Fonts: system fonts are used. Geist is listed first in the
  font stack. It is SIL OFL and can be self-hosted if you want it exactly.
- **Bill data** comes from the New Hampshire General Court's public website and data files.
- The look is inspired by a dark zinc/cyan dashboard style. No third-party logos, copy or brand assets are used.

---

## Pre-launch checklist

- [ ] **Domain** bought and connected; HTTPS on
- [ ] **Corrections inbox** created and monitored; `correctionsEmail` set in `src/config.ts`
- [ ] **"Paid for by" line and disclaimer** reviewed (by counsel if required) and set in `src/config.ts`; placeholder styling removed
- [ ] **CARTO key** requested, restricted to the domain, and set as `VITE_CARTO_KEY`; the usage category (non-commercial or commercial) confirmed
- [x] **Re-check the 466 2026 bills ruled out by title only** against the official bill text, and re-sort the 64 judgment calls under the Dec 7, 2026 decision rules (done Dec 7, 2026: 19 + 38 new flags; 15 bills unresolved and listed on the Sources page, not flagged).
- [x] **Re-check the 113 bills read in earlier runs that contain ban-type lines** against decision rule 2 (Dec 7, 2026), so every bill is held to the same test (done Dec 7, 2026, run 5: 40 now flagged, 73 not flagged).
- [ ] **Decide the 15 unresolved bills** listed on the Sources page (owner decision; each has a quote and a read).
- [ ] **January 2027: re-check the 2027 LSRs** once text is released. Re-test every provisional 2027 LSR (80 active; 2027-0047 and 2027-0181 are withdrawn) against the full text, set `provisional: false` or remove them, re-check the 150 judgment-call LSRs in the screening log (25 wait only on sponsor verification), and refresh the `y2027` denominators
- [ ] HB 1708 final disposition confirmed (currently "unconfirmed")
- [ ] HB 1594 decision (held back: prior EV fee not confirmed)
- [ ] Second-reviewer pass on every flag (methodology checklist above)
- [ ] `lastUpdated` and the changelog are current
- [ ] `npm run check` passes; site tested on a phone
