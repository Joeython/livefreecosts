# @LiveFreeCosts Bill Map: build spec (v0.3, Dec 7, 2026)

**What it is:** an interactive New Hampshire map. A red flag marks each town whose state representative or senator filed a bill or LSR that passes the flag test (a tax or fee, or a new license, permit, mandate or reporting requirement). Social posts link to it with "See what's been filed for your town."
**Prototype:** https://cursor.com/canvas/store-6d59bf1f-8e3e-422e-818b-3fc446206c0d/7fc5c19f-e100-45a2-93c7-4d8596a5c183. It has 155 verified 2026-session flags (after the Dec 7, 2026 re-sort, text re-check and rule 2 re-check), 2 provisional 2027 LSR flags, and legislator records with official prime-sponsor denominators.
**Look and feel:** styled after https://peaceandquiet.io/, borrowing its look only. No logo, copy or brand from that site.

---

## Changelog

### Dec 10, 2026 (v0.3: 2027 LSR scan and 2027 default view)

- Fresh scan of 2027 LSRs, statewide (same scope as the map), from the official list of bill requests: https://gc.nh.gov/lsr_search/LSR_Results.aspx (1,225 LSRs on Dec 10, 2026, titles and prime sponsors). Withdrawn requests come from https://gc.nh.gov/lsr_search/lsr_results.aspx?i=1 (175 on Dec 10). Every title was screened under the same flag test and the Dec 7 rules, for every sponsor in every party. Every screened LSR is in screening-log.csv (run `lsr2027-dec10`).
- Added 80 LSRs whose titles clearly meet the test as provisional, title-only flags: `id` = LSR id, `provisional: true`, `billStatus` "active", `statusNote` "2027 LSR, pre-filing", the verbatim title as evidence, and a link to the official LSR list. Only the prime sponsor is attached. Map town = the prime sponsor's town from their gc.nh.gov member page (or Senate district page), or their existing marker town; county from the town.
- 150 LSRs are held unflagged as judgment calls: 125 titles the written rules do not clearly settle, and 25 qualifying titles whose prime sponsor's party or town cannot yet be verified on gc.nh.gov (blank member pages for newly seated members; one Senate district page still shows the previous senator). No sponsor, town or party was inferred.
- Correction: LSRs 2027-0047 and 2027-0181 (added Dec 6) are on the official Withdrawn LSRs page. They are now `billStatus` "failed" with a new `outcome` value "withdrawn", stay in legislator records, and appear on the map only with "Show historical".
- 2027 record denominators (y2027) recounted for current members: HB and SB LSRs filed as prime sponsor on the official LSR list plus the Withdrawn LSRs page, Dec 10, 2026. 7 legislators added (prime sponsors of new flags).
- `CURRENT_SESSION` is now "2027". Default view: 2027 items that are Active or Signed into law. The one earlier session gets its own chip, "2026 bills (prior session)" (Active and Signed 2026 bills only; clicking it again returns to 2027). Failed/killed/withdrawn and older items stay behind "Show historical". Old links with `?session=2026` open the 2026 chip. Counts ("N of M flags shown", Flags in view) follow every filter. Provisional LSRs keep the hollow dashed marker.
- Fixed the STATUS filter label wrapping onto its own row on desktop (the label and its chips now wrap as one group).

