import type { ListDef, Machine } from '../types';
import {
  dataset,
  domainsMap,
  erasMap,
  formatMeters,
  formatPower,
  formatTons,
  statusesMap,
} from './db';

export const DOMAIN_GUIDES: Record<
  string,
  { overview: string; engineering: string; limits: string }
> = {
  'land-mining': {
    overview:
      'Terrestrial earthmovers and surface-mining titans operate at scales unmatched by road-legal machinery. Freed from highway axle-weight regulations and urban clearance envelopes, engineers stack steel trusses, electric wheel drives, and multi-crawler bases to strip overburden continuously or haul 400-short-ton payloads around the clock.',
    engineering:
      'Modern ultra-class machines rely heavily on high-voltage AC electric drives, IGBT inverters, and trailing 7-to-14 kV substation cables because mechanical transmissions struggle above 3,000 kW. Ground-pressure management dictates wide crawler cleats—allowing 14,000-tonne bucket-wheel excavators to traverse soft lignite seams without sinking.',
    limits:
      'Primary constraints include assembly logistics (machines like Bagger 293 or Big Muskie must be welded piece by piece inside the mine pit), high-capital maintenance downtime, tire thermal limits on steep haul grades, and accelerating industry pressure toward zero-emission battery or trolley-assist electrification.',
  },
  'sea-offshore': {
    overview:
      'Water buoyancy frees naval architects from terrestrial gravity bottlenecks, making maritime vessels the heaviest self-propelled structures ever built by humanity. Supertankers, FLNG gas plants, 24,000-TEU boxships, and 250,000-GT cruise ships routinely exceed 350 to 488 meters in length and hundreds of thousands of tonnes of displacement.',
    engineering:
      'Low-speed electronically controlled two-stroke diesel engines push thermal efficiencies past 50%, supplemented on next-generation hulls by air-lubrication microbubble skirts, bulbous bows, LNG dual-fuel storage, and waste-heat steam recovery. Nuclear icebreakers and supercarriers replace bunker tanks entirely with multi-decade pressurized-water reactor cores.',
    limits:
      'Global vessel dimensions hit hard geographic ceilings at the Panama Canal, Suez Canal, Malacca Strait, port crane outreach, and deepwater draft depths (above 20 meters). Only a handful of bulk ore terminals and floating offshore stations can receive 400,000-DWT leviathans fully laden.',
  },
  'air-heavy-lift': {
    overview:
      'Heavy-lift aviation balances the cube-square penalty of structural mass against aerodynamic lift, runway bearing strength, and high-bypass turbofan efficiency. Every kilogram of wing spars, cargo floor ribs, or landing-gear bogies must justify itself across intercontinental range requirements and outsized freight envelopes.',
    engineering:
      'Designers distribute extreme takeoff weights—up to 640 tonnes on the An-225 Mriya—across 22-to-32-wheel undercarriages, carbon-fiber center wing boxes, kneeling nose ramps, or swing-tail hinges. Twin-fuselage carriers like Stratolaunch Roc harvest engines and avionics from widebody airliners to stretch wingspans beyond 117 meters.',
    limits:
      'Existing airport infrastructure caps commercial wingspans at 65-to-80 meters (forcing folding wingtips on the Boeing 777-9). High fuel burn per tonne-kilometer, limited production runs, and runway certification costs make super-heavy aircraft uniquely rare engineering icons.',
  },
  'cranes-rigging': {
    overview:
      'Heavy-lift cranes and offshore decommissioning vessels redefine vertical and marine construction by replacing hundreds of risky modular lifts with single unified hoists. From modular containerized ring cranes supporting nuclear domes ashore to twin-hull catamarans plucking 48,000-tonne topsides out of North Sea swells, rigging scale sets the tempo for global energy builds.',
    engineering:
      'Load moment ratings (measured in tonne-meters) govern crane physics far more than raw hook weight alone. Engineers expand leverage through circular rail rings, massive container-ballast counterweights, synchronized strand-jacks, dual 10,000-tonne tub cranes, and active wave-compensation hydraulics powered by redundant DP3 thruster plants.',
    limits:
      'Wind shear at 150-to-250-meter boom heights, seabed stability for jack-up footings, rigging wire-rope inspection intervals, and specialized mobilization timelines (often weeks by barge or hundreds of flatbed trailers) shape every heavy-lift project schedule.',
  },
  'tunneling-civil': {
    overview:
      'Subsurface megamachines carve highway, rail, hydroelectric, and subsea crossings beneath dense cities, active aquifers, and towering alpine ridges without collapsing overlying ground. Giant tunnel boring machines (TBMs) act as mobile underground factories stretching 100 to 410 meters from rotating cutterhead to trailing concrete-segment gantry.',
    engineering:
      'Soft saturated clays and ocean crossings demand pressurized earth-pressure balance (EPB) or bentonite slurry Mixshields withstanding up to 11 bar hydrostatic pressure—requiring hyperbaric chambers so technicians can inspect tungsten-carbide disc cutters under compressed air. Hard alpine granite relies on gripper-thrust main-beam shields pushing tens of meganewtons.',
    limits:
      'Geology remains the ultimate wildcard: unexpected boulders, fault shear zones, buried steel casings, or bearing seal damage (as on Seattle’s Bertha TBM) can halt progress for months while vertical rescue shafts are excavated down to the shield face.',
  },
  'rail-transport': {
    overview:
      'Steel-wheel-on-steel-rail contact lowers rolling friction to roughly one-tenth that of rubber tires, enabling locomotives to chain multi-kilometer freight consists or sustain 300–350 km/h high-speed corridors cleanly. Electromagnetic levitation removes mechanical rail contact entirely to push commercial passenger travel beyond 430 km/h.',
    engineering:
      'Distributed power and radio-controlled Locotrol braking let ultra-long iron-ore trains (such as BHP’s 7.35 km record consist) apply synchronized stopping force across nearly 700 wagons without snapping couplers. Passenger sets adopt articulated Jacobs bogies, silicon-carbide traction inverters, and aerodynamic nose cones to tame tunnel pressure waves.',
    limits:
      'Track geometry, overhead catenary clearances, bridge axle-load limits, siding lengths, and steep mountain gradients tightly govern trainset length, speed, and maximum drawbar tractive effort worldwide.',
  },
  'energy-industrial': {
    overview:
      'Power-generation turbines, particle colliders, fusion tokamaks, and single-dish radio telescopes represent the stationary apex of modern megamachine precision. Rather than moving across continents, they concentrate extreme temperatures, magnetic fields, hydraulic heads, or collector apertures into tightly engineered industrial complexes.',
    engineering:
      'Advances in metallurgy and superconductivity drive performance: single-crystal ceramic-coated gas turbine blades withstand 1,600°C firing temperatures; niobium-tin coils chilled below 4.5 K trap superheated plasma or accelerate proton beams near light speed; gearless permanent-magnet offshore wind turbines harvest 15 MW with fewer wearing parts.',
    limits:
      'Grid interconnection capacity, cryogenic cooling energy overhead, specialized one-off heavy transport for runners and cryostats, and multi-decade international funding cycles dictate the pace of next-generation scientific and energy machines.',
  },
};

