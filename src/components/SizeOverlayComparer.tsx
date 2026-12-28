import { useState } from 'react';
import {
  formatEquivalentCount,
  formatMeters,
  formatTons,
  MASS_EQUIVALENTS,
  SCALE_BENCHMARKS,
} from '../data/db';
import type { Machine } from '../types';

interface Props {
  machine: Machine;
}

function getDomainSilhouettePath(domainId: string, x: number, y: number, w: number, h: number): string {
  const b = y + h;
  if (domainId === 'air-heavy-lift') {
    // Sleek aircraft side silhouette
    return `M${x},${b - h * 0.25} L${x + w * 0.14},${b - h * 0.38} L${x + w * 0.72},${b - h * 0.38} L${x + w * 0.88},${y} L${x + w * 0.96},${y} L${x + w * 0.92},${b - h * 0.38} L${x + w},${b - h * 0.34} L${x + w},${b - h * 0.14} L${x + w * 0.15},${b - h * 0.1} L${x},${b - h * 0.15} Z`;
  }
  if (domainId === 'sea-offshore') {
    // Ship hull + superstructure silhouette
    return `M${x},${b - h * 0.38} L${x + w * 0.04},${b} L${x + w * 0.95},${b} L${x + w},${b - h * 0.44} L${x + w * 0.82},${b - h * 0.44} L${x + w * 0.78},${y} L${x + w * 0.56},${y} L${x + w * 0.53},${b - h * 0.42} L${x + w * 0.22},${b - h * 0.42} L${x + w * 0.2},${b - h * 0.72} L${x + w * 0.14},${b - h * 0.72} L${x + w * 0.12},${b - h * 0.4} Z`;
  }
  if (domainId === 'cranes-rigging') {
    // Gantry / lattice boom crane silhouette
    return `M${x},${b} L${x},${b - h * 0.22} L${x + w * 0.15},${b - h * 0.22} L${x + w * 0.22},${y} L${x + w * 0.28},${y} L${x + w * 0.42},${b - h * 0.65} L${x + w * 0.96},${y + h * 0.08} L${x + w},${y + h * 0.16} L${x + w * 0.48},${b - h * 0.42} L${x + w * 0.82},${b - h * 0.22} L${x + w},${b - h * 0.22} L${x + w},${b} Z`;
  }
  if (domainId === 'tunneling-civil') {
    // Shield TBM profile
    return `M${x},${b - h * 0.18} L${x},${y + h * 0.18} L${x + w * 0.96},${y} L${x + w},${y + h * 0.08} L${x + w},${b - h * 0.08} L${x + w * 0.96},${b} L${x},${b - h * 0.18} Z`;
  }
  if (domainId === 'rail-transport') {
    // Locomotive + rail consist silhouette
    return `M${x},${b - h * 0.12} L${x + w * 0.02},${y + h * 0.15} L${x + w * 0.96},${y + h * 0.15} L${x + w},${y + h * 0.45} L${x + w},${b - h * 0.12} L${x + w * 0.95},${b} L${x + w * 0.05},${b} Z`;
  }
  if (domainId === 'energy-industrial') {
    // Turbine / industrial array silhouette
    return `M${x + w * 0.08},${b} L${x + w * 0.18},${y + h * 0.25} L${x + w * 0.35},${y} L${x + w * 0.65},${y} L${x + w * 0.82},${y + h * 0.25} L${x + w * 0.92},${b} Z`;
  }
  // Land & Mining excavator / dump truck stepped silhouette
  return `M${x},${b - h * 0.12} L${x + w * 0.06},${b - h * 0.52} L${x + w * 0.22},${b - h * 0.52} L${x + w * 0.26},${y + h * 0.18} L${x + w * 0.68},${y} L${x + w * 0.72},${y + h * 0.16} L${x + w},${b - h * 0.62} L${x + w},${b - h * 0.44} L${x + w * 0.74},${b - h * 0.22} L${x + w * 0.72},${b} L${x + w * 0.04},${b} Z`;
}

