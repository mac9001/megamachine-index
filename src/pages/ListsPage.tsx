import { Link, useParams } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { MachineCard } from '../components/MachineCard';
import { ResponsiveTable } from '../components/ResponsiveTable';
import {
  dataset,
  erasMap,
  formatMetersShort,
  formatPowerShort,
  formatTonsShort,
  LIST_DEFS,
  listsMap,
} from '../data/db';
import { buildListEditorial, HOME_FAQS } from '../data/prose';

export function ListsPage() {
  const { id } = useParams();

  if (!id) {
    return (
      <div className="container page-flow">
        <header className="group-header">
          <p className="eyebrow">Curated Rankings &middot; 8 Collections</p>
          <h1>Top 10 Megamachine Lists</h1>
          <p className="hero-lead">
            Explore eight thematic Top 10 rankings computed straight from the normalized Megamachines Index SQLite
            database—covering heaviest land machines, longest vehicles and vessels, highest megawatt output, heavy-lift
            cranes, largest aircraft, giant TBMs, ultra-class haul trucks, and mega container and cruise ships.
          </p>
        </header>

        <section className="taxonomy-grid">
          {LIST_DEFS.map((list) => {
            const top = list.filterSort(dataset.machines)[0];
            return (
              <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
                <span className="eyebrow">{list.eyebrow}</span>
                <h2>{list.title}</h2>
                <p className="muted">{list.description}</p>
                {top && (
                  <p className="tile-leader">
                    #1: <strong>{top.name}</strong> ({list.getMetric(top)})
                  </p>
                )}
              </Link>
            );
          })}
        </section>

        <article className="editorial-card">
          <h2>Why Rank Megamachines Across Eight Separate Disciplines?</h2>
          <p>
            No single number tells the whole engineering story of extreme scale. Operating mass favors floating hulls
            supported by seawater buoyancy—such as Seawise Giant and Prelude FLNG—where 500,000+ tonnes become
            practical. On land, Bagger 293 sets the ceiling at 14,200 tonnes because soil bearing pressure and crawler
            track widths constrain every additional steel girder. In aviation, thrust-to-weight physics keeps even the
            immense Antonov An-225 Mriya under 300 tonnes empty mass while pushing turbofan output to 137 MW.
          </p>
          <p>
            Grouping the atlas into eight focused Top 10 tables clarifies records inside matching physics regimes:
            comparing haul trucks by rated dump payload, tunnel boring machines by cutterhead diameter, heavy-lift
            vessels by certified single lift, and power generators by megawatt output. Open any ranking above for full
            ranked cards, sticky-header data tables, and engineering commentary—or visit the{' '}
            <Link to="/compare/">Megamachine Comparer</Link> to benchmark any pair directly.
          </p>
        </article>

        <FaqAccordion items={HOME_FAQS} />
      </div>
    );
  }

  const list = listsMap.get(id);
  if (!list) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>List Not Found</h1>
          <p className="muted">We could not find a curated ranking called “{id}”.</p>
          <Link to="/lists/" className="btn-primary">
            View All Top 10 Lists
          </Link>
        </div>
      </div>
    );
  }

  const items = list.filterSort(dataset.machines);
  const editorial = buildListEditorial(list, items);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Megamachines Index</Link>
        <span aria-hidden="true">/</span>
        <Link to="/lists/">Top 10 Lists</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{list.shortTitle}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{list.eyebrow}</p>
        <h1>{list.title}</h1>
        <p className="hero-lead">{list.description}</p>
      </header>

      <section className="machine-grid">
        {items.map((m, idx) => (
          <MachineCard
            key={m.id}
            machine={m}
            showMetricBadge={`#${idx + 1} · ${list.getMetric(m)}`}
          />
        ))}
      </section>

      <ResponsiveTable
        caption={`${list.title} — ranked metric breakdown`}
        headers={['Machine', 'Country', 'Domain', 'Era', list.metricLabel, 'Mass', 'Length', 'Power']}
        rows={items.map((m) => ({
          key: m.id,
          header: <Link to={`/machines/${m.id}/`}>{m.name}</Link>,
          numericIndices: [4, 5, 6, 7],
          cells: [
            <Link key="cty" to={`/countries/${m.country_id}/`}>{m.country_name}</Link>,
            <Link key="dom" to={`/domains/${m.domain_id}/`}>{m.domain_name}</Link>,
            erasMap.get(m.era_id)?.name ?? m.era_id,
            <span key="metric" className="mono amber-text">{list.getMetric(m)}</span>,
            <span key="mass" className="mono">{formatTonsShort(m.mass_tons)}</span>,
            <span key="len" className="mono">{formatMetersShort(m.length_m)}</span>,
            <span key="pwr" className="mono">{formatPowerShort(m.power_mw)}</span>,
          ],
        }))}
      />

      <article className="editorial-card">
        <h2>Engineering Analysis &amp; Record Context</h2>
        {editorial.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </article>

      <FaqAccordion items={editorial.faqs} />

      <section className="section-block">
        <h2>Explore Other Top 10 Lists</h2>
        <div className="pill-rail">
          {LIST_DEFS.filter((l) => l.id !== list.id).map((l) => (
            <Link key={l.id} to={`/lists/${l.id}/`} className="pill-tag link-pill">
              {l.shortTitle}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
