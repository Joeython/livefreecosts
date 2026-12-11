import { href } from "../lib/router";
import { SITE } from "../config";

const SOURCES: { title: string; site: string; note?: string; to: string }[] = [
  { title: "NH General Court dynamic data files (LSRs, sponsors, docket, legislators)", site: "gc.nh.gov", note: "Fetched Dec 6, 2026", to: "https://gc.nh.gov/dynamicdatadump/" },
  { title: "2027 LSRs: all bill requests (titles and sponsors)", site: "gc.nh.gov", note: "Fetched Dec 10, 2026", to: "https://gc.nh.gov/lsr_search/LSR_Results.aspx" },
  { title: "2027 LSRs: withdrawn requests", site: "gc.nh.gov", note: "Fetched Dec 10, 2026", to: "https://gc.nh.gov/lsr_search/lsr_results.aspx?i=1" },
  { title: "HB 1480 bill text and fiscal note (example)", site: "gc.nh.gov", to: "https://gc.nh.gov/bill_status/legacy/bs2016/billText.aspx?sy=2026&id=2051&txtFormat=html" },
  { title: "House roster and member pages (Towns Represented)", site: "gc.nh.gov", to: "https://gc.nh.gov/house/members/" },
  { title: "Senate District 2 page (example)", site: "gc.nh.gov", to: "https://gc.nh.gov/senate/members/webpages/district02.aspx" },
  { title: "Census TIGER/Line 2024 county subdivisions, NH (map boundaries)", site: "census.gov", note: "Public domain", to: "https://www2.census.gov/geo/tiger/TIGER2024/COUSUB/" },
  { title: "Census Gazetteer file, county subdivisions (marker points)", site: "census.gov", note: "Public domain", to: "https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html" },
];

