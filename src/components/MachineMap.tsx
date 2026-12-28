import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import countriesTopo from 'world-atlas/countries-110m.json';
import { formatCoords } from '../data/db';
import type { Machine } from '../types';

const W = 880;
const H = 430;

const topo = countriesTopo as unknown as Topology<{
  countries: GeometryCollection;
  land: GeometryCollection;
}>;
const worldLand = feature(topo, topo.objects.land);
const countryBorders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
const graticule = geoGraticule10();

interface Props {
  machines: Machine[];
  focusMachine?: Machine;
  height?: number;
  defaultZoom?: boolean;
  showLocalityStrip?: boolean;
}

export function MachineMap({
  machines,
  focusMachine,
  height = 410,
  defaultZoom = Boolean(focusMachine),
  showLocalityStrip = false,
}: Props) {
  const canZoomFocus = Boolean(focusMachine);
  const canZoomCollection = !focusMachine && machines.length > 0 && machines.length < 100;
  const canZoom = canZoomFocus || canZoomCollection;

  const [zoom, setZoom] = useState(defaultZoom && canZoom);
  const uid = useId().replace(/:/g, '');
  const frameClipId = `mm-frame-${uid}`;

  const { path, project, isZoomed } = useMemo(() => {
    const projection = geoNaturalEarth1();
    let zoomed = false;

    if (zoom && focusMachine) {
      const spanLat = 16;
      const spanLon = 28;
      const s = Math.max(-80, focusMachine.origin_lat - spanLat);
      const n = Math.min(82, focusMachine.origin_lat + spanLat);
      const w = Math.max(-178, focusMachine.origin_lon - spanLon);
      const e = Math.min(178, focusMachine.origin_lon + spanLon);
      projection.fitExtent(
        [
          [26, 26],
          [W - 26, H - 26],
        ],
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'MultiPoint',
            coordinates: [
              [w, s],
              [e, n],
              [w, n],
              [e, s],
            ],
          },
        }
      );
      zoomed = true;
    } else if (zoom && machines.length > 0 && canZoomCollection) {
      const lats = machines.map((m) => m.origin_lat);
      const lons = machines.map((m) => m.origin_lon);
      const lonSpan = Math.max(...lons) - Math.min(...lons);
      const latSpan = Math.max(...lats) - Math.min(...lats);
      if (lonSpan < 190) {
        const latPad = Math.max(8, latSpan * 0.35);
        const lonPad = Math.max(12, lonSpan * 0.35);
        projection.fitExtent(
          [
            [28, 28],
            [W - 28, H - 28],
          ],
          {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'MultiPoint',
              coordinates: [
                [Math.max(-178, Math.min(...lons) - lonPad), Math.max(-80, Math.min(...lats) - latPad)],
                [Math.min(178, Math.max(...lons) + lonPad), Math.min(82, Math.max(...lats) + latPad)],
              ],
            },
          }
        );
        zoomed = true;
      } else {
        projection.fitExtent(
          [
            [8, 8],
            [W - 8, H - 8],
          ],
          { type: 'Sphere' }
        );
      }
    } else {
      projection.fitExtent(
        [
          [8, 8],
          [W - 8, H - 8],
        ],
        { type: 'Sphere' }
      );
    }

    return {
      path: geoPath(projection),
      project: (lon: number, lat: number) => projection([lon, lat]),
      isZoomed: zoomed,
    };
  }, [zoom, focusMachine, machines, canZoomCollection]);

  const landPath = path(worldLand) ?? '';
  const bordersPath = path(countryBorders) ?? '';
  const spherePath = path({ type: 'Sphere' }) ?? '';
  const graticulePath = path(graticule) ?? '';

  const osmUrl = focusMachine
    ? `https://www.openstreetmap.org/?mlat=${focusMachine.origin_lat}&mlon=${focusMachine.origin_lon}#map=10/${focusMachine.origin_lat}/${focusMachine.origin_lon}`
    : '';

  const focusXY = focusMachine ? project(focusMachine.origin_lon, focusMachine.origin_lat) : null;

  return (
    <div className="world-map-wrap">
      {canZoom && (
        <div className="map-toolbar">
          <button type="button" className={!zoom ? 'on' : ''} onClick={() => setZoom(false)}>
            World view
          </button>
          <button type="button" className={zoom ? 'on' : ''} onClick={() => setZoom(true)}>
            Zoom to region
          </button>
          <span className="map-toolbar-meta muted">
            {focusMachine
              ? `Centered on ${focusMachine.name} with domain peers`
              : `${machines.length} megamachine${machines.length === 1 ? '' : 's'} plotted`}
          </span>
        </div>
      )}

      <div className="map-frame">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="world-map-svg"
          style={{ maxBlockSize: `${height}px` }}
          role="img"
          aria-label={
            focusMachine
              ? `Natural Earth map centered on ${focusMachine.name} built or operated at ${focusMachine.location_label}`
              : `Natural Earth world map showing build and operating sites for ${machines.length} megamachines`
          }
        >
          <defs>
            <clipPath id={frameClipId}>
              <rect width={W} height={H} rx={10} />
            </clipPath>
          </defs>

          <g clipPath={`url(#${frameClipId})`}>
            <rect className="map-ocean" width={W} height={H} />
            <path className="map-sphere" d={spherePath} />
            <path className="map-graticule" d={graticulePath} />
            <path className="map-land" d={landPath} />
            <path className="map-borders" d={bordersPath} />

            <g>
              {machines
                .filter((m) => m.id !== focusMachine?.id)
                .map((m) => {
                  const xy = project(m.origin_lon, m.origin_lat);
                  if (!xy) return null;
                  if (isZoomed && (xy[0] < -16 || xy[0] > W + 16 || xy[1] < -16 || xy[1] > H + 16)) {
                    return null;
                  }
                  const activeStyle = m.status_id === 'active';
                  return (
                    <Link key={m.id} to={`/machines/${m.id}/`}>
                      <rect
                        className={activeStyle ? 'map-pin-active-domain' : 'map-pin-peer'}
                        x={xy[0] - 4}
                        y={xy[1] - 4}
                        width={8}
                        height={8}
                        rx={1.5}
                      >
                        <title>{`${m.name} (${m.country_name}) — ${m.domain_name}`}</title>
                      </rect>
                    </Link>
                  );
                })}
            </g>

            {focusMachine && focusXY && (
              <g transform={`translate(${focusXY[0]},${focusXY[1]})`}>
                <circle className="map-pin-halo" r={18} />
                <circle className="map-pin-ring" r={11} />
                <rect className="map-pin-focus" x={-5.5} y={-5.5} width={11} height={11} rx={2} transform="rotate(45)">
                  <title>{`${focusMachine.name} — ${formatCoords(focusMachine.origin_lat, focusMachine.origin_lon)}`}</title>
                </rect>
              </g>
            )}
          </g>
        </svg>
      </div>

      {showLocalityStrip && focusMachine && (
        <ul className="map-locality-list">
          <li>
            <span className="map-dot" aria-hidden="true" />
            <strong>{focusMachine.name}</strong>
            <span className="muted">
              {' '}
              &middot; {focusMachine.location_label}, {focusMachine.country_name}
            </span>
            <span className="map-site-tag">{formatCoords(focusMachine.origin_lat, focusMachine.origin_lon)}</span>
            <p className="muted map-locality-note">
              <span>{focusMachine.manufacturer}</span>
              <span> &middot; Introduced {focusMachine.year_introduced}</span>
              <span> &middot; </span>
              <a href={osmUrl} target="_blank" rel="noreferrer">
                OpenStreetMap &nearr;
              </a>
            </p>
          </li>
        </ul>
      )}
    </div>
  );
}
