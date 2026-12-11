// Site-wide settings. Edit these before launch.

/**
 * The current legislative session. Change this one value (for example to "2027") to move the
 * map's default session. Bills from earlier sessions then appear under the "Prior sessions" chip,
 * which "Show historical" also turns on. See README "Changing the current session".
 */
export const CURRENT_SESSION: "2026" | "2027" = "2027";

export const SITE = {
  name: "NH Bill Map",
  tagline: "See what's been filed for your town",
  lastUpdated: "Tuesday, Dec 10, 2026 (ET)",
  methodologyVersion: "v0.3",
  // PLACEHOLDER: set a real, monitored inbox before launch.
  correctionsEmail: "corrections@livefreescosts.com",
  // PLACEHOLDER: the "Paid for by" line must be reviewed before launch.
  paidForBy: "Informational site — not paid political advertising.",
  // PLACEHOLDER: disclaimer text must be reviewed before launch.
  disclaimer:
    "This site tracks publicly available New Hampshire legislation and applies a published methodology. It is for informational purposes and does not advocate for or against any candidate, party, or measure. Not affiliated with the New Hampshire General Court. Every flag links to the official record.",
  unscreenedNote: "Every 2026 bill has been checked against the official bill text and tested under the current flag test, including the Dec 7, 2026 decision rules. 15 bills that the written rules do not clearly settle are not flagged and are listed under Open items on the Sources page.",
};

// Basemap tiles. Attribution must stay visible on every map.
//
// CARTO "dark_all" is the intended dark basemap. Since Sept 2026 CARTO requires a free API key
// (request one at https://carto.com/basemaps/apikey). Put it in a .env file as
//   VITE_CARTO_KEY=your_key
// or set VITE_CARTO_KEY in your host's build settings. Without a key, CARTO draws an
// "API key required" watermark, so the site falls back to standard OpenStreetMap tiles
// darkened with a CSS filter. See README "Licensing" for the usage terms of both.
const CARTO_KEY = (import.meta.env.VITE_CARTO_KEY as string | undefined)?.trim();

export interface TileConfig {
  id: "carto" | "osm";
  url: string;
  attribution: string;
  subdomains: string;
  /** CSS class added to the tile pane (used to darken light OSM tiles). */
  className?: string;
}

export const TILES: TileConfig = CARTO_KEY
  ? {
      id: "carto",
      url: `https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(CARTO_KEY)}`,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: "abc",
    }
  : {
      id: "osm",
      url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      subdomains: "abc",
      className: "tiles-darken",
    };

export const GEO_ATTRIBUTION =
  'Boundaries: <a href="https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html">U.S. Census Bureau TIGER/Line 2024</a>';

// [south, west], [north, east]
export const VIEW_SE_NH: [[number, number], [number, number]] = [[42.69, -71.62], [43.32, -70.70]];
export const VIEW_STATEWIDE: [[number, number], [number, number]] = [[42.69, -72.56], [45.31, -70.61]];
