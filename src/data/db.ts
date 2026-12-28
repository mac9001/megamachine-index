import rawData from './machines.json';
import type {
  Country,
  CrosslinkSite,
  Domain,
  Era,
  ListDef,
  Machine,
  MachinesDataset,
  Status,
} from '../types';

export const dataset = rawData as MachinesDataset;

export const domainsMap = new Map<string, Domain>(dataset.domains.map((d) => [d.id, d]));
export const countriesMap = new Map<string, Country>(dataset.countries.map((c) => [c.id, c]));
export const erasMap = new Map<string, Era>(dataset.eras.map((e) => [e.id, e]));
export const statusesMap = new Map<string, Status>(dataset.statuses.map((s) => [s.id, s]));
export const machinesMap = new Map<string, Machine>(dataset.machines.map((m) => [m.id, m]));

export const LANDMARK_SITE_URL = (
  import.meta.env.VITE_LANDMARK_SITE_URL ?? 'https://landmarkindex.mainindex.fun'
).replace(/\/$/, '');

export const BRIDGE_SITE_URL = (
  import.meta.env.VITE_BRIDGE_SITE_URL ?? 'https://bridgeindex.mainindex.fun'
).replace(/\/$/, '');

export const MOUNTAIN_SITE_URL = (
  import.meta.env.VITE_MOUNTAIN_SITE_URL ?? 'https://mountainindex.mainindex.fun'
).replace(/\/$/, '');

export function getCrosslinkUrl(site: CrosslinkSite, slug: string): { href: string; external: boolean } {
  if (site === 'machine') return { href: `/machines/${slug}/`, external: false };
  if (site === 'landmark') return { href: `${LANDMARK_SITE_URL}/landmarks/${slug}/`, external: true };
  if (site === 'bridge') return { href: `${BRIDGE_SITE_URL}/bridges/${slug}/`, external: true };
  return { href: `${MOUNTAIN_SITE_URL}/ranges/${slug}/`, external: true };
}

export function getCrosslinkSiteLabel(site: CrosslinkSite): string {
  if (site === 'machine') return 'Megamachine Peer';
  if (site === 'landmark') return 'Landmark Index';
  if (site === 'bridge') return 'Bridge Index';
  return 'Mountain Index';
}

export const SCALE_BENCHMARKS = [
  { id: 'sedan', name: 'Mid-Size Sedan', lengthM: 4.7, heightM: 1.45, color: '#94a3b8' },
  { id: 'bus', name: 'City Transit Bus', lengthM: 12.0, heightM: 3.2, color: '#cbd5e1' },
  { id: 'whale', name: 'Blue Whale', lengthM: 30.0, heightM: 4.5, color: '#38bdf8' },
  { id: 'football-field', name: 'Football Field', lengthM: 105.0, heightM: 0.4, color: '#4ade80' },
] as const;

export const MASS_EQUIVALENTS = [
  { id: 'sedan', label: 'Mid-Size Sedans', unitTons: 1.5, note: '1.5 metric tonnes each' },
  { id: 'elephant', label: 'African Elephants', unitTons: 6.0, note: '6.0 metric tonnes each' },
  { id: 'b747', label: 'Empty Boeing 747s', unitTons: 183.0, note: '183 metric tonnes empty weight' },
] as const;

export function formatMeters(meters: number): string {
  if (meters >= 1000) {
    const km = meters / 1000;
    const mi = km * 0.621371;
    return `${km.toLocaleString('en-US', { maximumFractionDigits: 2 })} km (${mi.toLocaleString('en-US', { maximumFractionDigits: 2 })} mi)`;
  }
  const ft = Math.round(meters * 3.28084);
  return `${meters.toLocaleString('en-US', { maximumFractionDigits: 2 })} m (${ft.toLocaleString('en-US')} ft)`;
}

export function formatMetersShort(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toLocaleString('en-US', { maximumFractionDigits: 2 })} km`;
  }
  return `${meters.toLocaleString('en-US', { maximumFractionDigits: 1 })} m`;
}

export function formatTons(tons: number): string {
  const shortTons = Math.round(tons * 1.10231);
  return `${tons.toLocaleString('en-US', { maximumFractionDigits: 1 })} t (${shortTons.toLocaleString('en-US')} short tons)`;
}

export function formatTonsShort(tons: number): string {
  return `${tons.toLocaleString('en-US', { maximumFractionDigits: 1 })} t`;
}

export function formatPower(mw: number | null): string {
  if (mw === null) return 'N/A';
  const hp = Math.round(mw * 1341.02);
  return `${mw.toLocaleString('en-US', { maximumFractionDigits: 2 })} MW (${hp.toLocaleString('en-US')} hp)`;
}

export function formatPowerShort(mw: number | null): string {
  if (mw === null) return '—';
  return `${mw.toLocaleString('en-US', { maximumFractionDigits: 1 })} MW`;
}

export function formatCoords(lat: number, lon: number): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(3)}° ${ns}, ${Math.abs(lon).toFixed(3)}° ${ew}`;
}

