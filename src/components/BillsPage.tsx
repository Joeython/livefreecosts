import { FLAGS } from "../data";
import { CRIT_LABEL, displayName, primeOf } from "../lib/logic";
import { href } from "../lib/router";

export default function BillsPage() {
  return (
    <div className="page">
      <h1 className="page-title">Flagged bills</h1>
      <p className="lead">
        {FLAGS.length} flags: {FLAGS.filter((f) => !f.provisional).length} filed 2026 bills with verified text and{" "}
        {FLAGS.filter((f) => f.provisional).length} provisional 2027 LSRs (title only). Click a bill to see it on the map with
        its quoted evidence.
      </p>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Bill</th>
              <th>Session</th>
              <th>Prime sponsor</th>
              <th>Town</th>
              <th>Criterion</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {FLAGS.map((f) => {
              const p = primeOf(f);
              return (
                <tr key={f.id}>
                  <td className="mono nowrap">
                    <a href={href.flag(f.id)}>{f.num}</a>
                  </td>
                  <td className="small">{f.provisional ? "2027 LSR (provisional)" : "2026"}</td>
                  <td>
                    {p ? (
                      <>
                        <a href={href.record(p.id)}>{displayName(p)}</a>
                        <div className="small dim">
                          {p.party} · {p.district}
                        </div>
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    {f.town}
                    <div className="small dim">{f.county}</div>
                  </td>
                  <td className="small">{f.criteria.map((c) => CRIT_LABEL[c]).join(" + ")}</td>
                  <td className="small sub">{f.status}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="small dim">
        Party is shown only as listed on the official member or Senate district page. Markers sit at a town the prime
        sponsor represents, taken from that official page. HB 1415 (an optional veterans plate fee) was reviewed and is
        not flagged; see <a href={href.methodology("examples")}>Methodology</a>.
      </p>
    </div>
  );
}
