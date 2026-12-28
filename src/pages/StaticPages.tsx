import { Link } from 'react-router-dom';
import { dataset } from '../data/db';

const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL ?? 'maciej.ciupa@dinoindex.fun';

export function AboutPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Reference Charter &amp; Methodology</p>
        <h1>About Megamachines Index</h1>
        <p>
          Megamachines Index is an open-data engineering reference atlas documenting{' '}
          <strong>{dataset.counts.machines} real-world record-breaking machines</strong> built across{' '}
          <strong>{dataset.counts.countries} nations</strong> and seven major engineering disciplines. Operated as part
          of the <a href="https://mainindex.fun">mainindex.fun</a> network, it treats heavy industrial machinery—from
          open-pit bucket-wheel excavators and offshore decommissioning vessels to supersonic-era airlifters and fusion
          tokamaks—as measurable achievements of physics, metallurgy, and logistics.
        </p>

        <h2>Normalized SQLite Database Architecture</h2>
        <p>
          Every specification record begins in normalized relational CSV tables under <code>db/seed/</code>, compiled
          via Node 22 <code>node:sqlite</code> into a constrained SQLite database enforcing foreign keys and strict
          numeric range checks. Each machine stores manufacturer, operating or construction-yard coordinates, overall
          length, width or wingspan, vertical height, primary operating mass, rated payload or lifting tonnage (where
          meaningful), installed or output megawatts, introduction year, operational lifecycle status, engineering
          architecture notes, and documented world records.
        </p>
        <p>
          We deliberately exclude unbuilt sci-fi proposals, fictional vehicles, and purely speculative renderings.
          Under-construction entries such as ITER and the Boeing 777-9 are included strictly because full-scale physical
          hardware fabrication or flight testing is actively underway with verified mass and dimension envelopes.
        </p>

        <h2>Measurement Conventions &amp; True-Scale Comparison</h2>
        <p>
          Because heavy industries publish differing primary weight definitions, dossiers clarify domain conventions
          transparently: terrestrial excavators and haul trucks list operating weight or empty mass alongside payload;
          aircraft list operating empty mass alongside notes on maximum takeoff weight; ships report displacement,
          deadweight tonnage (DWT), or gross tonnage (GT) depending on vessel class; and turbines list single-unit rated
          power rather than combined multi-unit powerhouse totals.
        </p>
        <p>
          Every dossier page pairs those figures with our interactive <strong>Size &amp; Mass Scale Comparer</strong>—a
          proportional SVG silhouette overlay anchored against everyday objects (a 4.7 m sedan, 12 m city transit bus,
          30 m blue whale, and 105 m regulation football field) plus interactive tonnage equivalencies in sedans (1.5 t),
          African elephants (6 t), and empty Boeing 747 airliners (183 t).
        </p>

        <h2>Mapping, Sources &amp; Network Links</h2>
        <p>
          Specifications synthesize manufacturer engineering datasheets, maritime classification registries, aerospace
          certification manuals, Guinness World Records verifications, academic civil-engineering papers, and Wikipedia
          reference articles. Interactive world and regional maps render client-side from Natural Earth 110m vector
          boundaries via <code>d3-geo</code> and <code>topojson-client</code>, linking directly to OpenStreetMap for
          detailed shipyard, mine, or facility inspection.
        </p>
        <p>
          Have a verified correction, updated megawatt figure, or nomination for a newly commissioned record-breaker?
          Reach out anytime via our <Link to="/contact/">Contact page</Link>, or browse the{' '}
          <Link to="/machines/">complete 100-machine directory</Link>.
        </p>
      </article>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Corrections &amp; Nominations</p>
        <h1>Contact Megamachines Index</h1>
        <p>
          We welcome factual spec corrections, updated commissioning or scrapping statuses, new record verifications,
          broken link reports, and nominations for iconic real-world heavy machinery across underrepresented countries
          and engineering disciplines.
        </p>

        <h2>How to Reach Us</h2>
        <ul>
          <li>
            Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </li>
          <li>
            GitHub Issues:{' '}
            <a href="https://github.com/mac9001/megamachine-index/issues" target="_blank" rel="noreferrer">
              mac9001/megamachine-index
            </a>
          </li>
        </ul>

        <h2>What Helps Speed Up Spec Updates</h2>
        <p>
          Because every route in Megamachines Index compiles automatically from normalized CSV seed tables in{' '}
          <code>db/seed/</code>, the fastest way to verify a correction is to cite the machine slug or page URL, the
          exact field requiring revision (such as length, beam/wingspan, height, primary mass, lift or payload tonnage,
          megawatt output, year introduced, manufacturer, coordinates, or operational status), and a public authoritative
          source such as a manufacturer datasheet, ship classification entry, FAA/EASA type certificate, or peer-reviewed
          engineering report.
        </p>

        <h2>Scope &amp; Nomination Guidelines</h2>
        <p>
          Megamachines Index focuses strictly on physically constructed, record-breaking engineering machines spanning
          surface mining, offshore energy hulls, ultra-large shipping, strategic aviation, heavy rigging cranes, tunnel
          boring machines, high-speed and heavy-haul rail, turbines, colliders, fusion reactors, and radio telescopes.
          Purely static skyscrapers, dams considered solely as concrete walls rather than turbine assemblies, small
          consumer vehicles, and speculative future concepts without built hardware fall outside our core scope.
        </p>

        <h2>Editorial Review &amp; Privacy</h2>
        <p>
          Reader submissions are reviewed in batches as part of maintaining the wider{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> network of structured reference atlases. Please include the
          exact machine name or route path in your subject line whenever reporting a measurement discrepancy or broken
          sibling-site cross-link so our maintainers can reproduce and verify the change promptly against our CSV seed
          files. If you represent a manufacturer, shipyard, museum, or research institute sharing updated official
          specifications or commissioning milestones, public PDF datasheets or press releases are especially helpful.
        </p>
        <h2>Media &amp; Licensing Inquiries</h2>
        <p>
          Megamachines Index is an open-source reference project distributed under the MIT License. Educators,
          journalists, and students are free to link to individual machine dossiers, Top 10 lists, or true-scale SVG
          comparisons with attribution. For questions about dataset reuse, academic citations, or reporting an error in
          Natural Earth map coordinates, email us directly using the address listed above.
        </p>
        <p>
          Any email address or message you send is used exclusively to verify and reply to your inquiry; we never sell,
          rent, or enroll reader contacts in marketing lists. Read our <Link to="/privacy/">Privacy Policy</Link> and{' '}
          <Link to="/terms/">Terms of Use</Link> for full operational policies, or jump directly back to the{' '}
          <Link to="/machines/">100-machine directory</Link> and <Link to="/lists/">Top 10 Lists</Link>.
        </p>
      </article>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Site Policies</p>
        <h1>Privacy Policy</h1>
        <p>
          <em>Last updated: December 2026.</em>
        </p>
        <p>
          Megamachines Index is a static informational reference website operated as part of the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> network. We do not offer user accounts, comment sections,
          login walls, checkout flows, or personal data collection forms inside the application interface.
        </p>

        <h2>Hosting Infrastructure &amp; Transient Logs</h2>
        <p>
          Our prerendered HTML documents, CSS stylesheets, vector maps, and client scripts are delivered as static assets
          via Cloudflare Workers. Like standard web hosting providers, Cloudflare may process transient network request
          metadata—including IP addresses, requested URL paths, browser user-agent strings, and timestamps—strictly to
          route traffic reliably, mitigate abusive bot requests, and protect platform availability.
        </p>

        <h2>Analytics &amp; Advertising Integrations</h2>
        <p>
          When enabled at build time on the production domain through environment variables, this site may load Google
          Tag Manager, Google Analytics 4, and Google AdSense. Those third-party services may set cookies or read
          browser identifiers to evaluate aggregate readership statistics and serve relevant advertisements in accordance
          with Google’s privacy disclosures. You may disable, clear, or block cookies anytime using your browser’s built-in
          privacy controls or adjust Google advertising personalization directly in your Google account settings.
        </p>

        <h2>Outbound Reference &amp; Network Links</h2>
        <p>
          Machine dossiers include outbound links to Wikipedia, OpenStreetMap, and companion reference indexes inside the
          mainindex.fun network such as Landmark Index, Bridge Index, and Mountain Index. Following an external link
          transfers your session to that destination’s independent privacy policy and operational terms.
        </p>

        <h2>Children’s Privacy &amp; Regional Rights</h2>
        <p>
          Because Megamachines Index operates without user accounts, behavioral profiles, uploaded files, or newsletter
          subscriptions, we do not knowingly collect personal information from children or build persistent visitor
          records. Visitors residing in jurisdictions with data-protection legislation—such as the European Economic
          Area, United Kingdom, or California—can control third-party cookies via browser settings or request deletion
          of any voluntary email correspondence sent directly to our contact address.
        </p>

        <h2>Email Correspondence &amp; Policy Revisions</h2>
        <p>
          Messages sent voluntarily to report factual corrections or technical bugs are retained solely to review,
          verify, and answer the request. We may update this Privacy Policy as hosting infrastructure, R2 media delivery,
          or analytics settings evolve, noting the latest update date at the top of this page. For questions, visit our{' '}
          <Link to="/contact/">Contact page</Link> or review our <Link to="/terms/">Terms of Use</Link>.
        </p>
      </article>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="container page-flow">
      <article className="legal-card">
        <p className="eyebrow">Site Policies</p>
        <h1>Terms of Use</h1>
        <p>
          <em>Last updated: December 2026.</em>
        </p>
        <p>
          Welcome to Megamachines Index. By accessing or browsing this website, you agree to use its engineering data,
          maps, comparison tools, and written dossiers solely for lawful educational, research, journalism, and
          informational reference purposes.
        </p>

        <h2>Informational Nature &amp; Specification Variance</h2>
        <p>
          Dimensions, lengths, widths, wingspans, heights, operating masses, deadweight and gross tonnages, payload and
          crane lifting ratings, megawatt outputs, and historical record notes are compiled from public manufacturer
          datasheets, classification societies, and archival references for comparative study. Industrial equipment
          frequently receives mid-life retrofits, upgraded engines, lengthened hulls, or differing regional tonnage
          certifications; figures should therefore be treated as well-sourced comparative reference values rather than
          certified operational load charts or structural engineering approvals.
        </p>

        <h2>Operational Safety &amp; Site Access</h2>
        <p>
          Megamachines Index never provides crane rigging instructions, flight-performance tables, mine-safety
          clearances, live vessel positions, or public visitor schedules for active industrial yards, mines, or research
          facilities. Always verify operating safety limits, official manuals, and access permits directly with
          manufacturers, facility operators, or governing regulators.
        </p>

        <h2>Intellectual Property, Reuse &amp; Attribution</h2>
        <p>
          The website source code is distributed under the MIT License (Copyright © 2026 Maciej / mac9001). Underlying
          engineering measurements reflect publicly documented facts, and Natural Earth map vector layers reside in the
          public domain. You are welcome to link directly to any machine dossier, Top 10 list, or category route and to
          quote brief factual excerpts with clear attribution. Automated scraping that degrades site availability or
          republishing entire scraped datasets while misrepresenting authorship is prohibited.
        </p>

        <h2>Updates &amp; Limitation of Liability</h2>
        <p>
          We may revise these Terms of Use, normalized database schemas, or dataset entries periodically as new records
          are broken, corrected, or retired. This website is provided “as is” without warranties of any kind, express or
          implied, including merchantability, accuracy for industrial design, or fitness for a particular purpose. Under
          no circumstances shall the site maintainers or contributors be held liable for direct, indirect, or
          consequential losses arising from reliance upon reference figures, historical summaries, or comparative
          calculations published across the atlas. Direct questions or legal notices to our{' '}
          <Link to="/contact/">Contact page</Link>, or read our <Link to="/privacy/">Privacy Policy</Link> and{' '}
          <Link to="/about/">About page</Link>.
        </p>
      </article>
    </div>
  );
}
