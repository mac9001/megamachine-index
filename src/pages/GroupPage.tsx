import { Link, useParams } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { MachineCard } from '../components/MachineCard';
import { MachineMap } from '../components/MachineMap';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  countriesMap,
  dataset,
  domainsMap,
  erasMap,
  formatMetersShort,
  formatPowerShort,
  formatTonsShort,
  statusesMap,
} from '../data/db';
import { buildGroupEditorial, buildGroupFaqs, buildGroupStats } from '../data/prose';

export type GroupKind = 'domain' | 'country' | 'era' | 'status';

export function GroupPage({ kind }: { kind: GroupKind }) {
  const { id } = useParams();

  let title = '';
  let eyebrow = '';
  let description = '';
  let items = dataset.machines;
  let peers: Array<{ id: string; name: string; href: string }> = [];

  if (kind === 'domain') {
    const d = id ? domainsMap.get(id) : undefined;
    if (!d) return <NotFound label="domain" id={id} />;
    title = d.name;
    eyebrow = 'Engineering Discipline';
    description = d.description;
    items = dataset.machines.filter((m) => m.domain_id === d.id);
    peers = dataset.domains.filter((x) => x.id !== d.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/domains/${x.id}/`,
    }));
  } else if (kind === 'era') {
    const e = id ? erasMap.get(id) : undefined;
    if (!e) return <NotFound label="era" id={id} />;
    title = e.name;
    eyebrow = 'Engineering Era';
    description = e.description;
    items = dataset.machines.filter((m) => m.era_id === e.id);
    peers = dataset.eras.filter((x) => x.id !== e.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/eras/${x.id}/`,
    }));
  } else if (kind === 'status') {
    const st = id ? statusesMap.get(id) : undefined;
    if (!st) return <NotFound label="status" id={id} />;
    title = st.name;
    eyebrow = 'Operational Status';
    description = st.description;
    items = dataset.machines.filter((m) => m.status_id === st.id);
    peers = dataset.statuses.filter((x) => x.id !== st.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/statuses/${x.id}/`,
    }));
  } else {
    const c = id ? countriesMap.get(id) : undefined;
    if (!c) return <NotFound label="country" id={id} />;
    title = c.name;
    eyebrow = `Manufacturer / Flag Nation · ${c.continent}`;
    description = `Record-breaking megamachines built by manufacturers based in ${c.name} or flagged to ${c.name}, complete with specs, coordinates, and engineering notes.`;
    items = dataset.machines.filter((m) => m.country_id === c.id);
    peers = dataset.countries
      .filter((x) => x.continent === c.continent && x.id !== c.id)
      .map((x) => ({
        id: x.id,
        name: x.name,
        href: `/countries/${x.id}/`,
      }));
  }

  const sortedItems = [...items].sort((a, b) => b.mass_tons - a.mass_tons || a.rank - b.rank);
  const stats = buildGroupStats(sortedItems);
  const paragraphs = buildGroupEditorial(kind, id ?? '', title, sortedItems);
  const faqs = buildGroupFaqs(kind, title, sortedItems);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Megamachines Index</Link>
        <span aria-hidden="true">/</span>
        <Link to="/machines/">Machines</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title} Megamachines</h1>
        <p className="hero-lead">{description}</p>
        <dl className="hero-stats">
          <div>
            <dt>Machines</dt>
            <dd>{stats.count}</dd>
          </div>
          <div>
            <dt>Active</dt>
            <dd>{stats.activeCount}</dd>
          </div>
          <div>
            <dt>Combined Mass</dt>
            <dd>{formatTonsShort(stats.totalMass)}</dd>
          </div>
          <div>
            <dt>Max Length</dt>
            <dd>{formatMetersShort(stats.maxLength)}</dd>
          </div>
          <div>
            <dt>Earliest Intro</dt>
            <dd>{stats.earliest}</dd>
          </div>
        </dl>
      </header>

      <section className="section-block">
        <MachineMap
          machines={sortedItems}
          focusMachine={kind === 'country' && sortedItems.length === 1 ? sortedItems[0] : undefined}
          defaultZoom={sortedItems.length < 30}
          height={380}
        />
      </section>

      <section className="machine-grid">
        {sortedItems.map((m) => (
          <MachineCard key={m.id} machine={m} />
        ))}
      </section>

      <ResponsiveTable
        caption={`${title} megamachines ranked by operating mass`}
        headers={['Machine', 'Domain', 'Country', 'Era', 'Status', 'Mass', 'Length', 'Power']}
        rows={sortedItems.map((m) => ({
          key: m.id,
          header: <Link to={`/machines/${m.id}/`}>{m.name}</Link>,
          numericIndices: [5, 6, 7],
          cells: [
            <Link key="dom" to={`/domains/${m.domain_id}/`}>{m.domain_name}</Link>,
            <Link key="cty" to={`/countries/${m.country_id}/`}>{m.country_name}</Link>,
            erasMap.get(m.era_id)?.name ?? m.era_id,
            statusesMap.get(m.status_id)?.name ?? m.status_id,
            <span key="mass" className="mono">{formatTonsShort(m.mass_tons)}</span>,
            <span key="len" className="mono">{formatMetersShort(m.length_m)}</span>,
            <span key="pwr" className="mono">{formatPowerShort(m.power_mw)}</span>,
          ],
        }))}
      />

      <article className="editorial-card">
        <h2>Engineering &amp; Industrial Overview</h2>
        {paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </article>

      <FaqAccordion items={faqs} />

      {peers.length > 0 && (
        <section className="section-block">
          <h2>Explore Related {kind === 'country' ? 'Nations' : 'Categories'}</h2>
          <div className="pill-rail">
            {peers.map((p) => (
              <Link key={p.id} to={p.href} className="pill-tag link-pill">
                {p.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function NotFound({ label, id }: { label: string; id?: string }) {
  return (
    <div className="container page-flow">
      <div className="not-found">
        <h1>Category Not Found</h1>
        <p className="muted">No {label} matched “{id}” in Megamachines Index.</p>
        <Link to="/machines/" className="btn-primary">
          Browse All Machines
        </Link>
      </div>
    </div>
  );
}
