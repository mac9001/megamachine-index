import { Link } from 'react-router-dom';
import {
  formatMetersShort,
  formatPowerShort,
  formatTonsShort,
  statusesMap,
} from '../data/db';
import { getMachineMedia } from '../lib/media';
import type { Machine } from '../types';

interface Props {
  machine: Machine;
  showMetricBadge?: string;
}

export function MachineCard({ machine, showMetricBadge }: Props) {
  const status = statusesMap.get(machine.status_id);
  const media = getMachineMedia(machine.id);
  const statusClass = `status-pill status-${machine.status_id}`;

  return (
    <Link to={`/machines/${machine.id}/`} className="machine-card">
      <div>
        {media && (
          <div className="machine-media-box" style={{ marginBlockEnd: '0.75rem' }}>
            <img
              src={media.image640}
              alt={`${machine.name} — ${machine.domain_name}`}
              className="machine-media-img"
              loading="lazy"
            />
          </div>
        )}
        <div className="card-top">
          <span className="rank-badge">{showMetricBadge ?? `#${machine.rank}`}</span>
          <span className={statusClass}>{status?.name ?? machine.status_id}</span>
        </div>
      </div>

      <div className="card-body">
        <h3 className="card-title">{machine.name}</h3>
        <p className="card-location">
          {machine.domain_name} &middot; {machine.country_name}
        </p>
        <p className="card-subtitle">
          {machine.manufacturer} &middot; {machine.year_introduced}
        </p>
      </div>

      <dl className="card-metrics">
        <div>
          <dt>Mass</dt>
          <dd>{formatTonsShort(machine.mass_tons)}</dd>
        </div>
        <div>
          <dt>Length</dt>
          <dd>{formatMetersShort(machine.length_m)}</dd>
        </div>
        <div>
          <dt>Power</dt>
          <dd>{formatPowerShort(machine.power_mw)}</dd>
        </div>
      </dl>
    </Link>
  );
}
