import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  dataset,
  erasMap,
  formatMeters,
  formatPower,
  formatTons,
  machinesMap,
  statusesMap,
} from '../data/db';

interface Props {
  initialLeftId?: string;
  initialRightId?: string;
}

export function MachineComparer({
  initialLeftId = 'bagger-293',
  initialRightId = 'big-muskie',
}: Props) {
  const uid = useId();
  const [leftId, setLeftId] = useState(machinesMap.has(initialLeftId) ? initialLeftId : dataset.machines[0].id);
  const [rightId, setRightId] = useState(machinesMap.has(initialRightId) ? initialRightId : dataset.machines[1].id);

  const left = machinesMap.get(leftId) ?? dataset.machines[0];
  const right = machinesMap.get(rightId) ?? dataset.machines[1];

  const sorted = [...dataset.machines].sort((a, b) => a.name.localeCompare(b.name));

  const presets = [
    ['bagger-293', 'big-muskie', 'Bagger 293 vs. Big Muskie'],
    ['pioneering-spirit', 'sleipnir', 'Pioneering Spirit vs. Sleipnir'],
    ['antonov-an-225-mriya', 'stratolaunch-roc', 'An-225 vs. Stratolaunch'],
    ['belaz-75710', 'caterpillar-797f', 'BelAZ 75710 vs. Cat 797F'],
    ['prelude-flng', 'seawise-giant', 'Prelude FLNG vs. Seawise Giant'],
  ];

  const maxLen = Math.max(left.length_m, right.length_m, 1);
  const maxHt = Math.max(left.height_m, right.height_m, 1);
  const maxMass = Math.max(left.mass_tons, right.mass_tons, 1);
  const maxLift = Math.max(left.payload_or_lift_tons ?? 0, right.payload_or_lift_tons ?? 0, 1);
  const maxPower = Math.max(left.power_mw ?? 0, right.power_mw ?? 0, 1);

  const axes = [
    {
      key: 'length',
      label: 'Length',
      lVal: left.length_m,
      rVal: right.length_m,
      lText: formatMeters(left.length_m),
      rText: formatMeters(right.length_m),
      max: maxLen,
    },
    {
      key: 'height',
      label: 'Height',
      lVal: left.height_m,
      rVal: right.height_m,
      lText: formatMeters(left.height_m),
      rText: formatMeters(right.height_m),
      max: maxHt,
    },
    {
      key: 'mass',
      label: 'Operating Mass',
      lVal: left.mass_tons,
      rVal: right.mass_tons,
      lText: formatTons(left.mass_tons),
      rText: formatTons(right.mass_tons),
      max: maxMass,
    },
    {
      key: 'lift',
      label: 'Payload / Lift',
      lVal: left.payload_or_lift_tons ?? 0,
      rVal: right.payload_or_lift_tons ?? 0,
      lText: left.payload_or_lift_tons ? formatTons(left.payload_or_lift_tons) : 'N/A',
      rText: right.payload_or_lift_tons ? formatTons(right.payload_or_lift_tons) : 'N/A',
      max: maxLift,
    },
    {
      key: 'power',
      label: 'Power Rating',
      lVal: left.power_mw ?? 0,
      rVal: right.power_mw ?? 0,
      lText: formatPower(left.power_mw),
      rText: formatPower(right.power_mw),
      max: maxPower,
    },
  ];

  const lh = Math.max(8, (left.height_m / maxHt) * 155);
  const rh = Math.max(8, (right.height_m / maxHt) * 155);
  const lw = Math.max(10, (left.length_m / maxLen) * 230);
  const rw = Math.max(10, (right.length_m / maxLen) * 230);

  return (
    <div className="comparer-card">
      <div className="comparer-head">
        <div>
          <p className="eyebrow">Head-to-Head Spec Analysis</p>
          <h2>Megamachine Comparer</h2>
          <p className="muted">
            Stack any two record-breaking machines side by side across length, height, operating mass, lift or payload
            rating, and megawatt output with proportional SVG profiles.
          </p>
        </div>
        <div className="pill-rail" aria-label="Comparison presets">
          {presets.map(([a, b, label]) => (
            <button
              key={label}
              type="button"
              className={`filter-pill ${leftId === a && rightId === b ? 'active' : ''}`}
              onClick={() => {
                setLeftId(a);
                setRightId(b);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="comparer-pickers">
        <div className="picker-field">
          <label htmlFor={`${uid}-left`}>Machine A</label>
          <select
            id={`${uid}-left`}
            className="select-input"
            value={leftId}
            onChange={(e) => setLeftId(e.target.value)}
          >
            {sorted.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.domain_name})
              </option>
            ))}
          </select>
        </div>
        <div className="picker-field">
          <label htmlFor={`${uid}-right`}>Machine B</label>
          <select
            id={`${uid}-right`}
            className="select-input"
            value={rightId}
            onChange={(e) => setRightId(e.target.value)}
          >
            {sorted.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.domain_name})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="comparer-summary-grid">
        <article className="cmp-entity cmp-a">
          <div className="card-top">
            <span className="rank-badge">#{left.rank}</span>
            <span className={`status-pill status-${left.status_id}`}>{statusesMap.get(left.status_id)?.name}</span>
          </div>
          <h3>
            <Link to={`/machines/${left.id}/`}>{left.name}</Link>
          </h3>
          <p className="muted">
            {left.domain_name} &middot; {left.country_name}
          </p>
          <p className="cmp-big-score mono">{formatTons(left.mass_tons)}</p>
          <dl className="cmp-specs">
            <div><dt>Builder</dt><dd>{left.manufacturer}</dd></div>
            <div><dt>Era</dt><dd>{erasMap.get(left.era_id)?.name}</dd></div>
            <div><dt>Introduced</dt><dd className="mono">{left.year_introduced}</dd></div>
            <div><dt>Length</dt><dd className="mono">{formatMeters(left.length_m)}</dd></div>
            <div><dt>Height</dt><dd className="mono">{formatMeters(left.height_m)}</dd></div>
            <div><dt>Power</dt><dd className="mono">{formatPower(left.power_mw)}</dd></div>
          </dl>
        </article>

        <article className="cmp-entity cmp-b">
          <div className="card-top">
            <span className="rank-badge rank-steel">#{right.rank}</span>
            <span className={`status-pill status-${right.status_id}`}>{statusesMap.get(right.status_id)?.name}</span>
          </div>
          <h3>
            <Link to={`/machines/${right.id}/`}>{right.name}</Link>
          </h3>
          <p className="muted">
            {right.domain_name} &middot; {right.country_name}
          </p>
          <p className="cmp-big-score mono steel-text">{formatTons(right.mass_tons)}</p>
          <dl className="cmp-specs">
            <div><dt>Builder</dt><dd>{right.manufacturer}</dd></div>
            <div><dt>Era</dt><dd>{erasMap.get(right.era_id)?.name}</dd></div>
            <div><dt>Introduced</dt><dd className="mono">{right.year_introduced}</dd></div>
            <div><dt>Length</dt><dd className="mono">{formatMeters(right.length_m)}</dd></div>
            <div><dt>Height</dt><dd className="mono">{formatMeters(right.height_m)}</dd></div>
            <div><dt>Power</dt><dd className="mono">{formatPower(right.power_mw)}</dd></div>
          </dl>
        </article>
      </div>

      <section className="cmp-axes" aria-label="Five-metric comparative bars">
        <h3>Metric-by-Metric Breakdown</h3>
        {axes.map((axis) => (
          <div key={axis.key} className="cmp-axis-row">
            <div className="cmp-axis-meta">
              <span className="mono amber-text">{axis.lText}</span>
              <strong>{axis.label}</strong>
              <span className="mono steel-text">{axis.rText}</span>
            </div>
            <div className="cmp-axis-bars">
              <progress className="spec-progress" max={axis.max} value={axis.lVal}>
                {left.name}: {axis.lText}
              </progress>
              <progress className="spec-progress progress-steel" max={axis.max} value={axis.rVal}>
                {right.name}: {axis.rText}
              </progress>
            </div>
          </div>
        ))}
      </section>

      <figure className="overlay-figure">
        <figcaption className="eyebrow">Relative Height &amp; Length Envelope Overlay</figcaption>
        <svg
          viewBox="0 0 680 230"
          className="comparer-svg"
          role="img"
          aria-label={`Height and length comparison between ${left.name} and ${right.name}`}
        >
          <line x1="56" y1="184" x2="646" y2="184" stroke="rgba(148,163,184,0.3)" strokeWidth="1.2" />
          <line x1="56" y1="106" x2="646" y2="106" stroke="rgba(148,163,184,0.12)" strokeDasharray="4 4" />
          <line x1="56" y1="28" x2="646" y2="28" stroke="rgba(148,163,184,0.12)" strokeDasharray="4 4" />
          <text x="48" y="188" textAnchor="end" className="cmp-axis">0 m</text>
          <text x="48" y="110" textAnchor="end" className="cmp-axis">{Math.round(maxHt / 2)} m</text>
          <text x="48" y="32" textAnchor="end" className="cmp-axis">{Math.round(maxHt)} m</text>

          <rect x="86" y={184 - lh} width={lw} height={lh} rx="4" fill="#eab308" fillOpacity={0.35} stroke="#facc15" strokeWidth="1.8" />
          <text x={86 + lw / 2} y={175 - lh} textAnchor="middle" className="cmp-val">{left.height_m} m H</text>
          <text x={86 + lw / 2} y="206" textAnchor="middle" className="cmp-label">{left.name.slice(0, 24)}</text>

          <rect x="376" y={184 - rh} width={rw} height={rh} rx="4" fill="#94a3b8" fillOpacity={0.28} stroke="#cbd5e1" strokeWidth="1.8" />
          <text x={376 + rw / 2} y={175 - rh} textAnchor="middle" className="cmp-val">{right.height_m} m H</text>
          <text x={376 + rw / 2} y="206" textAnchor="middle" className="cmp-label">{right.name.slice(0, 24)}</text>

          <text x="340" y="224" textAnchor="middle" className="cmp-axis">
            Box heights scale linearly to {Math.round(maxHt)} m max height; box widths scale linearly to {Math.round(maxLen).toLocaleString('en-US')} m max length.
          </text>
        </svg>
      </figure>
    </div>
  );
}
