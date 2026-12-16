import { CURRENT_SESSION, SITE } from "../config";
import { FLAGS } from "../data";
import { defaultViewSentence, sessionCountParts, sessionsCoveredText } from "../lib/sessionFilter";
import { href } from "../lib/router";

const TOC: [string, string][] = [
  ["test", "The flag test"],
  ["restrict", "Criterion (c): restrictions on individuals"],
  ["opt-in", "Opt-in exclusion"],
  ["rules", "Decision rules (Dec 7, 2026)"],
  ["examples", "What does and does not qualify"],
  ["every-sponsor", "Applied to every sponsor"],
  ["tallies", "How legislator tallies are counted"],
  ["data", "Data sources and session covered"],
  ["verification", "How each flag is verified"],
  ["not-mean", "What a flag does not mean"],
  ["changelog", "Update cadence and changelog"],
  ["corrections", "Request a correction"],
];

function H({ id, children }: { id: string; children: string }) {
  return (
    <h2 id={id} className="section-h">
      <a href={href.methodology(id)} className="anchor">
        {children}
      </a>
    </h2>
  );
}

export default function MethodologyPage() {
  return (
    <div className="page prose">
      <div className="eyebrow">METHODOLOGY {SITE.methodologyVersion} · LAST UPDATED {SITE.lastUpdated.toUpperCase()}</div>
      <h1 className="page-title">How flags are decided</h1>
      <p className="lead">
        Every flag on this map comes from one written test. The test is the same for every legislator, and every flag can
        be checked against the official record in one click.
      </p>
      <nav className="toc" aria-label="On this page">
        {TOC.map(([id, label]) => (
          <a key={id} href={href.methodology(id)}>
            {label}
          </a>
        ))}
      </nav>
      {/* Status box, moved here from the map page hero (Dec 10, 2026) so the map sits right under the hero on mobile. */}
      <div className="notice slim" role="note">
        <span className="notice-lead mono">STATUS</span>
        <span>
          {sessionCountParts(FLAGS).join(" and ")}. {SITE.unscreenedNote}
        </span>
      </div>

      <H id="test">The flag test</H>
      <ol>
        <li>
          <strong>(a) Tax or fee:</strong> the bill's text or its LBA fiscal note creates or raises a tax or fee paid by
          residents or businesses.
        </li>
        <li>
          <strong>(b) Regulation:</strong> the bill's text or fiscal note adds a new license, permit, mandate or reporting
          requirement on residents or businesses.
        </li>
        <li>
          <strong>(c) New restriction on individuals:</strong> once the bill takes effect, an individual could no longer
          lawfully do something they can lawfully do today, or would have to do, buy, surrender, register or get approval
          for something first. See the next section.
        </li>
        <li>
          A bill meeting any criterion gets a flag. Each flag records which criteria it meets, with a quoted line or
          fiscal-note figure. A bill that affects both individuals and businesses can meet both (b) and (c).
        </li>
      </ol>

      <H id="restrict">Criterion (c): new restriction on individuals</H>
      <p>
        A bill is also flagged if, once it takes effect, an individual could no longer lawfully do something they can
        lawfully do today, or would have to do, buy, surrender, register or get approval for something first. This covers
        bans and limits on owning, buying, possessing, carrying, using or operating personal property, and new
        requirements or prohibitions on personal activities. Rules that apply only on public property count, and the flag
        notes where, for example &ldquo;applies only in public areas of state buildings&rdquo;. The test is the same for
        every topic. It asks only what changes for the individual, not whether the restriction is popular or meant to
        protect someone else.
      </p>
      <div className="proscons">
        <div className="pc pros">
          <div className="pc-h mono">COUNTS UNDER (c)</div>
          <ul>
            <li>
              A ban on owning or buying a type of product (<a href={href.flag("2027-0570")}>LSR 2027-0570</a>,
              armor-piercing ammunition), even though penalties would enforce it.
            </li>
            <li>
              A new requirement on drivers, such as carrying insurance or wearing a seat belt (2027-1522, 2027-0864).
            </li>
            <li>
              A minimum age or operating rule for something people can do today, such as the gambling age (2027-0765) or
              e-bike operation (2027-1147).
            </li>
            <li>
              A rule that applies only on public property, such as scented products in public areas of state buildings
              (2027-1197), flagged with a place note.
            </li>
          </ul>
        </div>
        <div className="pc cons">
          <div className="pc-h mono">DOES NOT COUNT UNDER (c)</div>
          <ul>
            <li>
              Bans that only stop a business from selling something while people may still own or use it (LSR 2027-0026,
              lab-grown meat; 2027-0494, plastic bags). These stay under (b), regulation.
            </li>
            <li>
              Criminal law on its own: new crimes, criminal penalties and classifying a drug as a controlled substance.
            </li>
            <li>Court procedure or liability changes, such as LSR 2027-0436 (limits on lawsuits).</li>
            <li>Bills that loosen or remove a restriction. These are never flagged.</li>
            <li>
              Rules that bind only government, local-option bills and election rules, as under the decision rules below.
            </li>
            <li>
              Rules that apply to people only in their job, a licensed profession or a business activity stay under (b).
              Example: <a href={href.flag("HB1252")}>HB 1252</a> (2026), English-only commercial driver&rsquo;s license tests.
            </li>
          </ul>
        </div>
      </div>

      <H id="opt-in">Opt-in exclusion</H>
      <p>
        A fee or charge paid only by people who voluntarily choose an optional add-on product or upgrade does not qualify.
        Examples are specialty, vanity or decal plates, and optional programs.
      </p>
      <p>
        Mandatory fees and taxes still qualify, including <strong>new or increased charges on use of public facilities or
        services</strong>, such as state park parking. Fees required to work, operate a business, or comply with a law
        still qualify.
      </p>

      <H id="rules">Decision rules (Dec 7, 2026)</H>
      <p>
        These rules settle cases the three criteria leave open. They apply to every bill and every sponsor in the same way.
      </p>
      <ol>
        <li>
          <strong>Local options and enabling bills are not flagged.</strong> A bill that only lets a town, city, school
          district or other local body choose to adopt a tax, fee or rule creates nothing by itself. These bills are left
          off the map.
        </li>
        <li>
          <strong>Bans and prohibitions on businesses are flagged as regulation</strong> (criterion b), and bans and
          limits on what individuals can do are flagged under criterion (c). The flag quotes the line that sets the
          prohibition. A ban on an otherwise lawful product, sale, business practice,
          property use or activity is flagged, even when criminal penalties enforce it. Higher penalties, new crimes for
          conduct that is already unlawful or harms others (such as trespass, theft or fraud), and restrictions placed on
          people convicted of crimes are treated as penalties and are not flagged.
        </li>
        <li>
          <strong>Who pays does not matter.</strong> A new or increased mandatory tax, fee or charge on any private party
          counts, including nonprofits, nonresidents and out-of-state businesses. Examples: HB 1293 (charitable property
          over $1,000,000) and HB 1200 (fewer days before visiting boats must register).
        </li>
        <li>
          <strong>Hidden increases count as tax or fee increases.</strong> This covers widening who pays, shortening an
          exemption, narrowing a tax preference, or cutting a collection or retention allowance so the state collects more
          from private parties. Example: HB 1063 cuts the meals and rooms operator allowance from 3 to 1.5 percent. A charge
          on utility customers' bills that a bill imposes or authorizes also counts as a charge on private parties (for
          example, HB 1539's per-kilowatt-hour charge on retail customers). This applies even when the charge replaces
          another way of recovering the same costs, because customers still pay it. A rule change that only re-times or
          re-labels an existing charge, with no new or larger payment shown in the text, is not counted.
        </li>
        <li>
          <strong>Duties on officials, boards and state agencies are not flagged</strong> unless private parties must pay
          or comply. Examples: HB 1051 is flagged because volunteers and contractors must undergo record checks and may
          be charged their cost. HB 1802 (training for local board members) is not. For the education freedom account
          program, RSA 194-F:1, XII says the program is administered by the "scholarship organization". RSA 77-G:1, XVII
          defines that as "a charitable organization" exempt under section 501(c)(3), which is a private entity, so
          reporting duties on the program administrator (SB 576, HB 1578) or the scholarship organization (HB 1490, HB
          1513) are flagged.
        </li>
        <li>
          <strong>Election and campaign rules are not flagged.</strong> This covers donor disclosure, committee
          registration or certification, and candidate filings. These bills are left off the map.
        </li>
      </ol>
      <p>
        Bills that none of these rules settles are not flagged. They are kept on a short list, with a quote and a reading
        of the text, for a decision.
      </p>

      <H id="examples">What does and does not qualify</H>
      <div className="proscons">
        <div className="pc pros">
          <div className="pc-h mono">QUALIFIES</div>
          <ul>
            <li>
              <a href={href.flag("HB1751")}>HB 1751</a> (2026): a 5 percent public safety surcharge on all paid parking at
              state park facilities. A new or increased charge on use of a public facility qualifies. Criterion (a).
            </li>
            <li>
              <a href={href.flag("HB1480")}>HB 1480</a> (2026): changes the meals and rooms tax from [8.5] to 9 percent.
              Criterion (a).
            </li>
            <li>
              <a href={href.flag("HB1620")}>HB 1620</a> (2026): a residential heating oil underground tank "shall be
              removed" once out of use. Criterion (b).
            </li>
            <li>
              <a href={href.flag("HB1838")}>HB 1838</a> (2026): a new $1 fee on all private passenger vehicle
              registrations. Criterion (a). The vanity-plate increase in the same bill is excluded (see the other column).
            </li>
          </ul>
        </div>
        <div className="pc cons">
          <div className="pc-h mono">DOES NOT QUALIFY</div>
          <ul>
            <li>
              HB 1415 (2026): a $60 fee for an optional veterans specialty plate, paid only by people who choose that
              plate. Opt-in exclusion.
            </li>
            <li>
              The vanity-plate fee increase in HB 1838 ($60 to $65) is the same kind of optional add-on and is excluded.
              The bill remains flagged for the $1 fee that applies to all private passenger registrations.
            </li>
            <li>HB 1199 (2026): a fee charged to other state agencies, not to residents or businesses.</li>
            <li>SB 471 (2026): only authorizes towns to adopt a fee by local ordinance, so the bill itself creates no fee.</li>
            <li>Tax credits, fee repeals, rate cuts, studies, commissions, and duties that bind only state agencies.</li>
          </ul>
        </div>
      </div>

      <H id="every-sponsor">Applied to every sponsor, regardless of party</H>
      <p>
        Every 2026 bill text that was screened went through the same pattern search and the same human check, whatever the
        sponsor's party. The resulting list is whatever the test returns; it is not balanced or curated by party. Party
        appears only as a plain field copied from the official member or Senate district page, and the site never
        describes a legislator.
      </p>

      <H id="tallies">How legislator tallies are counted</H>
      <ul>
        <li>
          The criteria column counts flags under each criterion; a flag that meets more than one counts under each.
        </li>
        <li>
          Prime-sponsor flags and cosponsor flags are counted in separate columns. The headline figure is the
          prime-sponsor count.
        </li>
        <li>
          Cosponsors are included only when they are named on the official bill page (the SPONSORS line). 2027 LSRs list a
          prime sponsor only, so they have no verified cosponsors yet.
        </li>
        <li>
          The denominator Y in "X of Y bills filed as prime sponsor flagged" is the official count of House and Senate
          bills (HB and SB) that person filed as prime sponsor in that session. For 2026, Y comes from the General Court
          dynamic data dump (LsrsOnly.txt) fetched Dec 6, 2026. For 2027, Y is the count of House and Senate LSRs (HB and SB)
          filed as prime sponsor on the official LSR search, including withdrawn LSRs, as of Dec 10, 2026. It is shown only
          for current members. Constitutional amendments and resolutions are not included in Y. If
          Y cannot be verified it is shown as "n/a" and never estimated.
        </li>
        <li>
          Provisional 2027 LSRs are counted in the 2027 (and All sessions) view and are marked as title-only. They are not
          mixed into the 2026 X of Y figure.
        </li>
        <li>
          Outcomes are tallied for prime-sponsor flags only: killed (inexpedient to legislate or died on the table),
          signed, enacted over veto, vetoed (veto sustained), interim study, unconfirmed (final disposition not in the
          official data), other (for example, a committee of conference report that was not signed), or LSR filed.
        </li>
        <li>
          A flag is not a judgment of the legislator or their motives. Filing a bill is not passage. Every record shows the
          bill's status. These counts are not a ranking.
        </li>
        <li>
          {SITE.unscreenedNote} A legislator's count can change if one of those bills is flagged later. Legislators added in screening runs 2 and 3 have
          their 2026 Y counted from the official sponsor and LSR dumps (prime sponsor, HB and SB only). Their 2027 Y is shown
          as n/a when they are not a current member on the official LSR search. Towns for some cosponsors are not yet recorded; their official
          member page is linked. A few sponsors on the official sponsor list are missing from the legislator roster dump;
          their party is shown as "not listed in roster".
        </li>
      </ul>

      <H id="data">Data sources and session covered</H>
      <ul>
        <li>
          NH General Court data dumps (LSRs, sponsors, docket and legislators):{" "}
          <a href="https://gc.nh.gov/dynamicdatadump/" target="_blank" rel="noreferrer">
            gc.nh.gov/dynamicdatadump
          </a>
        </li>
        <li>Bill text and LBA fiscal notes from the official bill text page for each 2026 bill.</li>
        <li>
          2027 LSR titles and prime sponsors from the official list of all bill requests,{" "}
          <a href="https://gc.nh.gov/lsr_search/LSR_Results.aspx" target="_blank" rel="noreferrer">
            gc.nh.gov/lsr_search/LSR_Results.aspx
          </a>{" "}
          (1,225 LSRs listed on Dec 10, 2026; bill text not yet released), and the{" "}
          <a href="https://gc.nh.gov/lsr_search/lsr_results.aspx?i=1" target="_blank" rel="noreferrer">
            Withdrawn LSRs
          </a>{" "}
          page (175 on Dec 10, 2026).
        </li>
        <li>
          Member pages (Towns Represented) and Senate district pages, used for towns, party, and district.
        </li>
        <li>Session covered: {sessionsCoveredText(FLAGS)}.</li>
        <li>Map boundaries: U.S. Census Bureau TIGER/Line 2024 county subdivisions (public domain).</li>
      </ul>

      <H id="verification">How each flag is verified</H>
      <ol className="steps">
        <li>
          <strong>Screen.</strong> Pattern search of bill text and fiscal notes for fees, rate increases, licenses,
          registrations and reporting duties.
        </li>
        <li>
          <strong>Apply the test by hand.</strong> A person reads the section and decides whether criterion (a), (b) or (c) is
          met, and whether the opt-in exclusion applies.
        </li>
        <li>
          <strong>Quote the evidence.</strong> The exact bill-text line or fiscal-note figure is copied verbatim with its
          section.
        </li>
        <li>
          <strong>Second check.</strong> A second reviewer opens the official link and confirms the quote before
          publishing.
        </li>
        <li>
          <strong>Label status and session.</strong> Latest docket action with its date. A 2027 LSR stays provisional until
          its text is released and re-tested.
        </li>
      </ol>

      <H id="not-mean">What a flag does not mean</H>
      <ul>
        <li>It is not a judgment of the legislator, their motives or their record.</li>
        <li>Filing is not passage. Most flagged bills here were killed or sent to study, and every flag shows its status.</li>
        <li>It does not say the policy is good or bad. Some flagged bills also cut another tax; the popup shows both.</li>
        <li>
          The map's status filters (Active, Signed into law, Failed / Killed) and the "Show historical" toggle exist only to
          help people navigate. A bill is flagged for what it would do, whether or not it passed. {defaultViewSentence(FLAGS, CURRENT_SESSION)} Legislator
          records always show the full history with outcomes.
        </li>
      </ul>

      <H id="changelog">Update cadence, last updated, and changelog</H>
      <p>
        Last updated: {SITE.lastUpdated}. Planned cadence: weekly on Mondays, and daily during the legislative session from
        January to June.
      </p>
      <div className="changelog">
        <div className="cl-date mono">Dec 15, 2026 · weekly update: 2 requests got bill numbers, 1 withdrawn, 6 new provisional flags</div>
        <ul>
          <li>
            Weekly check of the official LSR list. Two flagged 2027 requests now have bill numbers and released text, and
            both still meet the flag test: LSR 2027-0298 is now SB 44 (kratom) and LSR 2027-0254 is now SB 24 (charity game
            dates). They are now shown as solid verified flags, and their links are unchanged. LSR 2027-1251 (septage haulers)
            was withdrawn by its sponsor, so it is marked withdrawn and shown under Failed.
          </li>
          <li>
            Six requests that met the flag test but were held because their sponsors&rsquo; details were not yet listed now
            have sponsor information and were added as provisional (title only) flags: LSR 2027-0864, 2027-1264, 2027-1391,
            2027-1486, 2027-1491 and 2027-1559. Flags on 2027 requests stay provisional until the bill text is released.
          </li>
        </ul>
        <div className="cl-date mono">Dec 14, 2026 · link previews for each legislator record</div>
        <ul>
          <li>
            Each legislator record now has its own link, livefreecosts.com/rep/ followed by the legislator&rsquo;s
            official General Court id (for example livefreecosts.com/rep/9874), that opens their record. When that link
            is posted on X, Facebook or other sites, the preview shows a picture of the record: name, party, district,
            towns, and the same flag counts the record page shows. The record page now has the same three share buttons
            as the flags: Share on X, Share on Facebook, and Copy link. A flag is not a judgment of the legislator, and
            the images are made when the site is built from the same data as the map.
          </li>
        </ul>
        <div className="cl-date mono">Dec 13, 2026 · statewide map fits New Hampshire more closely</div>
        <ul>
          <li>
            The statewide map now fits New Hampshire more closely, so less of the surrounding area shows around
            the state when the map opens or when you press &ldquo;Statewide&rdquo;. The flags, counts and filters are
            unchanged.
          </li>
        </ul>
        <div className="cl-date mono">Dec 13, 2026 · map opens statewide</div>
        <ul>
          <li>
            The map now opens on the whole state instead of Southeast New Hampshire; the &ldquo;SE NH&rdquo; button
            still zooms to the southeast. Zoomed out, a town with several flags is shown as one flag with a number for
            how many it holds, so the flags no longer spill off the edge of the map. Click that flag, or zoom in, to
            see each one. The counts, the filters and the list of flags are unchanged and still count every flag.
          </li>
        </ul>
        <div className="cl-date mono">Dec 13, 2026 · link previews for each flag</div>
        <ul>
          <li>
            Each flag now has its own link, livefreecosts.com/flag/ followed by its number (for example
            livefreecosts.com/flag/2027-0240), that opens its card on the map. When that link is posted on X, Facebook
            or other sites, the preview shows a picture of the flag&rsquo;s card: its number, title, criteria and prime
            sponsor. The share buttons and Copy link now use this link. The images are made when the site is built from
            the same data as the map; no outside image service is used.
          </li>
        </ul>
        <div className="cl-date mono">Dec 13, 2026 · share buttons on each flag</div>
        <ul>
          <li>
            Each flag now has three small share buttons next to its bill or LSR number, on the map popup and on the full
            flag card: Share on X, Share on Facebook, and Copy link. They open X or Facebook with a short, neutral post
            and the flag&rsquo;s link already filled in, or copy that link. No share scripts or tracking are loaded.
          </li>
        </ul>
        <div className="cl-date mono">Dec 11, 2026 · criterion (c) added</div>
        <ul>
          <li>
            Added a third flag criterion, (c) new restriction on individuals, with its own amber RESTRICT tag and filter
            chip. It applies the same way to every topic. Existing flags that already fit it carry the new tag, and 4 more
            2027 LSRs were added as provisional, title-only flags. Bans that only stop a business from selling something,
            criminal law on its own and bills that loosen a rule are not flagged under (c). A flag can now carry a short
            place note for rules that apply only in one place.
          </li>
          <li>
            Legislator records now count flags under each criterion; a flag that meets more than one counts under each.
          </li>
        </ul>
        <div className="cl-date mono">Dec 10, 2026 · v0.3 · 2027 LSR scan and 2027 default view</div>
        <ul>
          <li>
            Screened all 1,225 2027 LSRs on the official list of bill requests (gc.nh.gov/lsr_search/LSR_Results.aspx) by
            title and prime sponsor, statewide, under the same test and the Dec 7 rules. 80 LSRs whose titles clearly meet
            the test were added as provisional, title-only flags (hollow dashed markers); each quotes its title and links
            the official list. 150 are held unflagged as judgment calls, including 25 whose prime sponsor&rsquo;s party or
            town cannot yet be verified on gc.nh.gov.
          </li>
          <li>
            Correction: the two 2027 LSRs on the map since Dec 6 (2027-0047 and 2027-0181) came from the official Withdrawn
            LSRs page. They are now marked Failed (withdrawn) and hidden unless &ldquo;Show historical&rdquo; is on. 2027
            denominators in the legislator records were recounted from the current lists (HB and SB LSRs filed as prime
            sponsor, including withdrawn ones).
          </li>
          <li>
            The default map view is now the current session, 2027: LSRs (and later numbered bills) that are Active or Signed
            into law. 2026 bills that are Active or Signed into law are one click away under &ldquo;2026 bills (prior
            session)&rdquo;; clicking that chip again returns to 2027. Failed, killed and withdrawn items, and older
            sessions, stay behind &ldquo;Show historical&rdquo;. Live counts update with every filter. Legislator records
            are unfiltered and include the new LSRs.
          </li>
        </ul>
        <div className="cl-date mono">Dec 8, 2026 · v0.3 · status and session filter</div>
        <ul>
          <li>
            Added a status filter to the map: chips for Active, Signed into law and Failed / Killed (each with its count),
            and a "Show historical (prior sessions + failed)" toggle. Status comes from the official docket (gc.nh.gov).
            Signed includes enacted over veto. Failed includes killed (inexpedient to legislate), vetoed and sustained,
            died on the table, and interim study. Bills with no final disposition in the official docket are Active and
            labeled "status unconfirmed".
          </li>
          <li>
            The default map view is 2026 bills that are Active or Signed into law. Failed bills and the 2027 LSRs are
            hidden until selected. The live count "N of 157 flags shown" appears on the map and at the top of "Flags in
            view". The filter is written to the URL query string (for example ?status=active,signed&amp;session=2026) so a
            link can open a filtered view.
          </li>
          <li>
            Legislator records are unchanged and show the full history with outcomes. No flags were added or removed, and
            the 15 bills not settled by the written rules remain unflagged.
          </li>
        </ul>
        <div className="cl-date mono">Dec 7, 2026 · v0.3 · rule 2 re-check (run 5)</div>
        <ul>
          <li>
            Re-checked the 113 bills that were read in full in earlier runs, before the Dec 7, 2026 rules, and contain
            ban-type lines, against rule 2 as written above, using the official bill text. 40 are now flagged and 73 are not
            flagged. Some of the 40 are flagged for a new mandate, reporting duty or license on businesses, or for a new tax
            or a narrowed tax preference, under criterion (b), rule 3 or rule 4, not for a ban.
          </li>
          <li>
            HB 1018: the evidence now quotes the full prohibiting sentence, the opening sentence of RSA 430:41, I ("It shall
            be unlawful for any person to distribute, sell, or offer for sale… any of the following:"), from the official RSA
            page, together with the new subparagraph (f) from the bill text.
          </li>
          <li>
            The 15 bills not settled by the written rules were not changed; they remain unflagged pending a decision.
          </li>
          <li>
            The site now shows 155 verified 2026 flags (up from 115) and 2 provisional 2027 LSRs. Legislator records were
            added for 20 newly listed cosponsors, and 8 towns were added to the map.
          </li>
          <li>
            Every 2026 bill has now been checked against the official bill text and tested under the current flag test,
            including the Dec 7, 2026 decision rules.
          </li>
        </ul>
        <div className="cl-date mono">Dec 7, 2026 · v0.3 · decision rules and text re-check</div>
        <ul>
          <li>
            Added six written decision rules (see "Decision rules (Dec 7, 2026)"): local-option and enabling bills, duties on
            officials and agencies alone, and election and campaign rules are not flagged; bans on residents or businesses
            are flagged as regulation; any new or higher mandatory tax, fee or charge on private parties counts, including
            nonprofits, nonresidents and out-of-state businesses; widening who pays, shortening an exemption, cutting a
            collection allowance, and ratepayer charges a bill imposes or authorizes count as increases.
          </li>
          <li>
            Re-sorted the 64 bills held as judgment calls under these rules, using quoted official text: 38 are now flagged,
            17 are not flagged, and 9 are still not settled by the rules. Those 9 are not flagged and are listed on the
            Sources page.
          </li>
          <li>
            Re-checked against the official bill text the 466 bills first ruled out from their titles (plus 3 rows whose
            notes cited the title). 19 are now flagged, 444 are not flagged, and 6 are not settled by the rules. Bills with
            priority keywords and Rockingham County sponsors were read first.
          </li>
          <li>
            The site now shows 115 verified 2026 flags (up from 58) and 2 provisional 2027 LSRs. Legislator records were
            added for 63 newly listed sponsors, and 18 towns were added to the map.
          </li>
          <li>
            "Flags in view" now shows each prime sponsor's party code from the official roster after the name, for example
            "Rep. Bridle (R)". No label is shown when the roster lists no party. The legislator records table now opens
            sorted by prime-sponsor flags (high to low), then cosponsor flags (high to low), then last name; the other sorts
            are still available. The home page notice now reads "One written test, applied to every sponsor in every party."
          </li>

        </ul>
        <div className="cl-date mono">Dec 6, 2026 · v0.2 · screening run 3</div>
        <ul>
          <li>
            Screened the last 375 2026 bills against the v0.2 test, so all 1,155 now have a first screening. 78 were read in
            the official text and 297 were ruled out or held from their titles alone. 22 were added as flags, each with a
            quoted line from the official bill text, which brings the total to 58 verified 2026 flags.
          </li>
          <li>
            Another 34 bills were held for a decision instead of flagged. These include bans, rulemaking-only bills,
            local options, duties that fall mainly on charitable hospitals, and changes to tax preferences. They are not on the map.
          </li>
          <li>
            Legislator records were added for 64 newly listed sponsors. Towns for prime sponsors come from official member
            pages. For HB 1533, the member page lists no town, so the marker sits in Chichester, the first town listed for
            Merrimack 13 in RSA 662:5.
          </li>
        </ul>
        <div className="cl-date mono">Dec 6, 2026 · v0.2 · screening run 2</div>
        <ul>
          <li>
            Screened 251 more 2026 bills against the v0.2 test (780 of 1,155 screened; 375 remain). 23 of them were added
            as flags, each with a quoted line from the official bill text. HB 1594 was also added after the prior EV fee
            was confirmed on the official RSA page.
          </li>
          <li>
            Some bills were held for a decision instead of flagged. These include enabling-only or local-option bills,
            bans, new duties on political committees, and a tax on charitable property. They are not on the map.
          </li>
          <li>Added the outcomes "enacted over veto" (HB 2026) and "vetoed (veto sustained)" (SB 627).</li>
          <li>Legislator records and denominators were updated for 71 newly listed sponsors.</li>
        </ul>
        <div className="cl-date mono">Dec 6, 2026 · v0.2</div>
        <ul>
          <li>Added legislator records: prime and cosponsor counts, criterion breakdown, prime-flag outcomes, and X of Y bills filed as prime sponsor.</li>
          <li>
            Added the opt-in exclusion to the flag test. New or increased charges on use of public facilities or services
            qualify; fees required to work, operate a business, or comply still qualify.
          </li>
          <li>Removed HB 1415 (optional $60 veterans specialty plate) from the flag list. It is now a "does not qualify" example.</li>
          <li>Narrowed HB 1838 to the new $1 fee on all private passenger vehicle registrations; the vanity-plate increase is excluded.</li>
          <li>Confirmed HB 1751 stays flagged as a charge on use of a public facility (state park parking).</li>
        </ul>
      </div>

      <H id="corrections">Request a correction</H>
      <p>
        Email <span className="mono">{SITE.correctionsEmail}</span>.
        Include the bill number, what is wrong, and a link to the official source. Corrections are acknowledged within 2
        business days and logged in the changelog with the date and the change.
      </p>
    </div>
  );
}
