import { useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { GeoJSON, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { FLAGS, TOWN_POINTS } from "../data";
import { GEO_ATTRIBUTION, SITE, TILES, VIEW_SE_NH, VIEW_STATEWIDE } from "../config";
import type { Criterion, Flag } from "../types";
import type { MapSession } from "../lib/sessionFilter";
import { CRIT_LABEL, flagById, primeOf, shortNameParty } from "../lib/logic";
import {
  DEFAULT_FILTER,
  STATUS_LABEL,
  STATUS_ORDER,
  isHistorical,
  toggleHistorical,
  useMapFilter,
} from "../lib/filters";
import type { BillStatus } from "../types";
import { href } from "../lib/router";
import FlagDetail from "./FlagDetail";
import { Chip, CritTags } from "./ui";
import { SESSION_CHIPS, countShownText, inSession, visibleForFilter } from "../lib/filters";
import { nextSession, provisionalLegend, sessionCountParts, sessionEyebrow } from "../lib/sessionFilter";
import { CURRENT_SESSION } from "../config";

type GeoFC = FeatureCollection<Geometry, { name: string; county?: string }>;
type View = "se" | "state";

const COUNTIES = ["Belknap", "Carroll", "Cheshire", "Coos", "Grafton", "Hillsborough", "Merrimack", "Rockingham", "Strafford", "Sullivan"];
const BASE = import.meta.env.BASE_URL;

function flagIcon(f: Flag, selected: boolean, i: number, n: number): L.DivIcon {
  const dx = (i - (n - 1) / 2) * 14;
  const pole = selected ? "#22d3ee" : "#e4e4e7";
  const fill = f.provisional ? "none" : "#ef4444";
  const dash = f.provisional ? ' stroke-dasharray="2 1.5"' : "";
  const html =
    `<svg width="22" height="30" viewBox="0 0 22 30" aria-hidden="true">` +
    (selected ? `<circle cx="5" cy="26" r="4.5" fill="none" stroke="#22d3ee" stroke-width="1.4"/>` : "") +
    `<line x1="5" y1="26" x2="5" y2="3" stroke="${pole}" stroke-width="1.6"/>` +
    `<path d="M5 3 L19 7.5 L5 12 Z" fill="${fill}" stroke="#ef4444" stroke-width="1.4"${dash}/>` +
    `<circle cx="5" cy="26" r="2" fill="${pole}"/></svg>`;
  return L.divIcon({
    html,
    className: "flag-marker",
    iconSize: [22, 30],
    iconAnchor: [5 - dx, 26],
    popupAnchor: [dx + 4, -26],
  });
}

function featureBounds(fc: GeoFC | null, name: string): L.LatLngBounds | null {
  const f = fc?.features.find((x) => x.properties.name === name);
  return f ? L.geoJSON(f as Feature).getBounds() : null;
}

function MapController(props: {
  view: View;
  county: string;
  counties: GeoFC | null;
  selected: Flag | null;
  markers: RefObject<Record<string, L.Marker | null>>;
}) {
  const map = useMap();
  const { view, county, counties, selected, markers } = props;

  useEffect(() => {
    map.fitBounds(view === "se" ? VIEW_SE_NH : VIEW_STATEWIDE, { padding: [10, 10], animate: false });
  }, [map, view]);

  useEffect(() => {
    if (county === "All") return;
    const b = featureBounds(counties, county);
    if (b) map.fitBounds(b, { padding: [16, 16], animate: false });
  }, [map, county, counties]);

  useEffect(() => {
    if (!selected) return;
    const pt = TOWN_POINTS[selected.town];
    if (!pt) return;
    const narrow = window.matchMedia("(max-width: 900px)").matches;
    if (narrow) {
      // Center the marker, offset down so the popup above it has room.
      const z = Math.max(map.getZoom(), 8);
      const p = map.project(pt, z).subtract([0, 110]);
      map.setView(map.unproject(p, z), z, { animate: false });
      map.getContainer().scrollIntoView({ behavior: "smooth", block: "center" });
    } else if (!map.getBounds().pad(-0.1).contains(pt)) {
      map.setView(pt, Math.max(map.getZoom(), 9), { animate: false });
    }
    const t = window.setTimeout(() => markers.current?.[selected.id]?.openPopup(), 120);
    return () => window.clearTimeout(t);
    // view is a dependency so this re-runs after a SE NH / Statewide refit.
  }, [map, selected, markers, view]);

  return null;
}

export default function MapPage({ selectedId }: { selectedId: string | null }) {
  const [county, setCounty] = useState("All");
  const [crit, setCrit] = useState<"all" | Criterion>("all");
  const [filter, setFilter] = useMapFilter();
  const session = filter.session;
  // Clicking the selected chip again (e.g. "2026 bills (prior session)") returns to the current session.
  const setSession = (s: MapSession) => setFilter({ ...filter, session: nextSession(filter.session, s, CURRENT_SESSION) });
  const [view, setView] = useState<View>("se");
  const [counties, setCounties] = useState<GeoFC | null>(null);
  const [towns, setTowns] = useState<GeoFC | null>(null);
  const [geoError, setGeoError] = useState(false);
  const markers = useRef<Record<string, L.Marker | null>>({});

  useEffect(() => {
    let live = true;
    Promise.all([
      fetch(`${BASE}data/nh-counties.geojson`).then((r) => r.json()),
      fetch(`${BASE}data/nh-towns.geojson`).then((r) => r.json()),
    ])
      .then(([c, t]) => {
        if (!live) return;
        setCounties(c as GeoFC);
        setTowns(t as GeoFC);
      })
      .catch(() => live && setGeoError(true));
    return () => {
      live = false;
    };
  }, []);

  const selected = selectedId ? flagById(selectedId) ?? null : null;

  // Switch to statewide when a flag outside the SE view is opened.
  useEffect(() => {
    if (selected && selected.county !== "Rockingham" && county === "All") setView("state");
  }, [selected, county]);

  const statuses = filter.statuses;
  const visible = useMemo(
    () => visibleForFilter(FLAGS, filter, { county, crit }),
    [county, crit, filter],
  );
  // Chip counts: flags with that status in the selected session (all criteria and counties).
  const statusCount = (st: BillStatus) =>
    FLAGS.filter((f) => f.billStatus === st && inSession(f.session, session)).length;
  const toggleStatus = (st: BillStatus) =>
    setFilter({ ...filter, statuses: statuses.includes(st) ? statuses.filter((x) => x !== st) : [...statuses, st] });
  const historical = isHistorical(filter);
  const countText = countShownText(visible.length, FLAGS.length);

  const byTown = useMemo(() => {
    const m: Record<string, Flag[]> = {};
    visible.forEach((f) => (m[f.town] = m[f.town] ? [...m[f.town], f] : [f]));
    return m;
  }, [visible]);

  const flaggedTowns = useMemo(() => new Set(Object.keys(byTown)), [byTown]);
  const townStyle = useMemo(
    () => (feat?: Feature<Geometry, { name: string; county?: string }>) => {
      const hit = !!feat && flaggedTowns.has(feat.properties.name);
      return hit
        ? { color: "#ef4444", weight: 1, fillColor: "#ef4444", fillOpacity: 0.22 }
        : { color: "#3f3f46", weight: 0.4, fillOpacity: 0, opacity: 0.6 };
    },
    [flaggedTowns],
  );
  const countyStyle = useMemo(
    () => (feat?: Feature<Geometry, { name: string }>) => {
      const on = !!feat && feat.properties.name === county;
      return {
        color: on ? "#22d3ee" : "#71717a",
        weight: on ? 2 : 1,
        fillColor: "#18181b",
        fillOpacity: on ? 0.25 : 0.05,
      };
    },
    [county],
  );

  const reset = () => {
    setCounty("All");
    setCrit("all");
    setFilter({ statuses: [...DEFAULT_FILTER.statuses], session: DEFAULT_FILTER.session });
  };
  const tiles = TILES;
  const vw = typeof window === "undefined" ? 1200 : window.innerWidth;
  const popupMax = Math.min(340, vw - 120);
  const popupMin = Math.min(260, vw - 140);

  return (
    <div className="page">
      <section className="hero">
        <div className="eyebrow">{sessionEyebrow(FLAGS)}</div>
        <h1>See what's been filed for your town.</h1>
        <p className="lead">
          Each red flag is a filed bill that creates or raises a tax or fee, or adds a new license, permit, mandate or
          reporting requirement. One written test, applied to every sponsor in every party. Every flag links to the official record.
        </p>
        <div className="hero-links">
          <a className="btn" href={href.methodology()}>
            Read the methodology
          </a>
          <a className="btn ghost" href={href.records}>
            Legislator records
          </a>
        </div>
        <div className="notice slim" role="note">
          <span className="notice-lead mono">STATUS</span>
          <span>
            {sessionCountParts(FLAGS).join(" and ")}. {SITE.unscreenedNote}
          </span>
        </div>
      </section>

      <div className="filters" role="group" aria-label="Map filters">
        <label className="select">
          <span className="sr-only">County</span>
          <select value={county} onChange={(e) => setCounty(e.target.value)}>
            <option value="All">All counties</option>
            {COUNTIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        {(["all", "tax", "reg"] as const).map((c) => (
          <Chip key={c} active={crit === c} onClick={() => setCrit(c)}>
            {c === "all" ? "All criteria" : CRIT_LABEL[c]}
          </Chip>
        ))}
        {SESSION_CHIPS.map((c) => (
          <Chip key={c.value} active={session === c.value} onClick={() => setSession(c.value)}>
            {c.label}
          </Chip>
        ))}
        <span className="divider" />
        {/* Label and chips share one wrapping group so "STATUS" never sits alone on its own row. */}
        <span className="status-group" role="group" aria-labelledby="status-filter-label">
          <span className="filter-label mono" id="status-filter-label">
            STATUS
          </span>
          {STATUS_ORDER.map((st) => (
            <Chip key={st} active={statuses.includes(st)} onClick={() => toggleStatus(st)}>
              {STATUS_LABEL[st]} <span className="chip-n">{statusCount(st)}</span>
            </Chip>
          ))}
        </span>
        <Chip active={historical} onClick={() => setFilter(toggleHistorical(filter))}>
          Show historical (prior sessions + failed)
        </Chip>
        <span className="divider" />
        <Chip active={view === "se"} onClick={() => { setCounty("All"); setView("se"); }}>
          SE NH
        </Chip>
        <Chip active={view === "state"} onClick={() => { setCounty("All"); setView("state"); }}>
          Statewide
        </Chip>
      </div>

      <div className="map-layout">
        <div className="map-card">
          <MapContainer
            className="map"
            bounds={VIEW_SE_NH}
            scrollWheelZoom={false}
            minZoom={6}
            maxZoom={13}
            maxBounds={[[41.8, -74.2], [46.2, -69.2]]}
          >
            <TileLayer
              url={tiles.url}
              attribution={`${tiles.attribution} · ${GEO_ATTRIBUTION}`}
              subdomains={tiles.subdomains}
              className={tiles.className}
              maxZoom={19}
            />
            {towns && <GeoJSON key={`t-${[...flaggedTowns].join()}`} data={towns} style={townStyle} interactive={false} />}
            {counties && (
              <GeoJSON
                key={`c-${county}`}
                data={counties}
                style={countyStyle}
                onEachFeature={(feat, layer) => {
                  const name = (feat.properties as { name: string }).name;
                  layer.bindTooltip(name, { sticky: true, className: "county-tip" });
                  layer.on("click", () => setCounty(name === county ? "All" : name));
                }}
              />
            )}
            {Object.entries(byTown).map(([town, list]) =>
              list.map((f, i) => {
                const pt = TOWN_POINTS[town];
                if (!pt) return null;
                return (
                  <Marker
                    key={f.id}
                    position={pt}
                    icon={flagIcon(f, selected?.id === f.id, i, list.length)}
                    title={`${f.num}, ${town}`}
                    alt={`${f.num}, ${town}`}
                    zIndexOffset={selected?.id === f.id ? 1000 : 0}
                    ref={(m) => {
                      markers.current[f.id] = m;
                    }}
                  >
                    <Popup maxWidth={popupMax} minWidth={popupMin} autoPanPadding={[12, 12]}>
                      <FlagDetail flag={f} compact />
                    </Popup>
                  </Marker>
                );
              }),
            )}
            <MapController view={view} county={county} counties={counties} selected={selected} markers={markers} />
          </MapContainer>
          <div className="map-count mono" aria-live="polite">
            {countText}
          </div>
          <div className="legend mono">
            <span>
              <span className="red">▶</span> filed bill, text verified
            </span>
            <span>
              <span className="red">▷</span> {provisionalLegend(FLAGS)}
            </span>
            <span>tap a flag · tap a county to filter</span>
            {geoError && <span className="red">Boundary files failed to load.</span>}
          </div>
        </div>

        <aside className="panel">
          {selected ? (
            <>
              <div className="panel-top">
                <a className="chip" href={href.home}>
                  All flags
                </a>
              </div>
              <FlagDetail flag={selected} />
            </>
          ) : (
            <>
              <div className="eyebrow dim" aria-live="polite">
                FLAGS IN VIEW · {countText.toUpperCase()}
              </div>
              {visible.length === 0 ? (
                <div style={{ marginTop: 12 }}>
                  <Chip active onClick={reset}>
                    Reset filters
                  </Chip>
                </div>
              ) : (
                <ul className="flag-list">
                  {visible.map((f) => {
                    const p = primeOf(f);
                    return (
                      <li key={f.id}>
                        <a href={href.flag(f.id)}>
                          <span className="mono num">{f.num}</span>
                          <span className="sub grow">
                            {f.town} · {p ? shortNameParty(p) : ""}
                          </span>
                          <span className="mono small red">
                            <CritTags criteria={f.criteria} />
                            {f.provisional ? " · LSR" : ""}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              )}
              <p className="small dim">
                Each flag links to the official bill page, to the sponsor's <a href={href.records}>legislator record</a>,
                and to the <a href={href.methodology()}>methodology</a>. Markers sit at a town the prime sponsor
                represents, taken from the official member page.
              </p>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
