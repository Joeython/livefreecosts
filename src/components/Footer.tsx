import { SITE, TILES } from "../config";
import { href } from "../lib/router";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-row">
          <span className="mono">Last updated: {SITE.lastUpdated}</span>
          <span className="mono">Methodology {SITE.methodologyVersion}</span>
          <a href={href.methodology()}>How flags are decided</a>
          <a href={href.methodology("corrections")}>Request a correction</a>
        </div>
        <div className="footer-row dim">
          Corrections: <span className="mono">{SITE.correctionsEmail}</span> <span className="placeholder">placeholder</span>
        </div>
        <div className="footer-row dim">
          Bill data: New Hampshire General Court (gc.nh.gov). Boundaries: U.S. Census Bureau TIGER/Line 2024 (public domain).
          Basemap: © OpenStreetMap contributors{TILES.id === "carto" ? ", © CARTO" : ""}.
        </div>
        <div className="paidfor" role="note">
          <div>{SITE.paidForBy}</div>
          <div>{SITE.disclaimer}</div>
        </div>
      </div>
    </footer>
  );
}
