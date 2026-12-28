import { describe, expect, it } from 'vitest';
import { getBannerMedia, getMachineMedia, isMediaEnabled } from '../lib/media';
import {
  countriesMap,
  dataset,
  domainsMap,
  erasMap,
  formatCoords,
  formatEquivalentCount,
  formatMeters,
  formatPower,
  formatTons,
  LIST_DEFS,
  machinesMap,
  statusesMap,
} from './db';

const REQUIRED_MACHINES = [
  'bagger-288',
  'bagger-293',
  'big-muskie',
  'crawler-transporter',
  'liebherr-t-284',
  'belaz-75710',
  'caterpillar-797f',
  'komatsu-980e',
  'ph-4100xpc',
  'bucyrus-rh400',
  'bertha-tbm',
  'gotthard-tbm-sissi',
  'pioneering-spirit',
  'sleipnir',
  'thialf',
  'taisun-crane',
  'liebherr-lr-13000',
  'sarens-sgc-250',
  'antonov-an-225-mriya',
  'airbus-a380',
  'boeing-747-8',
  'stratolaunch-roc',
  'antonov-an-124',
  'lockheed-c-5m-super-galaxy',
  'airbus-belugaxl',
  'hughes-h-4-hercules',
  'seawise-giant',
  'prelude-flng',
  'ever-ace',
  'msc-irina',
  'icon-of-the-seas',
  'wonder-of-the-seas',
  'oasis-of-the-seas',
  'berge-stahl',
  'valemax-vale-brasil',
  'emma-maersk',
  'ns-savannah',
  'arktika-22220',
  'large-hadron-collider',
  'three-gorges-dam-turbines',
  'iter-tokamak',
  'fast-radio-telescope',
  'very-large-array',
  'hoover-dam-turbines',
  'wartsila-rt-flex96c',
  'siemens-gamesa-sg-14-236-dd',
  'union-pacific-big-boy-4014',
  'shinkansen-n700s',
  'schwerer-gustav',
];

describe('Megamachines Index normalized dataset', () => {
  it('contains exactly 100 unique machines ranked 1..100', () => {
    expect(dataset.machines).toHaveLength(100);
    expect(dataset.counts.machines).toBe(100);
    const ids = new Set(dataset.machines.map((m) => m.id));
    expect(ids.size).toBe(100);
    const names = new Set(dataset.machines.map((m) => m.name));
    expect(names.size).toBe(100);
    const ranks = dataset.machines.map((m) => m.rank).sort((a, b) => a - b);
    expect(ranks).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
  });

  it('includes all required flagship megamachines with zero duplicates', () => {
    for (const id of REQUIRED_MACHINES) {
      expect(machinesMap.has(id), `Missing required machine: ${id}`).toBe(true);
    }
  });

  it('validates lookup tables with zero unused countries', () => {
    expect(dataset.domains).toHaveLength(7);
    expect(dataset.eras).toHaveLength(6);
    expect(dataset.statuses).toHaveLength(5);
    expect(dataset.countries.length).toBeGreaterThanOrEqual(18);

    const usedCountries = new Set(dataset.machines.map((m) => m.country_id));
    expect(usedCountries.size).toBe(dataset.countries.length);
  });

  it('enforces valid foreign keys, numeric bounds, coordinates, and rankings', () => {
    for (const m of dataset.machines) {
      expect(domainsMap.has(m.domain_id), `${m.id} invalid domain`).toBe(true);
      expect(countriesMap.has(m.country_id), `${m.id} invalid country`).toBe(true);
      expect(erasMap.has(m.era_id), `${m.id} invalid era`).toBe(true);
      expect(statusesMap.has(m.status_id), `${m.id} invalid status`).toBe(true);

      expect(m.length_m).toBeGreaterThan(0);
      expect(m.width_m).toBeGreaterThan(0);
      expect(m.height_m).toBeGreaterThan(0);
      expect(m.mass_tons).toBeGreaterThan(0);
      expect(m.origin_lat).toBeGreaterThanOrEqual(-90);
      expect(m.origin_lat).toBeLessThanOrEqual(90);
      expect(m.origin_lon).toBeGreaterThanOrEqual(-180);
      expect(m.origin_lon).toBeLessThanOrEqual(180);
      expect(m.mass_rank).toBeGreaterThanOrEqual(1);
      expect(m.mass_rank).toBeLessThanOrEqual(100);
      expect(m.length_rank).toBeGreaterThanOrEqual(1);
      expect(m.length_rank).toBeLessThanOrEqual(100);
      expect(m.height_rank).toBeGreaterThanOrEqual(1);
      expect(m.height_rank).toBeLessThanOrEqual(100);
      expect(m.wikipedia_slug.length).toBeGreaterThan(0);
    }
  });

  it('produces 8 curated Top 10 lists with 10 unique machines each', () => {
    expect(LIST_DEFS).toHaveLength(8);
    for (const def of LIST_DEFS) {
      const items = def.filterSort(dataset.machines);
      expect(items, `List ${def.id} length`).toHaveLength(10);
      const unique = new Set(items.map((x) => x.id));
      expect(unique.size, `List ${def.id} uniqueness`).toBe(10);
    }
  });

  it('validates crosslinks and media fallback behavior when VITE_MEDIA_URL is unset', () => {
    expect(dataset.counts.crosslinks).toBeGreaterThan(50);
    for (const m of dataset.machines) {
      for (const link of m.crosslinks) {
        expect(['machine', 'landmark', 'bridge', 'mountain']).toContain(link.target_site);
        if (link.target_site === 'machine') {
          expect(machinesMap.has(link.target_slug), `Broken peer crosslink: ${link.target_slug}`).toBe(true);
        }
      }
    }

    expect(isMediaEnabled()).toBe(false);
    expect(getMachineMedia('bagger-288')).toBeNull();
    expect(getBannerMedia('hero')).toBeNull();
  });

  it('formats measurements, power, coordinates, and mass equivalents accurately', () => {
    expect(formatMeters(220)).toContain('220 m');
    expect(formatMeters(26659)).toContain('26.66 km');
    expect(formatTons(14200)).toContain('14,200 t');
    expect(formatPower(700)).toContain('700 MW');
    expect(formatCoords(51.055, 6.512)).toBe('51.055° N, 6.512° E');
    expect(formatCoords(-13.78, 123.31)).toBe('13.780° S, 123.310° E');
    expect(formatEquivalentCount(1500, 1.5)).toBe('1,000×');
  });
});