### Dec 8, 2026 (v0.3: status and session filter)
- Added a normalized `billStatus` field to every flag in flags.json: `active`, `signed` or `failed`, taken from the official docket (gc.nh.gov). `signed` = signed, enacted over veto, or law without signature. `failed` = ITL, killed, vetoed and sustained, withdrawn, died on the table, or interim study. `active` = still alive, or no final disposition in the official docket (optional `statusNote`: "status unconfirmed"); the 2027 LSRs are `active` and labeled "2027 LSR, pre-filing". The detailed `status` and `outcome` text is unchanged. validate-data requires a valid `billStatus`.
- Map: status chips Active / Signed into law / Failed / Killed, each with a count, plus a "Show historical (prior sessions + failed)" toggle. Turning historical on adds failed bills and all sessions; turning it off returns to the defaults.
- Defaults: session = 2026 bills; status = Active + Signed into law. Existing criteria chips unchanged.
- Live count "N of 157 flags shown" on the map (overlay) and at the top of "Flags in view".
- Filter state is in the URL query string, e.g. `?status=active,signed&session=2026`; with no parameters the defaults apply.
- Legislator records: no status filter; they show the full history with outcomes.
- Methodology: status filters are for navigation only; a bill is flagged for what it would do whether or not it passed.
- The 15 unresolved bills stay unflagged; no rule changes.
- Added a configurable current session: `CURRENT_SESSION = "2026"` in `src/config.ts` (same constant at the top of the Page source). The session chips, the default session filter, the URL default and which items count as prior sessions are derived from it. Session chips: All sessions, `<year> bills (current)`, `Prior sessions` (earlier sessions, shown once one exists), and `<year> LSRs (provisional)` for later sessions. Changing the constant to "2027" makes 2027 the default and moves 2026 bills under Prior sessions / Show historical. A check (`scripts/test-session-filter.mjs`, run by validate-data) tests the logic with CURRENT_SESSION = 2027. README: "Changing the current session".

### Dec 8, 2026 (v0.3: one-line session flip and LSR-to-bill path)
- Prepared the January 1 flip to 2027 so it is one line: `export const CURRENT_SESSION: "2026" | "2027" = "2026";` in `src/config.ts` (line 8) on the site, and the same constant near the top of the Page source. The setting stays "2026".
- Removed hardcoded session years from display text. The map eyebrow ("NEW HAMPSHIRE · 2026 SESSION + 2027 LSRS"), the hero count line ("155 verified 2026 bills and 2 provisional 2027 LSRs"), the hollow-marker legend, the Flagged bills page intro and session column, the "includes a provisional … LSR" notes on legislator records, the Methodology "Session covered" line and the Methodology sentence about the default view are now built from the flags' `session` and `provisional` values (and `CURRENT_SESSION` for the default-view sentence). Dated changelog entries, the screening-status note and session-specific record denominators are unchanged.
- LSR-to-bill path: a flag may carry an optional `lsr` field (e.g. "2027-0047") that keeps the LSR id after the item gets an official bill number. The flag's `id` stays the LSR id so links keep working; `num` becomes the bill number; `provisional: false` makes it draw as a solid verified flag (the marker depends only on `provisional`). Shown as "was LSR 2027-0047" beside the bill number. validate-data and SCHEMA.md cover it. README: "When an LSR gets a bill number".
- `scripts/test-session-filter.mjs` now also tests the flip with CURRENT_SESSION = 2027 using a synthetic numbered 2027 bill: default view = 2027 active/signed items (provisional LSRs and numbered bills); 2026 only under Prior sessions or Show historical; failed items hidden unless historical or Failed is selected; live counts; Legislator Record code does not use the map filter.

### Dec 7, 2026 (v0.3: rule 2 re-check, run 5)
- Re-checked the 113 earlier text-read "not flagged" bills with ban-type lines against rule 2 (official bill text, full sentences quoted): 40 now flagged, 73 not flagged.
- HB1018 evidence replaced with the full prohibiting sentence (opening sentence of RSA 430:41, I, official RSA page) plus the new subparagraph (f) from the bill text.
- The 15 unresolved bills were not changed.
- Totals: 155 verified 2026 flags, 2 provisional 2027 LSRs; 20 legislators (cosponsors) and 8 towns added. Screening log: 985 not flagged, 155 flagged, 15 judgment calls.
- Every 2026 bill has now been checked against the official text and tested under the current flag test, including the Dec 7, 2026 rules.

### Dec 7, 2026 (v0.3: decision rules and text re-check)
- Added six owner-decided decision rules to the flag test (section 2, item 2a).
- Re-sorted the 64 held judgment calls with quoted official text: 38 flagged, 17 not flagged, 9 unresolved.
- Re-checked the 466 title-only exclusions (plus 3 rows whose notes cited the title) against official bill text: 19 flagged, 444 not flagged, 6 unresolved. Priority keywords and Rockingham sponsors read first.
- Totals: 115 verified 2026 flags, 2 provisional 2027 LSRs; 63 legislators and 18 towns added. Screening log: 1,025 not flagged, 115 flagged, 15 judgment calls.
- UI: party code after sponsor names in "Flags in view" ("Rep. Bridle (R)"; none when the roster lists none); records table defaults to prime-sponsor flags DESC, then cosponsor flags DESC, then last name A to Z (other sorts still clickable); home notice text "One written test, applied to every sponsor in every party." The partial-screening banner was removed.
- Follow-up (done in run 5, see above): 113 bills read in earlier runs contain ban-type lines.

