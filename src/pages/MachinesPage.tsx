import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { MachineCard } from '../components/MachineCard';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  dataset,
  erasMap,
  formatMetersShort,
  formatPowerShort,
  formatTonsShort,
  statusesMap,
} from '../data/db';
import { HOME_FAQS } from '../data/prose';

type SortKey = 'rank' | 'mass' | 'length' | 'height' | 'power' | 'year-new' | 'year-old' | 'name';

export function MachinesPage() {
  const uid = useId();
  const [query, setQuery] = useState('');
  const [domainId, setDomainId] = useState('all');
  const [countryId, setCountryId] = useState('all');
  const [eraId, setEraId] = useState('all');
  const [statusId, setStatusId] = useState('all');
  const [sortBy, setSortBy] = useState<SortKey>('rank');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = dataset.machines.filter((m) => {
      if (domainId !== 'all' && m.domain_id !== domainId) return false;
      if (countryId !== 'all' && m.country_id !== countryId) return false;
      if (eraId !== 'all' && m.era_id !== eraId) return false;
      if (statusId !== 'all' && m.status_id !== statusId) return false;
      if (q) {
        const hay = `${m.name} ${m.manufacturer} ${m.country_name} ${m.location_label} ${m.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'mass') return b.mass_tons - a.mass_tons || a.rank - b.rank;
      if (sortBy === 'length') return b.length_m - a.length_m || a.rank - b.rank;
      if (sortBy === 'height') return b.height_m - a.height_m || a.rank - b.rank;
      if (sortBy === 'power') return (b.power_mw ?? -1) - (a.power_mw ?? -1) || a.rank - b.rank;
      if (sortBy === 'year-new') return b.year_introduced - a.year_introduced || a.rank - b.rank;
      if (sortBy === 'year-old') return a.year_introduced - b.year_introduced || a.rank - b.rank;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return a.rank - b.rank;
    });
  }, [query, domainId, countryId, eraId, statusId, sortBy]);

  return (
    <div className="container page-flow">
      <header className="group-header">
        <p className="eyebrow">Complete Directory &middot; {dataset.counts.machines} Machines</p>
        <h1>All Record-Breaking Megamachines</h1>
        <p className="hero-lead">
          Filter all 100 profiled excavators, offshore crane hulls, container ships, airlifters, tunnel borers, rail
          giants, and energy turbines by discipline, nation, era, or lifecycle status—then toggle between visual cards
          and a responsive sticky-header specification table.
        </p>
      </header>

      <section className="filter-panel" aria-label="Filter megamachines">
        <div className="search-toolbar">
          <label htmlFor={`${uid}-q`} className="visually-hidden">
            Search megamachines
          </label>
          <input
            id={`${uid}-q`}
            type="search"
            className="search-input"
            placeholder="Search machine, builder, nation, or record..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <label htmlFor={`${uid}-sort`} className="visually-hidden">
            Sort results
          </label>
          <select
            id={`${uid}-sort`}
            className="select-input"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
          >
            <option value="rank">Sort: Atlas Rank</option>
            <option value="mass">Sort: Heaviest Mass</option>
            <option value="length">Sort: Longest Length</option>
            <option value="height">Sort: Tallest Height</option>
            <option value="power">Sort: Highest Power (MW)</option>
            <option value="year-new">Sort: Newest First</option>
            <option value="year-old">Sort: Oldest First</option>
            <option value="name">Sort: A–Z Name</option>
          </select>

          <div className="mode-switcher" role="group" aria-label="View mode">
            <button
              type="button"
              className={`tab-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              Cards
            </button>
            <button
              type="button"
              className={`tab-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              Table
            </button>
          </div>
        </div>

        <div className="filter-row">
          <select
            aria-label="Filter by domain"
            className="select-input"
            value={domainId}
            onChange={(e) => setDomainId(e.target.value)}
          >
            <option value="all">All Domains ({dataset.counts.domains})</option>
            {dataset.domains.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by country"
            className="select-input"
            value={countryId}
            onChange={(e) => setCountryId(e.target.value)}
          >
            <option value="all">All Nations ({dataset.counts.countries})</option>
            {dataset.countries.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by era"
            className="select-input"
            value={eraId}
            onChange={(e) => setEraId(e.target.value)}
          >
            <option value="all">All Eras ({dataset.counts.eras})</option>
            {dataset.eras.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            className="select-input"
            value={statusId}
            onChange={(e) => setStatusId(e.target.value)}
          >
            <option value="all">All Statuses ({dataset.counts.statuses})</option>
            {dataset.statuses.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name}
              </option>
            ))}
          </select>
        </div>

        <p className="results-meta">
          Showing <strong>{filtered.length}</strong> of {dataset.counts.machines} megamachines.
        </p>
      </section>

      {viewMode === 'grid' ? (
        <section className="machine-grid" aria-label="Filtered megamachines grid">
          {filtered.map((m) => (
            <MachineCard key={m.id} machine={m} />
          ))}
        </section>
      ) : (
        <ResponsiveTable
          caption={`Filtered specification directory showing ${filtered.length} megamachines`}
          headers={['Machine', 'Domain', 'Country', 'Era', 'Status', 'Mass', 'Length', 'Power']}
          rows={filtered.map((m) => ({
            key: m.id,
            header: <Link to={`/machines/${m.id}/`}>{m.name}</Link>,
            numericIndices: [5, 6, 7],
            cells: [
              <Link key="domain" to={`/domains/${m.domain_id}/`}>{m.domain_name}</Link>,
              <Link key="country" to={`/countries/${m.country_id}/`}>{m.country_name}</Link>,
              erasMap.get(m.era_id)?.name ?? m.era_id,
              statusesMap.get(m.status_id)?.name ?? m.status_id,
              <span key="mass" className="mono">{formatTonsShort(m.mass_tons)}</span>,
              <span key="len" className="mono">{formatMetersShort(m.length_m)}</span>,
              <span key="pwr" className="mono">{formatPowerShort(m.power_mw)}</span>,
            ],
          }))}
        />
      )}

      <article className="editorial-card">
        <h2>Navigating Cross-Domain Industrial Specifications</h2>
        <p>
          Every record inside this directory originates from normalized relational CSV tables compiled via SQLite with
          strict foreign-key and numeric checks. Sorting by operating mass spotlights floating hulls like Prelude FLNG
          and Seawise Giant; filtering strictly to Land &amp; Mining exposes Bagger 293, Overburden Conveyor Bridge F60,
          and 450-tonne payload dump trucks; toggling Energy &amp; Industrial surfaces 700 MW Francis turbines and 26.7 km
          particle accelerators.
        </p>
        <p>
          Need a direct matchup between two machines? Launch the <Link to="/compare/">Megamachine Comparer</Link> to
          align five core engineering metrics side by side, or dive into the eight curated{' '}
          <Link to="/lists/">Top 10 Lists</Link> covering heaviest land machines, longest vehicles, giant TBMs, and
          record heavy-lift ships.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