export const ERA_GUIDES: Record<string, string> = {
  'early-industrial':
    'Built prior to 1940, early-industrial megamachines proved that continental-scale steel casting, concrete arch-gravity dams, and high-voltage power transmission could tame entire river basins. Machines like Hoover Dam’s Francis turbines introduced engineering margins so generous that original units remain spinning nearly a century later.',
  'mid-century':
    'Between 1940 and 1969, wartime urgency, cheap coal, and the Space Race spurred bold mechanical monuments: 800-mm railway artillery, wooden flying boats, Saturn V rocket crawlers, articulated Big Boy steam locomotives, and 12,000-tonne coal stripping shovels built without digital finite-element simulation.',
  'late-twentieth':
    'From 1970 through 1999, solid-state power electronics and global containerization enabled unprecedented scale jumps. Krupp and TAKRAF pushed bucket-wheel excavators past 14,000 tonnes; shipyards stretched tankers past 458 meters; Antonov built the An-225 Mriya; and Robbins/Markham TBMs united Britain with mainland Europe beneath the English Channel.',
  'modern-2000s':
    'The 2000s combined computerized CAD optimization with booming global trade and basic science. Three Gorges Dam brought 700 MW hydro turbines online, CERN activated the 26.7 km Large Hadron Collider, Airbus certified the double-deck A380, Wärtsilä unleashed the 80 MW RT-flex96C, and haul trucks standardized at 360-to-400 short tons.',
  'modern-2010s':
    'Ultra-class specialization peaked in the 2010s: BelAZ 75710 reached 450 tonnes of payload, TBM diameters smashed past 17.5 meters, Stratolaunch flew a 117.3-meter wing, Allseas launched Pioneering Spirit for 48,000-tonne single-lift removals, and China completed the 500-meter FAST radio telescope.',
  'current-2020s':
    'The 2020s frontier centers on energy transition, efficiency, and multi-fuel decarbonization. 24,000-TEU boxships adopt air-lubrication hulls, Icon of the Seas runs on LNG, offshore wind turbines climb to 280 meters at 15 MW per rotor, autonomous slurry TBMs dig beneath the Yangtze, and ITER assembles magnetic-confinement fusion hardware.',
};