export default function SourcesPage() {
  return (
    <div className="page prose">
      <h1 className="page-title">Sources</h1>
      <div className="cards">
        {SOURCES.map((s) => (
          <a key={s.to} className="card" href={s.to} target="_blank" rel="noreferrer">
            <div className="card-t">{s.title} ↗</div>
            <div className="small dim mono">
              {s.site}
              {s.note ? ` · ${s.note}` : ""}
            </div>
          </a>
        ))}
      </div>

      <h2 id="open-items" className="section-h">
        Open items
      </h2>
      <div className="notice" role="note">
        <span className="notice-lead mono">SCREENING STATUS</span>
        <span>
          {SITE.unscreenedNote} Bills on the list below are not flagged and are not on the map.
        </span>
      </div>
      <ul>
        <li>
          <a href={href.flag("HB1594")}>HB 1594</a> is now flagged. The official RSA page shows the prior law as a flat $100
          surcharge for battery electric vehicles and $50 for plug-in hybrids. Chapter 235 raises the fee to $150 for battery
          electric vehicles over 8,000 lbs and cuts it for lighter ones.
        </li>
        <li>
          <a href={href.flag("HB1708")}>HB 1708</a>: the final disposition after the 03/12/2026 failed special-order motion
          is not in the data dump, and the official docket page (checked Dec 6, 2026) lists no later action. Its outcome is
          shown as "unconfirmed". HB 1144, HB 1218 and HB 1702 are in the same position after their committee reports.
        </li>
        <li>
          Every 2026 bill has been checked against the official bill text: the 466 bills first ruled out from their titles were
          re-checked on Dec 7, 2026 (19 are now flagged), and the 64 held judgment calls were re-sorted under the Dec 7, 2026
          decision rules (38 flagged, 17 off the map, 9 still open). These 15 bills are not settled by the written rules, so
          they are not flagged and are not on the map:
          <ul>
          <li>
            <b>SB 626</b> (<a href="https://gc.nh.gov/bill_status/legacy/bs2016/billText.aspx?sy=2026&id=1305&txtFormat=html">official text</a>): &ldquo;Each public body or agency shall, upon request by a citizen with sufficient documentation to prove domicile or a permanent residence in this state&rdquo;. Limits who may file right-to-know requests and adds a proof-of-residency condition on requesters. The duty to answer requests sits on public bodies (rule 5), but the residency proof is a condition on private requesters; it is not a tax, fee, license, ban on conduct or business mandate, so none of the rules settles it.
          </li>
          <li>
            <b>SB 457</b> (<a href="https://gc.nh.gov/bill_status/legacy/bs2016/billText.aspx?sy=2026&id=1430&txtFormat=html">official text</a>): &ldquo;Pay a fee established by the office of professional licensure and certification&rdquo;. Creates a new license pathway for physicians trained outside the US or Canada, a practice not licensable before. The fee and conditions fall only on people who choose the new pathway; the rules do not say whether a new license for a newly allowed practice counts.
          </li>
          <li>
            <b>HB 1159</b> (<a href="https://gc.nh.gov/bill_status/legacy/bs2016/billText.aspx?sy=2026&id=1843&txtFormat=html">official text</a>): &ldquo;International Building Code [2021] 2024&rdquo;. Updates the state building code to newer editions that builders must follow. It changes an existing mandate rather than adding a license, fee or new requirement, and the rules do not cover code updates.
          </li>
          <li>
            <b>SB 563</b> (<a href="https://gc.nh.gov/bill_status/legacy/bs2016/billText.aspx?sy=2026&id=1361&txtFormat=html">official text</a>): &ldquo;A small winery may apply to the New Hampshire liquor commission for a direct wine shipper license.&rdquo;. The analysis says the bill 'requires a license', but the text says a small winery 'may apply'. Whether the 25 percent surcharge is mandatory (rule 3, out-of-state businesses) or opt-in depends on whether small wineries keep another legal way to ship, which the bill text does not say.
          </li>
          <li>
            <b>HB 1457</b> (<a href="https://gc.nh.gov/bill_status/legacy/bs2016/billText.aspx?sy=2026&id=2131&txtFormat=html">official text</a>): &ldquo;the legal entity subject to licensure by the board&rdquo;. Creates a license for natural organic reduction, a practice not allowed before. Only businesses that choose to offer it would need the license; the rules do not say whether a new license for a newly allowed practice counts.
          </li>
          <li>
            <b>HB 1057</b> (<a href="https://gc.nh.gov/bill_status/legacy/bs2016/billText.aspx?sy=2026&id=1509&txtFormat=html">official text</a>): &ldquo;each road owner shall contribute either equally or equitably to the reasonable and necessary cost of maintaining the road&rdquo;. Current RSA 231:81-a already requires residential owners to 'contribute equitably'; the bill extends the duty to all road owners. It is a cost shared between private owners, not a government tax or fee, and the rules do not cover it.
          </li>
          <li>
            <b>HB 1171</b> (<a href="https://gc.nh.gov/bill_status/legacy/bs2016/billText.aspx?sy=2026&id=1670&txtFormat=html">official text</a>): &ldquo;the tenant shall have a 90-day grace period to seek other shelter or seek other funding&rdquo;. Gives tenants a grace period rather than wording a prohibition on landlords. It limits landlords in effect, but it is not a ban, tax, fee or mandate as written.
          </li>
          <li>
            <b>HB 1431</b> (<a href="https://gc.nh.gov/bill_status/legacy/bs2016/billText.aspx?sy=2026&id=1779&txtFormat=html">official text</a>): &ldquo;The pesticide control board shall adopt rules under RSA 541-A relative to the re-classification of certain neonicotinoid pesticides as “restricted use”&rdquo;. The duty is on a board (rule 5), but the required reclassification would mean only certified applicators could use these products. Any ban is left to the board ('may ban').
          </li>
          <li>
            <b>HB 1447</b> (<a href="https://gc.nh.gov/bill_status/legacy/bs2016/billText.aspx?sy=2026&id=1962&txtFormat=html">official text</a>): &ldquo;The state of New Hampshire and all political subdivisions of the state shall adopt policies that classify the use of restrooms, locker rooms, changing areas, and sleeping quarters based on sex.&rdquo;. The duty to adopt policies is on government (rule 5); private businesses only 'may'. People using public facilities would have to follow the policies, so it is unclear whether private parties 'must comply'.
          </li>
          <li>
            <b>HB 1562</b> (<a href="https://gc.nh.gov/bill_status/legacy/bs2016/billText.aspx?sy=2026&id=1558&txtFormat=html">official text</a>): &ldquo;151:21-c Patients' Bill of Rights for Direct Payment and Membership-Based Facilities.&rdquo;. Mixed: exempts direct-pay facilities from some licensing rules (a loosening) but sets a new patients' bill of rights policy those facilities must follow; a later section repeals it. Net effect not settled by the rules.
          </li>
          <li>
            <b>HB 1194</b> (<a href="https://gc.nh.gov/bill_status/legacy/bs2016/billText.aspx?sy=2026&id=1956&txtFormat=html">official text</a>): &ldquo;only to the extent of 10 percent of the amount of the assessment for each of the 10 consecutive calendar years immediately following the year in which the assessment was paid&rdquo;. Changes how insurers' guaranty-association tax credit is spread over time (now 10 percent a year for 10 years, replacing a 20 percent rule). It may delay credits (rule 4) or just re-time them; the text does not show a net cut.
          </li>
          <li>
            <b>HB 1380</b> (<a href="https://gc.nh.gov/bill_status/legacy/bs2016/billText.aspx?sy=2026&id=2130&txtFormat=html">official text</a>): &ldquo;the selectmen shall appraise all taxable real property, including both improvements and the underlying land&rdquo;. Switches property assessment from market value to replacement or cost-based value. Individual bills could rise or fall; the text does not show a tax increase, and the rules do not cover a change in valuation method.
          </li>
          <li>
            <b>HB 1587</b> (<a href="https://gc.nh.gov/bill_status/legacy/bs2016/billText.aspx?sy=2026&id=2107&txtFormat=html">official text</a>): &ldquo;A public body or agency may charge actual costs for redaction and processing of body-worn camera requests in accordance with paragraph IV.&rdquo;. Lets agencies charge records requesters for redaction costs. Rule 4 covers authorized charges only for utility ratepayers, and records requests are voluntary, so it is unclear whether this counts or falls under the opt-in exclusion.
          </li>
          <li>
            <b>HB 1771</b> (<a href="https://gc.nh.gov/bill_status/legacy/bs2016/billText.aspx?sy=2026&id=2344&txtFormat=html">official text</a>): &ldquo;The department shall provide an annual notice to licensed child care providers of the option to request a waiver of the child care staffing&rdquo;. Removes the scheduled repeal of existing child care staffing ratios, so a current requirement stays in force. Nothing new is added, but a scheduled loosening is cancelled; the rules do not say whether that counts.
          </li>
          <li>
            <b>HB 1378</b> (<a href="https://gc.nh.gov/bill_status/legacy/bs2016/billText.aspx?sy=2026&id=2252&txtFormat=html">official text</a>): &ldquo;A parent or legal guardian of a minor child shall be entitled to have full access to the medical records of their minor child or ward&rdquo;. Grants parents a right of access to a minor's medical records. Providers would have to comply, but the text states a right rather than a duty or ban, so the rules do not clearly settle it.
          </li>
          </ul>
        </li>
        <li>
          The 113 bills that were read in full in earlier runs, before the Dec 7, 2026 rules, and contain ban-type or
          prohibition lines were re-checked against rule 2 on Dec 7, 2026. 40 are now flagged and 73 are not flagged. Every
          2026 bill has now been tested under the current rules.
        </li>
        <li>
          <a href={href.flag("HB1179")}>HB 1179</a> is also shown as "unconfirmed": the official docket lists the committee
          reports (02/11/2026) but no floor vote. The marker for <a href={href.flag("HB1533")}>HB 1533</a> is placed at the
          district level because the prime sponsor's member page lists no town.
        </li>
        <li>
          2027 LSRs (Dec 10, 2026): all 1,225 LSR titles on the official list of bill requests were screened by title under
          the same test and rules. 80 are flagged as provisional (title only). 150 are not flagged and are held as judgment
          calls: 125 titles that the written rules do not clearly settle (most read &ldquo;relative to&rdquo; and do not say
          what the bill would do), and 25 titles that would qualify but whose prime sponsor&rsquo;s party or town cannot yet
          be verified on gc.nh.gov (blank member pages for newly seated members). The rest are not flagged. Each one is in
          the screening log.
        </li>
        <li>
          LSRs <a href={href.flag("2027-0047")}>2027-0047</a> and <a href={href.flag("2027-0181")}>2027-0181</a>, flagged on
          Dec 6, 2026, are on the official{" "}
          <a href="https://gc.nh.gov/lsr_search/lsr_results.aspx?i=1">Withdrawn LSRs</a> page. They stay in the legislator
          records, now shown as Failed (withdrawn), and appear on the map only with &ldquo;Show historical&rdquo;.
        </li>
        <li>Every 2027 LSR is title only. Each will be re-tested when its text is released in January 2027.</li>
      </ul>
    </div>
  );
}
