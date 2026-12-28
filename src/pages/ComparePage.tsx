import { Link } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { MachineComparer } from '../components/MachineComparer';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { dataset, formatMetersShort, formatPowerShort, formatTonsShort } from '../data/db';
import { HOME_FAQS } from '../data/prose';

export function ComparePage() {
  const benchmarks = [
    dataset.machines.find((m) => m.id === 'bagger-293'),
    dataset.machines.find((m) => m.id === 'pioneering-spirit'),
    dataset.machines.find((m) => m.id === 'prelude-flng'),
    dataset.machines.find((m) => m.id === 'antonov-an-225-mriya'),
    dataset.machines.find((m) => m.id === 'belaz-75710'),
    dataset.machines.find((m) => m.id === 'three-gorges-dam-turbines'),
  ].filter((m): m is NonNullable<typeof m> => Boolean(m));

  return (
    <div className="container page-flow">
      <header className="group-header">
        <p className="eyebrow">Head-to-Head Spec Tool</p>
        <h1>Compare Megamachines</h1>
        <p className="hero-lead">
          Pair any two record-breaking machines from the 100-entry global atlas side by side across length, height,
          operating mass, payload or lift tonnage, and megawatt output with linear envelope overlays.
        </p>
      </header>

      <MachineComparer />

      <section className="section-block">
        <h2>Iconic Cross-Domain Benchmarks</h2>
        <ResponsiveTable
          caption="Representative engineering record-breakers across Megamachines Index"
          headers={['Machine', 'Domain', 'Year', 'Mass', 'Length', 'Height', 'Power']}
          rows={benchmarks.map((m) => ({
            key: m.id,
            header: <Link to={`/machines/${m.id}/`}>{m.name}</Link>,
            numericIndices: [2, 3, 4, 5, 6],
            cells: [
              m.domain_name,
              <span key="yr" className="mono">{m.year_introduced}</span>,
              <span key="mass" className="mono">{formatTonsShort(m.mass_tons)}</span>,
              <span key="len" className="mono">{formatMetersShort(m.length_m)}</span>,
              <span key="ht" className="mono">{formatMetersShort(m.height_m)}</span>,
              <span key="pwr" className="mono">{formatPowerShort(m.power_mw)}</span>,
            ],
          }))}
        />
      </section>

      <article className="editorial-card">
        <h2>Interpreting Cross-Domain Comparisons Fairly</h2>
        <p>
          Comparing a 14,200-tonne German bucket-wheel excavator against a 285-tonne Antonov cargo plane or a 440-tonne
          hydroelectric turbine runner immediately exposes how physical environment sets the design rules. Aviation
          trades mass brutally for thrust-to-weight margins; offshore vessels harness seawater buoyancy to move
          600,000-tonne LNG factories; mining machinery packs maximum traction onto soft earthen benches.
        </p>
        <p>
          Use the preset matchups above or select any two machines manually to inspect both absolute magnitudes and
          relative ratios. On individual machine dossier pages, the Size &amp; Mass Scale Comparer translates every
          metric into everyday references—sedans, city buses, blue whales, football fields, elephants, and Boeing 747s.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
