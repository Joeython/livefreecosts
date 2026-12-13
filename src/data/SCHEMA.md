# Data files

All site content lives in three JSON files in this folder. Edit them, run `npm run validate-data`, then rebuild.
Never add a flag, sponsor, number or quote that you have not read on an official page.

## flags.json — an array of Flag

| Field | Type | Rules |
|---|---|---|
| `id` | string | Unique. Used in URLs (`#/flag/HB1480`). Bills: `HB1480`; LSRs: `2027-0047`. An LSR that later gets a bill number keeps its LSR id as `id`, so links keep working. |
| `session` | `"2026"` \| `"2027"` | Legislative session year. |
| `provisional` | boolean | `true` for an LSR whose text is not released (title only). Drawn as a hollow dashed flag. The marker style depends only on this field: set it to `false` when the LSR gets an official bill number and verified text, and it draws as a solid verified flag. |
| `num` | string | Display number, e.g. `"HB 1480"` or `"LSR 2027-0047"`. |
| `lsr` | string, optional | LSR id (e.g. `"2027-0047"`) kept on a bill that started as an LSR and later got an official bill number. Must be from the same `session`, and no two flags may share an LSR id. Shown as "was LSR 2027-0047" beside the bill number. A provisional LSR does not need it (its `id` is the LSR id). |
| `title` | string | Official title, copied verbatim. |
| `town` | string | Town where the marker sits: a town the prime sponsor represents (from the official member page). Must have a point in `towns.json`. |
| `county` | string | One of the 10 NH counties. Used by the county filter. |
| `criteria` | array of `"tax"` \| `"reg"` \| `"restrict"` | `tax` = criterion (a) creates or raises a tax or fee. `reg` = criterion (b) new license, permit, mandate or reporting requirement on residents or businesses. `restrict` = criterion (c) new restriction on individuals: an individual could no longer lawfully do something they can do today, or would have to do, buy, surrender, register or get approval for something. A bill can carry more than one. Criminal-law-only bills (new crimes, penalties, drug scheduling), bans that only stop a business from selling something, and bills that loosen a rule are not flagged under (c). |
| `sponsors` | array of `{ id, role }` | `id` = official person id (must exist in `legislators.json`). `role` = `"prime"` (exactly one) or `"co"`. Add cosponsors only if they are named on the official bill page. LSRs: prime only. |
| `evidence` | array of `{ q, src }` | `q` = verbatim quote; `src` = where it is (e.g. `"Bill text, sec. 1 (RSA 78-A:6, I)"`). At least one. |
| `fiscal` | string | LBA fiscal note summary (figures copied, not estimated). |
| `status` | string | Latest docket action with date. |
| `outcome` | `"killed"` \| `"signed"` \| `"vetoed"` \| `"override"` \| `"interim-study"` \| `"unconfirmed"` \| `"lsr-filed"` \| `"withdrawn"` \| `"other"` | Used for tallies. `killed` = ITL or died on table. `withdrawn` = LSR or bill withdrawn by its sponsor (listed on the official "Withdrawn LSRs" page for LSRs). `unconfirmed` = final disposition not in official data. `vetoed` = veto sustained. `override` = enacted over veto. `other` = e.g. committee of conference report not signed. |
| `billStatus` | `"active"` \| `"signed"` \| `"failed"` | Normalized status for the map filter (Dec 8, 2026). `signed` = signed, enacted over veto, or law without signature. `failed` = ITL, killed, vetoed and sustained, withdrawn (including LSRs on the official Withdrawn LSRs page, with `outcome` "withdrawn"), died on the table, or interim study. `active` = still alive or no final disposition in the official docket (then `statusNote` is "status unconfirmed"); 2027 LSRs are `active`. Required. |
| `statusNote` | string, optional | Short label shown with the status, e.g. `"status unconfirmed"`, `"2027 LSR, pre-filing"`. |
| `textUrl` | string | Official bill text page (LSRs: the LSR search). |
| `statusUrl` | string | Official bill status page. |
| `placeNote` | string, optional | Only with `restrict`. For a rule that applies only in one place, a short phrase starting "applies only in", e.g. `"applies only in public areas of state buildings"`. Shown on the flag card. |
| `note` | string, optional | Plain explanation of a judgment (e.g. why an opt-in exclusion does or does not apply). |

## legislators.json — an array of Legislator

Include every legislator who appears on any flag.

| Field | Type | Rules |
|---|---|---|
| `id` | string | Official General Court person id (House `pid`; senators use their roster id). |
| `last`, `first`, `honor` | string | `honor` is `"Rep."` or `"Sen."`. |
| `party` | string | Copied from the official roster. Shown only as a plain field. |
| `chamber` | `"House"` \| `"Senate"` | |
| `district` | string | e.g. `"Rockingham 10"`, `"Senate District 24"`. |
| `towns` | string | "Towns Represented" from the official member / district page. |
| `y2026` | number \| null | Official count of HB + SB filed as prime sponsor in 2026 (`LsrsOnly.txt`). `null` shows "n/a". Never estimate. |
| `y2027` | number \| null | Count of 2027 House and Senate LSRs (HB and SB) filed as prime sponsor on the official LSR list plus its Withdrawn LSRs page (Dec 10, 2026). `null` (not a current member) shows "n/a". |
| `pageUrl` | string | Official member page or Senate district page. |

## towns.json — marker points

`{ "Town name": [latitude, longitude] }` for each town used by a flag. Values are the internal point (`INTPTLAT`, `INTPTLONG`)
from the U.S. Census Gazetteer county subdivisions file (public domain). To add a town, copy its two numbers from that file.