export function formatEquivalentCount(tons: number, unitTons: number): string {
  const ratio = tons / unitTons;
  if (ratio >= 1000) return `${Math.round(ratio).toLocaleString('en-US')}×`;
  if (ratio >= 10) return `${ratio.toLocaleString('en-US', { maximumFractionDigits: 1 })}×`;
  if (ratio >= 1) return `${ratio.toLocaleString('en-US', { maximumFractionDigits: 2 })}×`;
  return `${ratio.toLocaleString('en-US', { maximumFractionDigits: 3 })}×`;
}

export function getMachineStandings(machine: Machine) {
  const byDomain = dataset.machines
    .filter((m) => m.domain_id === machine.domain_id)
    .sort((a, b) => b.mass_tons - a.mass_tons || a.rank - b.rank);
  const byCountry = dataset.machines
    .filter((m) => m.country_id === machine.country_id)
    .sort((a, b) => a.rank - b.rank);
  const totalWithPower = dataset.machines.filter((m) => m.power_mw !== null).length;
  const totalWithLift = dataset.machines.filter(
    (m) => m.payload_or_lift_tons !== null && m.payload_or_lift_tons > 0
  ).length;

  return {
    massRank: machine.mass_rank,
    lengthRank: machine.length_rank,
    heightRank: machine.height_rank,
    powerRank: machine.power_rank,
    liftRank: machine.lift_rank,
    totalWithPower,
    totalWithLift,
    domainMassRank: byDomain.findIndex((m) => m.id === machine.id) + 1,
    domainTotal: byDomain.length,
    countryCount: byCountry.length,
  };
}

export function getGlobalSummaryStats() {
  const maxMass = Math.max(...dataset.machines.map((m) => m.mass_tons));
  const maxPower = Math.max(...dataset.machines.map((m) => m.power_mw ?? 0));
  const maxLift = Math.max(...dataset.machines.map((m) => m.payload_or_lift_tons ?? 0));
  return {
    total: dataset.machines.length,
    active: dataset.machines.filter((m) => m.status_id === 'active').length,
    countries: dataset.countries.length,
    domains: dataset.domains.length,
    maxMass,
    maxPower,
    maxLift,
  };
}

export const HAUL_TRUCK_IDS = new Set([
  'belaz-75710',
  'liebherr-t-284',
  'caterpillar-797f',
  'komatsu-980e',
  'terex-mt-6300ac',
  'belaz-75601',
  'liebherr-t-282b',
  'komatsu-960e',
  'caterpillar-795f-ac',
  'terex-titan',
]);

export const CONTAINER_CRUISE_IDS = new Set([
  'msc-irina',
  'ever-ace',
  'hmm-algeciras',
  'emma-maersk',
  'icon-of-the-seas',
  'wonder-of-the-seas',
  'harmony-of-the-seas',
  'symphony-of-the-seas',
  'oasis-of-the-seas',
  'queen-mary-2',
]);

export const HEAVY_LIFT_IDS = new Set([
  'boka-vanguard',
  'mv-blue-marlin',
  'pioneering-spirit',
  'honghai-gantry-crane',
  'sleipnir',
  'taisun-crane',
  'thialf',
  'saipem-7000',
  'hyundai-10000',
  'sarens-sgc-250',
  'mammoet-ptc-200-ds',
  'liebherr-lr-13000',
  'kockums-crane',
  'liebherr-lr-11350',
]);