export function SizeOverlayComparer({ machine }: Props) {
  const hasLift = machine.payload_or_lift_tons !== null && machine.payload_or_lift_tons > 0;
  const [massMode, setMassMode] = useState<'mass' | 'lift'>('mass');
  const [scaleMode, setScaleMode] = useState<'true' | 'height'>('true');

  const activeTons =
    massMode === 'lift' && machine.payload_or_lift_tons ? machine.payload_or_lift_tons : machine.mass_tons;

  // Determine uniform isotropic scaling for Length × Height overlay
  const viewW = 820;
  const viewH = 290;
  const padLeft = 56;
  const padRight = 32;
  const padTop = 34;
  const padBottom = 56;
  const plotW = viewW - padLeft - padRight;
  const plotH = viewH - padTop - padBottom;
  const baseY = padTop + plotH;

  const isExtremeLength = machine.length_m > 1200;
  const displayMaxLen = Math.max(machine.length_m, 115);
  const displayMaxHt = Math.max(machine.height_m, 12);

  // In true-scale 2D mode, keep aspect ratio 1:1 (unless machine is astronomically long like LHC/VLA)
  const truePxPerM = Math.min(plotW / displayMaxLen, plotH / displayMaxHt);

  const mW = isExtremeLength
    ? plotW * 0.96
    : Math.max(10, machine.length_m * truePxPerM);
  const mH = isExtremeLength
    ? Math.max(18, Math.min(plotH * 0.65, (machine.height_m / Math.max(machine.height_m, 30)) * plotH * 0.62))
    : Math.max(6, machine.height_m * truePxPerM);

  // Height-focused bar mode (0 to max(machine.height_m, 10) vs sedan/bus/whale)
  const hBenchMax = Math.max(machine.height_m, 10);
  const hBars = [
    { label: machine.name, val: machine.height_m, color: '#facc15', note: `${machine.height_m} m tall` },
    { label: 'Blue Whale (Height)', val: 4.5, color: '#38bdf8', note: '4.5 m vertical' },
    { label: 'City Bus', val: 3.2, color: '#cbd5e1', note: '3.2 m tall' },
    { label: 'Mid-Size Sedan', val: 1.45, color: '#94a3b8', note: '1.45 m tall' },
  ];

  // Horizontal length overlay rows (Football Field 105m, Whale 30m, Bus 12m, Sedan 4.7m)
  const lenMax = Math.max(machine.length_m, 110);
  const lenRows = [
    { label: machine.name, lengthM: machine.length_m, heightM: machine.height_m, color: '#facc15', highlight: true },
    ...SCALE_BENCHMARKS.slice().reverse().map((b) => ({
      label: b.name,
      lengthM: b.lengthM,
      heightM: b.heightM,
      color: b.color,
      highlight: false,
    })),
  ];

  return (
    <section className="comparer-card" aria-labelledby="scale-overlay-heading">
      <div className="comparer-head">
        <div className="section-head">
          <div>
            <p className="eyebrow">True-Scale Engineering Silhouette</p>
            <h2 id="scale-overlay-heading">Size &amp; Mass Scale Comparer</h2>
          </div>
          <div className="mode-switcher" role="group" aria-label="Scale overlay mode">
            <button
              type="button"
              className={`tab-btn ${scaleMode === 'true' ? 'active' : ''}`}
              onClick={() => setScaleMode('true')}
            >
              Length &amp; Silhouette
            </button>
            <button
              type="button"
              className={`tab-btn ${scaleMode === 'height' ? 'active' : ''}`}
              onClick={() => setScaleMode('height')}
            >
              Vertical Height
            </button>
          </div>
        </div>
        <p className="muted">
          Comparing <strong>{machine.name}</strong> ({formatMeters(machine.length_m)} long &times;{' '}
          {formatMeters(machine.height_m)} tall) against everyday references: Sedan (4.7 m &times; 1.45 m), City Bus
          (12 m &times; 3.2 m), Blue Whale (30 m), and Football Field (105 m).
          {isExtremeLength
            ? ' Note: because this installation spans over 1.2 km, the silhouette uses a schematic horizontal bar while the table below preserves true ratios.'
            : ''}
        </p>
      </div>

      {scaleMode === 'true' ? (
        <figure className="overlay-figure">
          <figcaption className="eyebrow">
            {isExtremeLength
              ? `Span & Length Comparison (0 – ${Math.round(lenMax).toLocaleString('en-US')} m)`
              : `Proportional 2D Silhouette Overlay (baseline ground datum)`}
          </figcaption>
          <svg
            viewBox={`0 0 ${viewW} ${viewH}`}
            className="overlay-svg"
            role="img"
            aria-label={`True-scale silhouette overlay comparing ${machine.name} (${machine.length_m} m long by ${machine.height_m} m tall) against a football field (105 m), blue whale (30 m), city bus (12 m), and sedan (4.7 m)`}
          >
            {/* Reference grid */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const gx = padLeft + plotW * t;
              return (
                <g key={t}>
                  <line
                    x1={gx}
                    y1={padTop}
                    x2={gx}
                    y2={baseY}
                    stroke="rgba(148,163,184,0.16)"
                    strokeDasharray={t === 0 ? undefined : '4 4'}
                  />
                  {!isExtremeLength ? (
                    <text x={gx} y={baseY + 20} textAnchor="middle" className="cmp-axis">
                      {Math.round((plotW * t) / truePxPerM).toLocaleString('en-US')} m
                    </text>
                  ) : (
                    <text x={gx} y={baseY + 20} textAnchor="middle" className="cmp-axis">
                      {Math.round(lenMax * t).toLocaleString('en-US')} m
                    </text>
                  )}
                </g>
              );
            })}

            {/* Ground line */}
            <line x1={padLeft} y1={baseY} x2={viewW - padRight} y2={baseY} stroke="#64748b" strokeWidth="1.5" />

            {!isExtremeLength ? (
              <>
                {/* Football Field turf band (105 m) */}
                {(() => {
                  const fw = Math.max(4, 105 * truePxPerM);
                  return (
                    <g>
                      <rect
                        x={padLeft}
                        y={baseY - 4}
                        width={fw}
                        height={8}
                        rx={2}
                        fill="#4ade80"
                        fillOpacity={0.78}
                      >
                        <title>Football Field: 105 m long</title>
                      </rect>
                      <line x1={padLeft + fw} y1={baseY} x2={padLeft + fw} y2={baseY + 34} stroke="#4ade80" strokeDasharray="3 3" />
                      <text x={Math.min(viewW - 44, padLeft + fw)} y={baseY + 46} textAnchor="middle" className="cmp-axis" fill="#4ade80">
                        Field (105m)
                      </text>
                    </g>
                  );
                })()}

                {/* Primary Machine Silhouette */}
                <path
                  d={getDomainSilhouettePath(machine.domain_id, padLeft, baseY - mH, mW, mH)}
                  fill="#eab308"
                  fillOpacity={0.28}
                  stroke="#facc15"
                  strokeWidth={2}
                  strokeLinejoin="round"
                >
                  <title>{`${machine.name}: ${machine.length_m} m × ${machine.height_m} m`}</title>
                </path>

                {/* Blue Whale silhouette (30 m × 4.5 m) */}
                {(() => {
                  const ww = Math.max(3, 30 * truePxPerM);
                  const wh = Math.max(2.5, 4.5 * truePxPerM);
                  return (
                    <path
                      d={`M${padLeft},${baseY - wh * 0.45} Q${padLeft + ww * 0.3},${baseY - wh} ${padLeft + ww * 0.78},${baseY - wh * 0.55} L${padLeft + ww},${baseY - wh * 0.85} L${padLeft + ww},${baseY - wh * 0.1} L${padLeft + ww * 0.78},${baseY - wh * 0.25} Q${padLeft + ww * 0.3},${baseY} ${padLeft},${baseY - wh * 0.45} Z`}
                      fill="#38bdf8"
                      fillOpacity={0.85}
                    >
                      <title>Blue Whale: 30 m long</title>
                    </path>
                  );
                })()}

                {/* City Bus silhouette (12 m × 3.2 m) */}
                <rect
                  x={padLeft}
                  y={baseY - Math.max(2.5, 3.2 * truePxPerM)}
                  width={Math.max(2.5, 12 * truePxPerM)}
                  height={Math.max(2.5, 3.2 * truePxPerM)}
                  rx={1.5}
                  fill="#cbd5e1"
                >
                  <title>City Transit Bus: 12 m × 3.2 m</title>
                </rect>

                {/* Sedan silhouette (4.7 m × 1.45 m) */}
                <rect
                  x={padLeft}
                  y={baseY - Math.max(2, 1.45 * truePxPerM)}
                  width={Math.max(2, 4.7 * truePxPerM)}
                  height={Math.max(2, 1.45 * truePxPerM)}
                  rx={1}
                  fill="#f97316"
                >
                  <title>Mid-Size Sedan: 4.7 m × 1.45 m</title>
                </rect>

                {/* Legend row */}
                <text x={padLeft} y={20} className="cmp-val" fill="#facc15">
                  ■ {machine.name} ({machine.length_m} m × {machine.height_m} m)
                </text>
                <g transform={`translate(${padLeft}, ${viewH - 12})`}>
                  <rect x="0" y="-8" width="10" height="6" fill="#f97316" rx="1" />
                  <text x="14" y="-2" className="cmp-axis">Sedan 4.7 m</text>
                  <rect x="92" y="-8" width="10" height="6" fill="#cbd5e1" rx="1" />
                  <text x="106" y="-2" className="cmp-axis">Bus 12 m</text>
                  <rect x="172" y="-8" width="10" height="6" fill="#38bdf8" rx="1" />
                  <text x="186" y="-2" className="cmp-axis">Blue Whale 30 m</text>
                  <rect x="292" y="-8" width="10" height="6" fill="#4ade80" rx="1" />
                  <text x="306" y="-2" className="cmp-axis">Football Field 105 m</text>
                </g>
              </>
            ) : (
              lenRows.map((row, idx) => {
                const ry = padTop + 14 + idx * 36;
                const rw = Math.max(4, (row.lengthM / lenMax) * plotW);
                return (
                  <g key={row.label}>
                    <text x={padLeft + 4} y={ry - 4} className={row.highlight ? 'cmp-val' : 'cmp-axis'}>
                      {`${row.label} — ${row.lengthM.toLocaleString('en-US')} m`}
                    </text>
                    <rect
                      x={padLeft}
                      y={ry}
                      width={rw}
                      height={14}
                      rx={3}
                      fill={row.color}
                      fillOpacity={row.highlight ? 0.92 : 0.6}
                    />
                  </g>
                );
              })
            )}
          </svg>
        </figure>
      ) : (
        <figure className="overlay-figure">
          <figcaption className="eyebrow">
            Vertical Height Comparison (0 – {Math.round(hBenchMax).toLocaleString('en-US')} m)
          </figcaption>
          <svg
            viewBox={`0 0 ${viewW} 250`}
            className="overlay-svg"
            role="img"
            aria-label={`Vertical height bar chart comparing ${machine.name} (${machine.height_m} m) against a blue whale, city bus, and sedan`}
          >
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const gy = 26 + 170 * (1 - t);
              return (
                <g key={t}>
                  <line x1="60" y1={gy} x2={viewW - 24} y2={gy} stroke="rgba(148,163,184,0.16)" strokeDasharray={t === 0 ? undefined : '4 4'} />
                  <text x="52" y={gy + 4} textAnchor="end" className="cmp-axis">
                    {Math.round(hBenchMax * t)} m
                  </text>
                </g>
              );
            })}
            {hBars.map((item, idx) => {
              const slotW = (viewW - 96) / hBars.length;
              const cx = 68 + slotW * idx + slotW / 2;
              const bw = Math.min(96, slotW * 0.54);
              const bh = Math.max(4, (item.val / hBenchMax) * 170);
              return (
                <g key={item.label}>
                  <rect x={cx - bw / 2} y={196 - bh} width={bw} height={bh} rx={4} fill={item.color} fillOpacity={idx === 0 ? 0.92 : 0.72}>
                    <title>{`${item.label}: ${item.note}`}</title>
                  </rect>
                  <text x={cx} y={188 - bh} textAnchor="middle" className="cmp-val">
                    {item.val} m
                  </text>
                  <text x={cx} y={218} textAnchor="middle" className="cmp-label">
                    {item.label.length > 24 ? `${item.label.slice(0, 22)}…` : item.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </figure>
      )}

      {/* Interactive Mass / Lift Equivalency Cards */}
      <div className="section-head">
        <div>
          <p className="eyebrow">Tonnage Equivalencies</p>
          <h3>
            {massMode === 'lift' && hasLift
              ? `Payload / Lift Rating: ${formatTons(activeTons)}`
              : `Operating Mass: ${formatTons(activeTons)}`}
          </h3>
        </div>
        {hasLift && (
          <div className="mode-switcher" role="group" aria-label="Equivalency metric toggle">
            <button
              type="button"
              className={`tab-btn ${massMode === 'mass' ? 'active' : ''}`}
              onClick={() => setMassMode('mass')}
            >
              Operating Mass
            </button>
            <button
              type="button"
              className={`tab-btn ${massMode === 'lift' ? 'active' : ''}`}
              onClick={() => setMassMode('lift')}
            >
              Payload / Lift
            </button>
          </div>
        )}
      </div>

      <dl className="equiv-grid">
        {MASS_EQUIVALENTS.map((eq) => (
          <div key={eq.id} className="equiv-card">
            <dt>{eq.label}</dt>
            <dd>{formatEquivalentCount(activeTons, eq.unitTons)}</dd>
            <p className="equiv-note">{eq.note}</p>
          </div>
        ))}
        <div className="equiv-card">
          <dt>Ratio vs Football Field</dt>
          <dd>{(machine.length_m / 105).toLocaleString('en-US', { maximumFractionDigits: 2 })}×</dd>
          <p className="equiv-note">105 m regulation pitch length</p>
        </div>
      </dl>
    </section>
  );
}