### Dec 6, 2026 (screening run 3)

- Screened the last 375 2026 bills, so all 1,155 now have a first screening: 78 read in official text and 297 by title. Added 22 flags; the site now has 58 verified 2026 flags and 2 provisional 2027 LSRs.
- 34 more judgment calls are held unflagged for a decision (64 total in the log). 64 legislators were added to the records (183 total). Towns for prime sponsors come from official member pages; RSA 662:5 (2022 House districts) was used to place HB1533's marker because its prime's member page lists no town.
- Four sponsors on the official sponsor list (pids 9225 Grote, 11166 D. Germana, 10855 Haskins, 9409 Bean) are missing from the legislator roster dump. Their party is shown as "not listed in roster", as was done for Vose.
- The screening log now tags this pass as `run3`.

### Dec 6, 2026 (screening run 2)

- Screened 251 more 2026 bills (780 of 1,155 now logged; 375 remain). Added 23 flags from run 2 plus HB1594 (prior EV fee confirmed on the official RSA page). The site now has 36 verified 2026 flags and 2 provisional 2027 LSRs.
- New outcome values: `vetoed` (SB627) and `override` (HB2026, enacted over veto).
- 30 judgment calls are held unflagged for a decision. 72 legislators were added to the records (119 total).

### Dec 6, 2026

- Added **legislator records** (`/records`, and a section on the prototype Page): one row per legislator, prime vs cosponsor counts, criterion breakdown, prime-flag outcomes, and "X of Y bills filed as prime sponsor flagged," with a click-through profile and links from map popups.
- Added an **opt-in exclusion** to the flag test. A fee paid only by people who voluntarily choose an optional add-on product or upgrade (specialty, vanity or decal plates; optional programs) does not qualify. New or increased charges on use of public facilities or services (for example, state park parking) do qualify. Fees required to work, operate a business, or comply with a law still qualify.
- **Removed HB1415** (optional $60 veterans specialty plate) from the flag list, map, table and tallies. It is now a "does not qualify" example in Methodology.
- **Narrowed HB1838** to the new $1 fee on all private passenger vehicle registrations. The vanity-plate increase ($60 to $65) in the same bill is excluded under the opt-in rule.
- **Confirmed HB1751 stays flagged** as a charge on use of a public facility (state park parking). It is a "qualifies" example next to HB1415.

---

## 1. Pages

