import { Link, useParams } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { MachineCard } from '../components/MachineCard';
import { MachineMap } from '../components/MachineMap';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { SizeOverlayComparer } from '../components/SizeOverlayComparer';
import {
  dataset,
  domainsMap,
  erasMap,
  formatCoords,
  formatMeters,
  formatMetersShort,
  formatPower,
  formatPowerShort,
  formatTons,
  formatTonsShort,
  getCrosslinkSiteLabel,
  getCrosslinkUrl,
  getMachineStandings,
  machinesMap,
  statusesMap,
} from '../data/db';
import { buildMachineEditorial, buildMachineFaqs } from '../data/prose';
import { getMachineMedia } from '../lib/media';

export function MachineDetailPage() {
  const { id } = useParams();
  const machine = id ? machinesMap.get(id) : undefined;

  if (!machine) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>Megamachine Not Found</h1>
          <p className="muted">We could not locate a machine matching “{id}” in the index.</p>
          <Link to="/machines/" className="btn-primary">
            Return to All Machines
          </Link>
        </div>
      </div>
    );
  }

  const domain = domainsMap.get(machine.domain_id);
  const era = erasMap.get(machine.era_id);
  const status = statusesMap.get(machine.status_id);
  const standings = getMachineStandings(machine);
  const editorial = buildMachineEditorial(machine);
  const faqs = buildMachineFaqs(machine);
  const media = getMachineMedia(machine.id);

  const domainPeers = dataset.machines.filter((m) => m.domain_id === machine.domain_id);
  const comparisonPeers = domainPeers
    .filter((m) => m.id !== machine.id)
    .sort((a, b) => Math.abs(b.mass_tons - machine.mass_tons) - Math.abs(a.mass_tons - machine.mass_tons))
    .slice(0, 6);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Megamachines Index</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/domains/${machine.domain_id}/`}>{domain?.name ?? machine.domain_name}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/countries/${machine.country_id}/`}>{machine.country_name}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{machine.name}</span>
      </nav>

      <section className="detail-hero">
        <div className="detail-badge-panel">
          <span className="detail-rank">#{machine.rank}</span>
          {media ? (
            <div className="machine-media-box" style={{ inlineSize: '100%' }}>
              <img
                src={media.image}
                alt={`${machine.name} engineered by ${machine.manufacturer}`}
                className="machine-media-img"
              />
            </div>
          ) : (
            <svg viewBox="0 0 64 64" width="70" height="70" aria-hidden="true">
              <rect x="6" y="6" width="52" height="52" rx="10" fill="#0d0f12" stroke="#eab308" strokeWidth="2.2" />
              <path d="M16 48V24L32 14L48 24V28H25V48H16Z" fill="#facc15" />
              <path d="M39 28V38H34L41 47L48 38H43V28H39Z" fill="#94a3b8" />
              <rect x="14" y="46" width="36" height="4" rx="1.5" fill="#eab308" />
            </svg>
          )}
          <span className={`status-pill status-${machine.status_id}`}>
            {status?.name ?? machine.status_id}
          </span>
          <span className="pill-tag mono">Intro {machine.year_introduced}</span>
        </div>

        <div className="detail-main">
          <p className="eyebrow">
            {machine.manufacturer} &middot; {machine.country_name}
          </p>
          <h1>{machine.name}</h1>
          <div className="detail-pills">
            <Link to={`/domains/${machine.domain_id}/`} className="pill-tag link-pill">
              {domain?.name ?? machine.domain_name}
            </Link>
            <Link to={`/eras/${machine.era_id}/`} className="pill-tag link-pill">
              {era?.name ?? machine.era_id}
            </Link>
            <Link to={`/statuses/${machine.status_id}/`} className="pill-tag link-pill">
              {status?.name ?? machine.status_id}
            </Link>
            <Link to={`/countries/${machine.country_id}/`} className="pill-tag link-pill">
              {machine.country_name}
            </Link>
          </div>
          <p className="detail-lead">{machine.summary}</p>
          <dl className="spec-grid">
            <div>
              <dt>Operating Mass</dt>
              <dd className="mono">{formatTons(machine.mass_tons)}</dd>
            </div>
            <div>
              <dt>Length</dt>
              <dd className="mono">{formatMeters(machine.length_m)}</dd>
            </div>
            <div>
              <dt>Width / Span</dt>
              <dd className="mono">{formatMeters(machine.width_m)}</dd>
            </div>
            <div>
              <dt>Height</dt>
              <dd className="mono">{formatMeters(machine.height_m)}</dd>
            </div>
            <div>
              <dt>Payload / Lift</dt>
              <dd className="mono">
                {machine.payload_or_lift_tons !== null ? formatTons(machine.payload_or_lift_tons) : 'N/A'}
              </dd>
            </div>
            <div>
              <dt>Power Output</dt>
              <dd className="mono">{formatPower(machine.power_mw)}</dd>
            </div>
            <div>
              <dt>Coordinates</dt>
              <dd className="mono">{formatCoords(machine.origin_lat, machine.origin_lon)}</dd>
            </div>
            <div>
              <dt>Reference</dt>
              <dd>
                <a
                  href={`https://en.wikipedia.org/wiki/${machine.wikipedia_slug}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Wikipedia &nearr;
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="standings-grid" aria-label="Global rankings">
        <Link to="/lists/heaviest-land-machines/" className="standing-tile">
          <span>Mass Rank</span>
          <strong>#{standings.massRank}</strong>
          <small>of {dataset.counts.machines} machines</small>
        </Link>
        <Link to="/lists/longest-vehicles-vessels/" className="standing-tile">
          <span>Length Rank</span>
          <strong>#{standings.lengthRank}</strong>
          <small>{formatMetersShort(machine.length_m)} long</small>
        </Link>
        <Link to="/lists/largest-aircraft/" className="standing-tile">
          <span>Height Rank</span>
          <strong>#{standings.heightRank}</strong>
          <small>{formatMetersShort(machine.height_m)} vertical</small>
        </Link>
        <Link to="/lists/highest-power-output/" className="standing-tile">
          <span>Power Rank</span>
          <strong>{standings.powerRank ? `#${standings.powerRank}` : '—'}</strong>
          <small>{standings.powerRank ? `of ${standings.totalWithPower} rated` : 'not MW-rated'}</small>
        </Link>
        <Link to="/lists/greatest-heavy-lift/" className="standing-tile">
          <span>Lift / Payload Rank</span>
          <strong>{standings.liftRank ? `#${standings.liftRank}` : '—'}</strong>
          <small>{standings.liftRank ? `of ${standings.totalWithLift} rated` : 'throughput class'}</small>
        </Link>
        <Link to={`/domains/${machine.domain_id}/`} className="standing-tile">
          <span>Domain Mass Rank</span>
          <strong>
            #{standings.domainMassRank}/{standings.domainTotal}
          </strong>
          <small>{domain?.name}</small>
        </Link>
      </section>

      <SizeOverlayComparer machine={machine} />

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Geographic Location</p>
            <h2>Build Yard / Operating Site &amp; Domain Peers</h2>
          </div>
          <Link to="/compare/">Compare with another machine &rarr;</Link>
        </div>
        <MachineMap machines={domainPeers} focusMachine={machine} defaultZoom showLocalityStrip />
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Engineering &amp; Historical Dossier</p>
        <h2>Architecture, Drive Systems &amp; Record Context</h2>
        <p>{machine.engineering_note}</p>
        <p>{machine.record_note}</p>
        <p>{editorial.scaleContext}</p>
        <h3>{editorial.labels.domain} Engineering Fundamentals</h3>
        <p>{editorial.domainGuide.overview}</p>
        <p>{editorial.domainGuide.engineering}</p>
        <p>{editorial.domainGuide.limits}</p>
        <h3>{editorial.labels.era} Context</h3>
        <p>{editorial.eraGuide}</p>
        <h3>Lifecycle Status: {editorial.labels.status}</h3>
        <p>{editorial.statusGuide}</p>
      </article>

      {comparisonPeers.length > 0 && (
        <section className="section-block">
          <div className="section-head">
            <div>
              <p className="eyebrow">Domain Peers</p>
              <h2>Other {domain?.name ?? machine.domain_name} Machines</h2>
            </div>
            <Link to={`/domains/${machine.domain_id}/`}>View all in domain &rarr;</Link>
          </div>
          <ResponsiveTable
            caption={`Peer comparison of ${domain?.name ?? machine.domain_name} megamachines`}
            headers={['Machine', 'Country', 'Year', 'Mass', 'Length', 'Height', 'Power']}
            rows={comparisonPeers.map((p) => ({
              key: p.id,
              header: <Link to={`/machines/${p.id}/`}>{p.name}</Link>,
              numericIndices: [2, 3, 4, 5, 6],
              cells: [
                <Link key="country" to={`/countries/${p.country_id}/`}>{p.country_name}</Link>,
                <span key="yr" className="mono">{p.year_introduced}</span>,
                <span key="mass" className="mono">{formatTonsShort(p.mass_tons)}</span>,
                <span key="len" className="mono">{formatMetersShort(p.length_m)}</span>,
                <span key="ht" className="mono">{formatMetersShort(p.height_m)}</span>,
                <span key="pwr" className="mono">{formatPowerShort(p.power_mw)}</span>,
              ],
            }))}
          />
        </section>
      )}

      {machine.crosslinks.length > 0 && (
        <section className="section-block">
          <p className="eyebrow">Related Engineering &amp; Network Connections</p>
          <h2>Cross-Linked Megamachines &amp; Sites</h2>
          <div className="cross-grid">
            {machine.crosslinks.map((x) => {
              const target = getCrosslinkUrl(x.target_site, x.target_slug);
              if (target.external) {
                return (
                  <a
                    key={`${x.target_site}-${x.target_slug}`}
                    href={target.href}
                    target="_blank"
                    rel="noreferrer"
                    className="cross-card"
                  >
                    <span className="pill-tag">{getCrosslinkSiteLabel(x.target_site)}</span>
                    <h3>{x.target_name} &nearr;</h3>
                    <p className="muted">{x.relation_note}</p>
                  </a>
                );
              }
              return (
                <Link
                  key={`${x.target_site}-${x.target_slug}`}
                  to={target.href}
                  className="cross-card"
                >
                  <span className="pill-tag">{getCrosslinkSiteLabel(x.target_site)}</span>
                  <h3>{x.target_name} &rarr;</h3>
                  <p className="muted">{x.relation_note}</p>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="section-block">
        <div className="section-head">
          <h2>More Flagship Megamachines</h2>
          <Link to="/machines/">Full directory &rarr;</Link>
        </div>
        <div className="machine-grid">
          {dataset.machines
            .filter((m) => m.id !== machine.id)
            .slice(0, 3)
            .map((m) => (
              <MachineCard key={m.id} machine={m} />
            ))}
        </div>
      </section>

      <FaqAccordion heading={`${machine.name} — Frequently Asked Questions`} items={faqs} />
    </div>
  );
}