export const LIST_DEFS: ListDef[] = [
  {
    id: 'heaviest-land-machines',
    title: 'Heaviest Self-Propelled Land Machines',
    shortTitle: 'Heaviest Land',
    eyebrow: 'Top 10 By Terrestrial Mass',
    description:
      'Crawler-mounted bucket-wheel excavators, walking draglines, electric stripping shovels, overburden conveyor bridges, and NASA’s rocket crawler ranked by operating weight.',
    metricLabel: 'Mass',
    getMetric: (m) => formatTonsShort(m.mass_tons),
    filterSort: (machines) =>
      machines
        .filter((m) => m.domain_id === 'land-mining')
        .sort((a, b) => b.mass_tons - a.mass_tons || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'longest-vehicles-vessels',
    title: 'Longest Vehicles & Vessels',
    shortTitle: 'Longest Vehicles',
    eyebrow: 'Top 10 Mobile Lengths',
    description:
      'The longest moving trains, floating hulls, conveyor bridges, and container giants on Earth—excluding fixed ground installations such as particle accelerators and telescope arrays.',
    metricLabel: 'Length',
    getMetric: (m) => formatMetersShort(m.length_m),
    filterSort: (machines) =>
      machines
        .filter((m) => m.domain_id !== 'energy-industrial' && m.domain_id !== 'tunneling-civil')
        .sort((a, b) => b.length_m - a.length_m || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'highest-power-output',
    title: 'Highest Power Output Engines & Turbines',
    shortTitle: 'Highest Power',
    eyebrow: 'Top 10 Megawatt Rating',
    description:
      'Hydroelectric Francis turbines, combined-cycle gas turbines, fusion tokamaks, nuclear supercarriers, floating LNG plants, and multi-turbofan record aircraft ranked by megawatts.',
    metricLabel: 'Power',
    getMetric: (m) => formatPowerShort(m.power_mw),
    filterSort: (machines) =>
      machines
        .filter((m) => m.power_mw !== null)
        .sort((a, b) => (b.power_mw ?? 0) - (a.power_mw ?? 0) || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'greatest-heavy-lift',
    title: 'Greatest Heavy-Lift Cranes & Ships',
    shortTitle: 'Heavy-Lift Titans',
    eyebrow: 'Top 10 Lifting Capacity',
    description:
      'Twin-hull offshore decommissioning vessels, semi-submersible deck carriers, dual-crane rigs, and shipyard mega-gantries ranked by certified single-lift or deck-lift tonnage.',
    metricLabel: 'Lift / Deck',
    getMetric: (m) => (m.payload_or_lift_tons !== null ? formatTonsShort(m.payload_or_lift_tons) : '—'),
    filterSort: (machines) =>
      machines
        .filter((m) => HEAVY_LIFT_IDS.has(m.id) && m.payload_or_lift_tons !== null)
        .sort((a, b) => (b.payload_or_lift_tons ?? 0) - (a.payload_or_lift_tons ?? 0) || a.rank - b.rank)
        .slice(0, 10),
  },
  {
    id: 'largest-aircraft',
    title: 'Largest Aircraft Ever Built',
    shortTitle: 'Largest Aircraft',
    eyebrow: 'Top 10 Aviation Giants',
    description:
      'Heavy-lift strategic freighters, twin-fuselage launch carriers, superjumbo passenger liners, and outsized fuselage haulers ranked by operating empty mass and wingspan scale.',
    metricLabel: 'Empty Mass',
    getMetric: (m) => formatTonsShort(m.mass_tons),
    filterSort: (machines) =>
      machines
        .filter((m) => m.domain_id === 'air-heavy-lift')
        .sort((a, b) => b.mass_tons - a.mass_tons || b.width_m - a.width_m)
        .slice(0, 10),
  },
  {
    id: 'giant-tunnel-borers',
    title: 'Giant Tunnel Boring Machines',
    shortTitle: 'Giant TBMs',
    eyebrow: 'Top 10 Bore Diameter',
    description:
      'Sub-sea slurry shields, alpine hard-rock grippers, and double-deck highway earth-pressure TBMs ranked by cutterhead bore diameter in meters.',
    metricLabel: 'Diameter',
    getMetric: (m) => `${m.width_m.toFixed(2)} m`,
    filterSort: (machines) =>
      machines
        .filter((m) => m.domain_id === 'tunneling-civil' && m.id !== 'sl900-bridge-girder-launcher')
        .sort((a, b) => b.width_m - a.width_m || b.mass_tons - a.mass_tons)
        .slice(0, 10),
  },
  {
    id: 'super-heavy-haul-trucks',
    title: 'Super-Heavy Haul Trucks',
    shortTitle: 'Haul Trucks',
    eyebrow: 'Top 10 Mining Dump Trucks',
    description:
      'Ultra-class open-pit mining trucks ranked by rated payload tonnage—from the 450-tonne twin-engine BelAZ 75710 to mechanical and electric-drive 400-short-ton icons.',
    metricLabel: 'Payload',
    getMetric: (m) => (m.payload_or_lift_tons !== null ? formatTonsShort(m.payload_or_lift_tons) : '—'),
    filterSort: (machines) =>
      machines
        .filter((m) => HAUL_TRUCK_IDS.has(m.id))
        .sort((a, b) => (b.payload_or_lift_tons ?? 0) - (a.payload_or_lift_tons ?? 0) || b.mass_tons - a.mass_tons)
        .slice(0, 10),
  },
  {
    id: 'largest-container-cruise',
    title: 'Largest Container & Cruise Ships',
    shortTitle: 'Container & Cruise',
    eyebrow: 'Top 10 Commercial Giants',
    description:
      'Ultra-large 24,000-TEU boxships, Oasis- and Icon-class floating resorts, and the Queen Mary 2 ranked by gross or deadweight tonnage.',
    metricLabel: 'Tonnage',
    getMetric: (m) => formatTonsShort(m.mass_tons),
    filterSort: (machines) =>
      machines
        .filter((m) => CONTAINER_CRUISE_IDS.has(m.id))
        .sort((a, b) => b.mass_tons - a.mass_tons || b.length_m - a.length_m)
        .slice(0, 10),
  },
];

export const listsMap = new Map<string, ListDef>(LIST_DEFS.map((l) => [l.id, l]));