export const STATUS_GUIDES: Record<string, string> = {
  active:
    'Active machines remain in documented operational, scientific, commercial, or heritage excursion service, undergoing scheduled overhauls, blade or track inspections, and component retrofits to preserve peak availability.',
  retired:
    'Retired machines have completed their primary construction or service campaign and stand idle, mothballed, partially disassembled, or awaiting transfer—common among custom one-off tunnel boring machines after breakthrough.',
  'scrapped-lost':
    'Scrapped or lost icons no longer exist in intact operational form, having been cut up for steel recycling (such as Seawise Giant or Big Muskie), burned in industrial fires (The Captain), or destroyed in armed conflict (Antonov An-225 Mriya).',
  preserved:
    'Preserved megamachines are intentionally maintained as museum exhibits, roadside engineering landmarks, or National Historic Landmarks, allowing visitors to inspect riveted mid-century steel, hydraulic cabs, and turbine housings firsthand.',
  'under-construction':
    'Under-construction machines remain actively in fabrication, flight-test certification, or multi-party assembly ahead of full commercial or experimental commissioning.',
};

export const HOME_FAQS = [
  {
    q: 'How are megamachines selected for Megamachines Index?',
    a: 'Every entry in the 100-machine atlas is a real, historically documented record-breaker or benchmark class across seven engineering domains: Land & Mining, Sea & Offshore, Air & Heavy Lift, Cranes & Rigging, Tunneling & Civil, Rail & Transport, and Energy & Industrial. No fictional concepts or unbuilt proposals are counted.',
  },
  {
    q: 'How does the true-scale SVG size comparer handle mass vs. length?',
    a: 'The Size & Mass Scale Comparer aligns each machine horizontally and vertically against four fixed benchmarks—a mid-size sedan (4.7 m × 1.45 m), city transit bus (12 m × 3.2 m), blue whale (30 m), and football field (105 m)—plus interactive equivalency cards converting operating mass or payload/lift tonnage into sedans (1.5 t), African elephants (6 t), and empty Boeing 747s (183 t).',
  },
  {
    q: 'Why do some ships list deadweight or gross tonnage while aircraft list empty mass?',
    a: 'Maritime, aviation, mining, and science industries standardize on different official reference weights. Each machine record uses its primary published mass figure (operating weight for land machines, empty weight for aircraft, displacement/DWT/GT for major vessels) and explicitly clarifies whether payload or lifting capacity refers to single-lift crane load, cargo capacity, or daily throughput notes.',
  },
  {
    q: 'Where do the world map coordinates come from?',
    a: 'Coordinates mark either the primary construction yard/factory or the landmark operating site of each machine, rendered client-side on Natural Earth 110m vector boundaries via d3-geo and topojson-client with direct links to OpenStreetMap for satellite and street-level inspection.',
  },
  {
    q: 'Can I compare two megamachines from different domains?',
    a: 'Yes. The Megamachine Comparer lets you pair any two of the 100 entries—such as Bagger 293 versus Big Muskie, or Prelude FLNG versus Seawise Giant—displaying matched linear bars for length, height, mass, payload/lift, and megawatt output alongside proportional SVG envelopes.',
  },
];