| Route | Purpose | Key elements |
|---|---|---|
| `/` (Map) | Home. Full-bleed dark map of NH. | Header bar (brand, Map · Flagged bills · Legislator records · Methodology · Sources · Corrections). Filters: county, criterion (Tax/fee or Regulation), session (2027 LSRs or 2026 bills), status (filed, passed/signed, killed/ITL, interim study). Red flag markers. A side drawer on desktop becomes a bottom sheet on mobile. Tagline: "See what's been filed for your town." Sponsor names in a flag popup open that person's legislator record. |
| `/town/{slug}` | One page per town, for post links (e.g. `/town/derry`). | The town's House district(s) and Senate district, its legislators, and every flagged bill they filed, with evidence. A "Contact your rep" block uses official gc.nh.gov emails only. |
| `/bill/{session}/{number}` | One flag in detail. | Number, title, all sponsors (linked to `/records/{slug}`), criterion met, quoted evidence, fiscal note figures, status and last docket action, and links to the official bill text and status pages. A "How flags are decided" link goes to `/methodology`. |
| `/records` | Legislator records. | Sortable table, default alphabetical by last name (also sort by district, prime-flag count, or cosponsor-flag count). One row per legislator who appears on a flagged bill: name, party as the official roster lists it, chamber, district, town(s), prime-sponsor flag count, cosponsor flag count, breakdown by criterion (tax/fee, regulation, both), outcomes of prime flags, and "X of Y bills filed as prime sponsor flagged." Session filter. A prominent notice that counts are partial until full screening is complete. No ranking language. |
| `/records/{slug}` | One legislator profile. | Identity fields, X of Y, and each flagged bill with role (prime or cosponsor), criterion, quoted evidence, status, official link, and a link to `/methodology`. Link to the official member or Senate district page. |
| `/methodology` | **A full page, linked from the header, from every flag popup, and from every legislator record.** | See section 2. |
| `/sources` | Every data source with its URL and the date it was fetched. | gc.nh.gov dumps, the LSR search, bill text pages, member pages, and Census TIGER geometry. |
| `/corrections` | How to request a correction. | A form (name, email, bill, what's wrong, source link) and a public corrections log. |

Optional later: a `/register` link-out to the existing registration guide from site-outline.md.

## 2. Methodology page (required content)

1. **The flag test.** A bill or LSR is flagged only if its own text or LBA fiscal note does at least one of these:
   (a) creates or raises a tax or fee paid by residents or businesses;
   (b) adds a new license, permit, mandate or reporting requirement on residents or businesses.
   Each flag records which criterion it meets.
2. **Opt-in exclusion.** A fee or charge paid only by people who voluntarily choose an optional add-on product or upgrade does **not** qualify. Examples: specialty, vanity or decal plates, and optional programs. The exclusion does **not** cover new or increased charges on use of public facilities or services (for example, state park parking). Mandatory fees and taxes still qualify, as do fees required to work, operate a business, or comply with a law.
2a. **Decision rules (Dec 7, 2026).**
   1. Local-option and enabling bills are not flagged and are left off the map.
   2. Bans and prohibitions on residents or businesses are flagged as (b), quoting the prohibiting line. This covers bans on otherwise lawful products, sales, business practices, property uses or activities, even when enforced with criminal penalties. Penalty changes, new crimes for conduct already unlawful or harmful (such as trespass, theft, fraud or doxing), and limits on convicted people are not flagged.
   3. Any new or higher mandatory tax, fee or charge on private parties counts, including nonprofits, nonresidents and out-of-state businesses (HB1293, HB1200).
   4. Hidden increases count: widening who pays, shortening an exemption, or cutting a collection allowance (HB1063, 3 to 1.5 percent). Ratepayer charges a bill imposes or authorizes count (HB1539), even when they replace another recovery route. Re-timing or re-labeling with no larger payment does not count.
   5. Duties on officials, boards or state agencies are not flagged unless private parties must pay or comply. HB1051 is flagged; HB1802 is not. SB576 is flagged because RSA 194-F:1, XII has the EFA program administered by the "scholarship organization", which RSA 77-G:1, XVII defines as a 501(c)(3) charitable organization, a private entity (same basis for HB1578, HB1490, HB1513).
   6. Election and campaign rules are not flagged and are left off the map.
   Bills these rules do not settle are not flagged; they are listed with a quote and a plain read under Open items.
3. **Examples.**
   - *Qualifies (a), public-facility charge:* HB1751 (2026) assesses a 5 percent public safety surcharge on all paid parking at state park facilities.
   - *Qualifies (a):* HB1480 (2026) changes the meals and rooms rate from "[8.5] 9 percent". *Qualifies (b):* HB1620 (2026) says a residential heating oil underground storage tank "shall be removed…". *Qualifies (a), with an excluded rider:* HB1838 (2026) is flagged only for a new $1 fee on all private passenger vehicle registrations.
   - *Does not qualify (opt-in):* HB1415 (2026), a $60 fee for an optional veterans specialty plate. The vanity-plate increase in HB1838 ($60 to $65) is excluded for the same reason.
   - *Does not qualify (other):* HB1199 (2026). Its fee is charged to other state agencies, not to residents or businesses. SB471 (2026) only authorizes towns to adopt a fee by local ordinance, so the bill itself creates no fee. Tax credits, fee repeals, studies and commissions, and requirements that bind only state agencies are not flagged.
4. **Applied to all sponsors, regardless of party.** Every bill in the session is screened. Party appears only as a plain field copied from the official roster.
5. **Data sources and session covered.** NH General Court (gc.nh.gov): the dynamic data dumps (LSRs, sponsors, docket, legislators), the LSR search, bill text pages with LBA fiscal notes, and House and Senate member pages ("Towns Represented"). The prototype covers verified 2026-session bills plus provisional 2027 LSRs, which are titles only. Bill text for 2027 is not yet public.
6. **How each flag is verified.** Each flag needs a verbatim quote from the bill text or fiscal note, plus a link to the official page it came from. A second reviewer re-opens the link and confirms the quote before publishing. The reviewer also applies the opt-in exclusion. A 2027 LSR with only a title is labelled "Provisional — title only" until text is released, then re-tested.
7. **How legislator tallies are counted.**
   - Prime-sponsor flags and cosponsor flags are separate columns. The headline figure is the prime-sponsor count.
   - Cosponsors are included only when named on the official bill page. 2027 LSRs have no verified cosponsors yet.
   - **X of Y:** X is flagged bills that person filed as prime sponsor in the selected session. Y is the official count of HB and SB (not CACR, HR or HCR) that person filed as prime sponsor in that session. 2026 Y comes from the official `LsrsOnly.txt` dump (fetched Dec 6, 2026). 2027 Y comes from the official LSR search list as of Dec 6, 2026. If Y cannot be verified, show `n/a` and say so; never estimate.
   - Provisional 2027 LSRs are counted in the 2027 and combined views and are marked as title-only. They are not mixed into the 2026 X of Y figure.
   - A flag is not a judgment of the legislator. Filing is not passage. Tallies are not a ranking. Default sort (owner decision, Dec 7, 2026): prime-sponsor flags high to low, then cosponsor flags high to low, then last name A to Z; other sorts are clickable. The table notes that the order is not a ranking.
   - All 1,155 2026 bills have been checked against the official text (Dec 7, 2026). Every 2026 bill has been tested under the current flag test, including the Dec 7, 2026 rules. 15 unresolved bills are not flagged and are listed as open items.
8. **What a flag does NOT mean.** It is not a judgment of the legislator or their motives. It does not mean the bill passed (most die in committee), and it does not mean the policy is good or bad. Filing a bill is not passing it. Every flag shows the bill's status.
9. **Update cadence and last updated.** Weekly (Mondays, with the content routine) and daily during the session (January to June). Each page shows a "Last updated" date. Prototype data was pulled Dec 6, 2026.
10. **Corrections.** Contact: `corrections@[domain TBD]` (placeholder). We acknowledge within 2 business days. Fixes are logged publicly on `/corrections` with the date and what changed.

## 3. Data model

```
Flag {
  id, session (2026|2027), kind (bill|lsr), number (HB1480 / 2027-0047), lsr ("26-2842"),
  title, sponsors: [{id, name, role: prime|co, body: H|S, county, district, party, towns[] }],
  map_town (marker placement), county,
  criteria: ["tax_fee"|"regulation"], evidence: [{quote, source: text|fiscal_note, url}],
  fiscal_summary, status, status_date, last_action,
  links: {text, status}, verified_by[2], verified_at, provisional: bool,
  opt_in_note?: string
}

LegislatorRecord {
  id, name, party, chamber, district, towns[],
  y2026, y2027,            // official prime-sponsor bill/LSR counts
  prime_flags, co_flags,   // in the selected session
  criteria_breakdown: { tax_fee, regulation, both },
  prime_outcomes: { killed, signed, interim_study, unconfirmed, lsr_filed },
  flagged_bills: [{ flag_id, role }]
}
```

## 4. Data pipeline

1. **Pull** from https://gc.nh.gov/dynamicdatadump/: `LSRs.txt`, `LsrsOnly.txt` (LSR, person, text id, bill), `LsrSponsors.txt`, `Docket.txt`, `legislators.txt`. Use the 2027 LSR list from https://gc.nh.gov/lsr_search/ (results page; it has a CSV postback).
2. **Fetch text** from `https://gc.nh.gov/bill_status/legacy/bs2016/billText.aspx?sy={yr}&id={textid}&txtFormat=html`. The text includes the fiscal note when there is one. Verify the SPONSORS line on that official page before counting a cosponsor.
3. **Screen** with patterns ("fee of $", "increases the rate", "shall obtain a license", "shall register", "shall report annually", "Revenue … Increase"). This only produces candidates. **A human applies the test**, including the opt-in exclusion, and picks the quote.
4. **Place markers** using the member pages (`/house/members/member.aspx?pid={id}` → "Towns Represented"; Senate `/senate/members/webpages/districtNN.aspx`). Do **not** use `HouseDistricts.txt`. It appears to reflect an older district plan; for example, it lists Rock. 5 as Londonderry, but the current Rock. 5 member represents Epping.
5. **Denominators (Y).** Count unique 2026 HB/SB numbers in `LsrsOnly.txt` where the person is listed as Prime. Count 2027 prime LSRs from the official LSR search list, labelled as of the fetch date. Never invent or interpolate a missing Y.
6. **Status** is the latest `Docket.txt` entry for the bill, shown verbatim with its date.
7. **Rate limits.** gc.nh.gov cut off the box after about 500 quick requests, so throttle to 1 request per second or slower and cache everything. `/bill_status/` (the directory root) returns 403, while the deep links work.

## 5. Tech and design

- **Stack:** a static site (Next.js or Astro) and MapLibre GL with a dark basemap, or the prototype's SVG approach for speed. Geometry comes from Census TIGER 2024 county subdivisions (`tl_2024_33_cousub`), simplified to TopoJSON at about 60 KB.
- **Style, after peaceandquiet.io:** near-black zinc background (#09090b) with zinc-900 panels (#18181b) and zinc-800 hairline borders (#27272a). Cyan accent (#22d3ee) for links, active filters and selected state. Geist and Geist Mono type, with mono used for numbers and IDs. A translucent blurred top bar with a 1 px bottom border, rounded-lg controls, and plenty of black space around the map. A thin emerald-to-zinc gradient strip is optional for a notice line. Flags are red (#ef4444) and are the only warm color on the page. The tone is quiet and data-first: short labels and no exclamation points.
- **Mobile:** the map is first and full width, the drawer becomes a bottom sheet, filter chips wrap, and tap targets are at least 44 px. The records table scrolls sideways; the first column (name, party, district, towns) is the one the reader keeps.
- **Accessibility:** a list view that mirrors the map, keyboard-focusable markers, and color that never carries meaning alone (a "TAX/FEE" or "REG" text tag always appears).

## 6. Guardrails

- Neutral wording only: "filed", "would create", "would require". No adjectives about people. No ranking language ("worst," "most flagged," "offenders").
- Quote first. If no quote exists, there is no flag.
- Apply the opt-in exclusion consistently. When a bill mixes a mandatory fee and an optional add-on, flag only the mandatory part and say so.
- Show status on every flag.
- Disclaimer and "Paid for by" footer: resolve with counsel before launch (already an open item from batch-002).
- Re-check provisional 2027 flags when bill text is released (January 2027).

## 7. Open items

- HB1594 (2026, Bridle; EV registration fee tiers): resolved and flagged. The official RSA 261:141-c page shows the prior law as a $100 surcharge for battery electric vehicles and $50 for plug-in hybrids. Ch. 235 raises it to $150 for battery electric vehicles over 8,000 lbs and cuts it for lighter ones.
- HB1708: the official docket page (checked Dec 6, 2026) ends at the failed special-order motion (03/12/2026, RC 156-195). It lists no floor vote, so the outcome stays "unconfirmed". HB1144, HB1218 and HB1702 are in the same position after their committee reports.
- Screening log: /workspace/nh-content/screening-log.csv (backup before Dec 7 changes: screening-log.before-run4.csv). The box can now reach gc.nh.gov directly.
- Unresolved under the Dec 7, 2026 rules (not flagged, not on the map):
  - SB626: "Each public body or agency shall, upon request by a citizen with sufficient documentation to prove domicile or a permanent residence in this state" Read: Limits who may file right-to-know requests and adds a proof-of-residency condition on requesters. The duty to answer requests sits on public bodies (rule 5), but the residency proof is a condition on private requesters; it is not a tax, fee, license, ban on conduct or business mandate, so none of the rules settles it.
  - SB457: "Pay a fee established by the office of professional licensure and certification" Read: Creates a new license pathway for physicians trained outside the US or Canada, a practice not licensable before. The fee and conditions fall only on people who choose the new pathway; the rules do not say whether a new license for a newly allowed practice counts.
  - HB1159: "International Building Code [2021] 2024" Read: Updates the state building code to newer editions that builders must follow. It changes an existing mandate rather than adding a license, fee or new requirement, and the rules do not cover code updates.
  - SB563: "A small winery may apply to the New Hampshire liquor commission for a direct wine shipper license." Read: The analysis says the bill 'requires a license', but the text says a small winery 'may apply'. Whether the 25 percent surcharge is mandatory (rule 3, out-of-state businesses) or opt-in depends on whether small wineries keep another legal way to ship, which the bill text does not say.
  - HB1457: "the legal entity subject to licensure by the board" Read: Creates a license for natural organic reduction, a practice not allowed before. Only businesses that choose to offer it would need the license; the rules do not say whether a new license for a newly allowed practice counts.
  - HB1057: "each road owner shall contribute either equally or equitably to the reasonable and necessary cost of maintaining the road" Read: Current RSA 231:81-a already requires residential owners to 'contribute equitably'; the bill extends the duty to all road owners. It is a cost shared between private owners, not a government tax or fee, and the rules do not cover it.
  - HB1171: "the tenant shall have a 90-day grace period to seek other shelter or seek other funding" Read: Gives tenants a grace period rather than wording a prohibition on landlords. It limits landlords in effect, but it is not a ban, tax, fee or mandate as written.
  - HB1431: "The pesticide control board shall adopt rules under RSA 541-A relative to the re-classification of certain neonicotinoid pesticides as “restricted use”" Read: The duty is on a board (rule 5), but the required reclassification would mean only certified applicators could use these products. Any ban is left to the board ('may ban').
  - HB1447: "The state of New Hampshire and all political subdivisions of the state shall adopt policies that classify the use of restrooms, locker rooms, changing areas, and sleeping quarters based on sex." Read: The duty to adopt policies is on government (rule 5); private businesses only 'may'. People using public facilities would have to follow the policies, so it is unclear whether private parties 'must comply'.
  - HB1562: "151:21-c Patients' Bill of Rights for Direct Payment and Membership-Based Facilities." Read: Mixed: exempts direct-pay facilities from some licensing rules (a loosening) but sets a new patients' bill of rights policy those facilities must follow; a later section repeals it. Net effect not settled by the rules.
  - HB1194: "only to the extent of 10 percent of the amount of the assessment for each of the 10 consecutive calendar years immediately following the year in which the assessment was paid" Read: Changes how insurers' guaranty-association tax credit is spread over time (now 10 percent a year for 10 years, replacing a 20 percent rule). It may delay credits (rule 4) or just re-time them; the text does not show a net cut.
  - HB1380: "the selectmen shall appraise all taxable real property, including both improvements and the underlying land" Read: Switches property assessment from market value to replacement or cost-based value. Individual bills could rise or fall; the text does not show a tax increase, and the rules do not cover a change in valuation method.
  - HB1587: "A public body or agency may charge actual costs for redaction and processing of body-worn camera requests in accordance with paragraph IV." Read: Lets agencies charge records requesters for redaction costs. Rule 4 covers authorized charges only for utility ratepayers, and records requests are voluntary, so it is unclear whether this counts or falls under the opt-in exclusion.
  - HB1771: "The department shall provide an annual notice to licensed child care providers of the option to request a waiver of the child care staffing" Read: Removes the scheduled repeal of existing child care staffing ratios, so a current requirement stays in force. Nothing new is added, but a scheduled loosening is cancelled; the rules do not say whether that counts.
  - HB1378: "A parent or legal guardian of a minor child shall be entitled to have full access to the medical records of their minor child or ward" Read: Grants parents a right of access to a minor's medical records. Providers would have to comply, but the text states a right rather than a duty or ban, so the rules do not clearly settle it.
- 113 earlier text-read bills with ban-type lines: re-checked against rule 2 on Dec 7, 2026 (40 flagged, 73 not flagged).
- HB1179 (nursing home staffing): the docket shows committee reports (02/11/2026) and no floor vote, so its outcome is "unconfirmed".
- Run 2 and run 3 judgment calls: re-sorted Dec 7, 2026 (38 flagged, 17 not flagged, 9 listed above).
- Outcome values added: "vetoed" (veto sustained; SB627) and "override" (enacted over veto; HB2026).
- Towns are not yet recorded for some cosponsors added in run 2. Their official member page is linked. 2027 Y is n/a for new legislators with no matched LSR.
- A domain and a corrections inbox are needed.
