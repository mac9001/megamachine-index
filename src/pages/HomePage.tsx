import { Link } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { MachineCard } from '../components/MachineCard';
import { MachineMap } from '../components/MachineMap';
import {
  dataset,
  formatPowerShort,
  formatTonsShort,
  getGlobalSummaryStats,
  LIST_DEFS,
} from '../data/db';
import { HOME_FAQS } from '../data/prose';

export function HomePage() {
  const featured = dataset.machines.slice(0, 9);
  const stats = getGlobalSummaryStats();
  const heaviest = [...dataset.machines]
    .sort((a, b) => b.mass_tons - a.mass_tons || a.rank - b.rank)
    .slice(0, 5);
  const mostPowerful = [...dataset.machines]
    .filter((m) => m.power_mw !== null)
    .sort((a, b) => (b.power_mw ?? 0) - (a.power_mw ?? 0) || a.rank - b.rank)
    .slice(0, 5);

  return (
    <div className="container page-flow">
      <section className="hero-card">
        <p className="eyebrow">Heavy Engineering Reference Atlas &middot; 100 Record-Breakers</p>
        <h1>Megamachines Index</h1>
        <p className="hero-lead">
          Inspect 100 real-world record-breaking machines spanning bucket-wheel excavators, twin-hull crane ships,
          floating LNG plants, superjumbo cargo jets, giant tunnel boring machines, record ore trains, and fusion
          megaprojects across {stats.countries} nations. Every dossier pairs true-scale SVG silhouette overlays with
          Natural Earth mapping and normalized SQLite specifications.
        </p>
        <div className="hero-actions">
          <Link to="/machines/" className="btn-primary">
            Browse All 100 Machines
          </Link>
          <Link to="/lists/" className="btn-secondary">
            Explore Top 10 Lists
          </Link>
          <Link to="/compare/" className="btn-secondary">
            Compare Two Machines
          </Link>
        </div>
        <dl className="hero-stats">
          <div>
            <dt>Machines</dt>
            <dd>{stats.total}</dd>
          </div>
          <div>
            <dt>Active Service</dt>
            <dd>{stats.active}</dd>
          </div>
          <div>
            <dt>Domains</dt>
            <dd>{stats.domains}</dd>
          </div>
          <div>
            <dt>Nations</dt>
            <dd>{stats.countries}</dd>
          </div>
          <div>
            <dt>Peak Power</dt>
            <dd>{formatPowerShort(stats.maxPower)}</dd>
          </div>
        </dl>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Interactive World Map</p>
            <h2>Build Yards &amp; Operating Sites Worldwide</h2>
          </div>
          <p className="muted">
            Select any marker to open its specification dossier. Hazard-yellow markers denote machines currently active.
          </p>
        </div>
        <MachineMap machines={dataset.machines} height={440} defaultZoom={false} />
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Flagship Titans</p>
            <h2>Iconic Record-Breaking Megamachines</h2>
          </div>
          <Link to="/machines/">View full directory &rarr;</Link>
        </div>
        <div className="machine-grid">
          {featured.map((m) => (
            <MachineCard key={m.id} machine={m} />
          ))}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Mass Leaders</p>
          <h2>Heaviest Machines in the Atlas</h2>
          <ol className="rank-list">
            {heaviest.map((m) => (
              <li key={m.id}>
                <Link to={`/machines/${m.id}/`}>{m.name}</Link>
                <span className="mono amber-text">{formatTonsShort(m.mass_tons)}</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/heaviest-land-machines/">Open Top 10 Heaviest Land list &rarr;</Link>
          </p>
        </div>
        <div className="panel-card">
          <p className="eyebrow">Megawatt Leaders</p>
          <h2>Highest Power Output Units</h2>
          <ol className="rank-list">
            {mostPowerful.map((m) => (
              <li key={m.id}>
                <Link to={`/machines/${m.id}/`}>{m.name}</Link>
                <span className="mono steel-text">{formatPowerShort(m.power_mw)}</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/highest-power-output/">Open Top 10 Highest Power list &rarr;</Link>
          </p>
        </div>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Curated Rankings</p>
            <h2>Eight Top 10 Megamachine Lists</h2>
          </div>
          <Link to="/lists/">See all lists &rarr;</Link>
        </div>
        <div className="taxonomy-grid">
          {LIST_DEFS.map((list) => (
            <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
              <span className="eyebrow">{list.eyebrow}</span>
              <h3>{list.shortTitle}</h3>
              <p className="muted">{list.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-block">
        <p className="eyebrow">Browse By Discipline</p>
        <h2>Seven Engineering Domains</h2>
        <div className="taxonomy-grid">
          {dataset.domains.map((d) => {
            const count = dataset.machines.filter((m) => m.domain_id === d.id).length;
            return (
              <Link key={d.id} to={`/domains/${d.id}/`} className="taxonomy-tile">
                <span className="mono muted">{count} machines</span>
                <h3>{d.name}</h3>
                <p className="muted">{d.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Chronology</p>
          <h2>Browse By Engineering Era</h2>
          <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
            {dataset.eras.map((e) => {
              const count = dataset.machines.filter((m) => m.era_id === e.id).length;
              return (
                <Link key={e.id} to={`/eras/${e.id}/`} className="pill-tag link-pill">
                  {e.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
        <div className="panel-card">
          <p className="eyebrow">Lifecycle</p>
          <h2>Browse By Operational Status</h2>
          <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
            {dataset.statuses.map((st) => {
              const count = dataset.machines.filter((m) => m.status_id === st.id).length;
              return (
                <Link key={st.id} to={`/statuses/${st.id}/`} className="pill-tag link-pill">
                  {st.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Reference Methodology</p>
        <h2>Why Scale Records Matter Across Land, Sea, Air &amp; Energy</h2>
        <p>
          Every megamachine reflects the exact boundary where materials science, structural mechanics, power density, and
          logistics intersect. On land, crawler cleats and trailing high-voltage cables let Bagger 293 weigh 14,200
          tonnes without sinking into lignite soil. At sea, Archimedes’ buoyancy supports 600,000-tonne floating LNG
          hulls like Prelude. In the air, composite spars and turbofan clusters squeeze maximum payload inside strict
          runway and wing-box envelopes.
        </p>
        <p>
          Megamachines Index brings all 100 real-world record-breakers into one normalized SQLite database covering
          dimensions, primary mass, lift or payload ratings, megawatt power, manufacturer, build coordinates, and
          operational lifecycle—so engineers, students, and enthusiasts can inspect true-scale SVG silhouettes and
          benchmark any two titans head to head.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