export function buildMachineEditorial(machine: Machine) {
  const domain = domainsMap.get(machine.domain_id);
  const era = erasMap.get(machine.era_id);
  const status = statusesMap.get(machine.status_id);

  const avgMass =
    dataset.machines.reduce((acc, m) => acc + m.mass_tons, 0) / dataset.machines.length;
  const sedanCount = Math.round(machine.mass_tons / 1.5).toLocaleString('en-US');
  const elephantCount = (machine.mass_tons / 6).toLocaleString('en-US', {
    maximumFractionDigits: machine.mass_tons >= 60 ? 0 : 1,
  });
  const footballFields = (machine.length_m / 105).toLocaleString('en-US', {
    maximumFractionDigits: 2,
  });

  const scaleContext = `At ${formatMeters(machine.length_m)} long (roughly ${footballFields} regulation 105-meter football fields end to end) and ${formatTons(machine.mass_tons)}, ${machine.name} weighs approximately as much as ${sedanCount} mid-size sedans or ${elephantCount} African elephants. Across all 100 profiled megamachines in this atlas, it ranks #${machine.mass_rank} in primary mass, #${machine.length_rank} in length, and #${machine.height_rank} in height${machine.power_rank ? `, plus #${machine.power_rank} in rated megawatts (${formatPower(machine.power_mw)})` : ''}. The atlas average operating mass sits near ${Math.round(avgMass).toLocaleString('en-US')} tonnes, heavily skewed upward by floating offshore vessels and tankers.`;

  return {
    scaleContext,
    domainGuide: DOMAIN_GUIDES[machine.domain_id] ?? DOMAIN_GUIDES['land-mining'],
    eraGuide: ERA_GUIDES[machine.era_id] ?? ERA_GUIDES['modern-2010s'],
    statusGuide: STATUS_GUIDES[machine.status_id] ?? STATUS_GUIDES.active,
    labels: {
      domain: domain?.name ?? machine.domain_name,
      era: era?.name ?? machine.era_id,
      status: status?.name ?? machine.status_id,
    },
  };
}

export function buildMachineFaqs(machine: Machine) {
  const domain = domainsMap.get(machine.domain_id);
  const era = erasMap.get(machine.era_id);
  const status = statusesMap.get(machine.status_id);

  return [
    {
      q: `Who built ${machine.name} and when was it introduced?`,
      a: `${machine.name} was built by ${machine.manufacturer} (${machine.country_name}) and introduced in ${machine.year_introduced}, placing it in the ${era?.name ?? machine.era_id} era. Its primary build or operating site is ${machine.location_label}.`,
    },
    {
      q: `How large and heavy is ${machine.name}?`,
      a: `${machine.name} measures ${formatMeters(machine.length_m)} long, ${formatMeters(machine.width_m)} wide, and ${formatMeters(machine.height_m)} tall, with a recorded primary mass of ${formatTons(machine.mass_tons)} (ranking #${machine.mass_rank} overall in Megamachines Index).`,
    },
    {
      q: `What engineering record does ${machine.name} hold?`,
      a: machine.record_note,
    },
    {
      q: `What is ${machine.name}’s power rating and lifting or payload capacity?`,
      a: `${machine.power_mw !== null ? `Installed power output is rated at ${formatPower(machine.power_mw)} (#${machine.power_rank} among powered machines in the atlas). ` : 'No single prime-mover megawatt rating is published for this structure. '}${machine.payload_or_lift_tons !== null ? `Its rated single lift, cargo, or payload capacity is ${formatTons(machine.payload_or_lift_tons)}.` : 'Its primary metric is continuous throughput or structural scale rather than discrete lifting tonnage.'}`,
    },
    {
      q: `What is the current operational status of ${machine.name}?`,
      a: `${machine.name} is currently classified as ${status?.name ?? machine.status_id} inside the ${domain?.name ?? machine.domain_name} domain. ${STATUS_GUIDES[machine.status_id] ?? ''}`,
    },
    {
      q: `How does ${machine.name} compare to everyday objects in scale?`,
      a: `At ${machine.length_m} m long, it spans ${(machine.length_m / 4.7).toFixed(1)} mid-size sedans parked bumper to bumper, ${(machine.length_m / 12).toFixed(1)} city buses, or ${(machine.length_m / 105).toFixed(2)} regulation football fields. By mass, it equals roughly ${Math.round(machine.mass_tons / 1.5).toLocaleString('en-US')} sedans or ${(machine.mass_tons / 183).toLocaleString('en-US', { maximumFractionDigits: 2 })} empty Boeing 747 airliners.`,
    },
  ];
}

export function buildGroupStats(items: Machine[]) {
  const count = items.length || 1;
  const activeCount = items.filter((m) => m.status_id === 'active').length;
  const totalMass = Math.round(items.reduce((acc, m) => acc + m.mass_tons, 0));
  const maxLength = Math.max(...items.map((m) => m.length_m), 0);
  const maxPower = Math.max(...items.map((m) => m.power_mw ?? 0), 0);
  const earliest = Math.min(...items.map((m) => m.year_introduced), 2026);
  return {
    count: items.length,
    activeCount,
    totalMass,
    maxLength,
    maxPower,
    earliest,
    avgMass: Math.round(totalMass / count),
  };
}

export function buildGroupEditorial(
  kind: 'domain' | 'country' | 'era' | 'status',
  id: string,
  title: string,
  items: Machine[]
): string[] {
  const stats = buildGroupStats(items);
  const heaviest = [...items].sort((a, b) => b.mass_tons - a.mass_tons)[0];
  const longest = [...items].sort((a, b) => b.length_m - a.length_m)[0];
  const intro = `This ${kind} profile gathers ${stats.count} documented megamachine${stats.count === 1 ? '' : 's'} totaling roughly ${stats.totalMass.toLocaleString('en-US')} metric tonnes in combined recorded primary mass, with ${stats.activeCount} currently active in service. Earliest recorded introduction in this cohort dates back to ${stats.earliest}.`;
  const leaders =
    heaviest && longest
      ? `The heaviest profiled entry here is ${heaviest.name} (${formatTons(heaviest.mass_tons)}, built by ${heaviest.manufacturer}), while ${longest.name} leads in overall length at ${formatMeters(longest.length_m)}. ${stats.maxPower > 0 ? `Peak single-machine power output reaches ${formatPower(stats.maxPower)}.` : ''}`
      : '';

  if (kind === 'domain') {
    const g = DOMAIN_GUIDES[id];
    if (g) return [intro, g.overview, g.engineering, g.limits, leaders].filter(Boolean);
  }
  if (kind === 'era') {
    const g = ERA_GUIDES[id];
    if (g) return [intro, g, leaders, 'Comparing machines built inside the same decade isolates manufacturing jumps in high-strength weldable steels, composite wing boxes, IGBT traction inverters, and pressurized tunnel shield seals—separating true generational leaps from raw scale inflation.'].filter(Boolean);
  }
  if (kind === 'status') {
    const g = STATUS_GUIDES[id];
    if (g) return [intro, g, leaders, 'Operational lifecycle determines how historians verify specs: active vessels and plants submit ongoing survey tonnage and power metrics, whereas retired or scrapped icons rely on archival shipyard blueprints, test logs, and museum preservation measurements.'].filter(Boolean);
  }

  return [
    intro,
    leaders,
    `${title}’s industrial engineering footprint reflects local resource geography, shipyard or factory assembly capacity, and cross-border export partnerships. Many record-breakers assembled inside one nation operate commercially across global trade lanes, offshore energy basins, or international research collaborations.`,
    'Click any machine card or table row above to inspect its full true-scale SVG silhouette overlay against everyday benchmarks, review interactive sedan/elephant/Boeing 747 equivalency cards, explore its Natural Earth site map, or jump into head-to-head comparison against peers worldwide.',
  ].filter(Boolean);
}

export function buildGroupFaqs(
  kind: 'domain' | 'country' | 'era' | 'status',
  title: string,
  items: Machine[]
) {
  const heaviest = [...items].sort((a, b) => b.mass_tons - a.mass_tons)[0];
  const oldest = [...items].sort((a, b) => a.year_introduced - b.year_introduced)[0];
  const activeCount = items.filter((m) => m.status_id === 'active').length;

  return [
    {
      q: `How many ${title} megamachines are profiled in Megamachines Index?`,
      a: `Megamachines Index profiles ${items.length} real-world record-breaking machine${items.length === 1 ? '' : 's'} classified under the ${title} ${kind}, of which ${activeCount} ${activeCount === 1 ? 'is' : 'are'} currently active.`,
    },
    {
      q: `Which ${title} machine is the heaviest?`,
      a: heaviest
        ? `${heaviest.name} (${heaviest.manufacturer}, ${heaviest.year_introduced}) ranks heaviest inside this ${kind} at ${formatTons(heaviest.mass_tons)}.`
        : 'No machines are currently listed in this category.',
    },
    {
      q: `What is the earliest machine represented in ${title}?`,
      a: oldest
        ? `${oldest.name} leads chronologically within this ${kind} group, introduced in ${oldest.year_introduced}.`
        : 'No introduction year is currently listed.',
    },
  ];
}

export function buildListEditorial(list: ListDef, items: Machine[]) {
  const top = items[0];
  const tenth = items[items.length - 1];
  const countries = new Set(items.map((m) => m.country_name));
  const activeCount = items.filter((m) => m.status_id === 'active').length;

  const paragraphs = [
    `${list.title} aggregates the ten standout machines in Megamachines Index sorted specifically for ${list.metricLabel.toLowerCase()}. Across these ten benchmark designs, ${countries.size} manufacturing or flag nations are represented, and ${activeCount} entries remain actively operating today.`,
    top && tenth
      ? `At the summit sits ${top.name} (${list.getMetric(top)}, built by ${top.manufacturer} in ${top.year_introduced}), while #10 ${tenth.name} rounds out the table at ${list.getMetric(tenth)}. Comparing the spread between first and tenth exposes whether engineering records cluster tightly around practical infrastructure limits or leap sharply via one-off bespoke prototypes.`
      : '',
    'Because industrial measurements vary by domain—displacement versus gross tonnage at sea, operating mass versus empty weight in aviation, or single-hook lift versus continuous mining throughput—every dossier page explains the measurement convention clearly alongside interactive SVG overlays and tonnage equivalencies.',
  ].filter(Boolean);

  const faqs = [
    {
      q: `Which machine ranks #1 on the ${list.title} list?`,
      a: top
        ? `${top.name} (${top.country_name}) ranks #1 on ${list.title} with a headline figure of ${list.getMetric(top)}. ${top.record_note}`
        : 'No leader is available.',
    },
    {
      q: `How many machines on ${list.title} are still active?`,
      a: `${activeCount} of the 10 machines profiled on ${list.title} remain in active operational service; the rest are retired, preserved, under construction, or scrapped/lost.`,
    },
    {
      q: `How can I compare entries from ${list.shortTitle} side by side?`,
      a: 'Open the Megamachine Comparer to select any two machines from this ranking (or any two entries across the 100-machine atlas) and compare length, height, mass, payload/lift, and power output directly.',
    },
  ];

  return { paragraphs, faqs };
}
