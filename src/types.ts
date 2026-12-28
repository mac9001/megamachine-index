export interface Domain {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Country {
  id: string;
  name: string;
  iso2: string;
  continent: string;
}

export interface Era {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export interface Status {
  id: string;
  name: string;
  sort_order: number;
  description: string;
}

export type CrosslinkSite = 'machine' | 'landmark' | 'bridge' | 'mountain';

export interface MachineCrosslink {
  target_site: CrosslinkSite;
  target_slug: string;
  target_name: string;
  relation_note: string;
}

export interface Machine {
  rank: number;
  id: string;
  name: string;
  domain_id: string;
  domain_name: string;
  country_id: string;
  country_name: string;
  country_iso2: string;
  continent: string;
  era_id: string;
  status_id: string;
  manufacturer: string;
  location_label: string;
  origin_lat: number;
  origin_lon: number;
  length_m: number;
  width_m: number;
  height_m: number;
  mass_tons: number;
  payload_or_lift_tons: number | null;
  power_mw: number | null;
  year_introduced: number;
  wikipedia_slug: string;
  summary: string;
  engineering_note: string;
  record_note: string;
  mass_rank: number;
  length_rank: number;
  height_rank: number;
  power_rank: number | null;
  lift_rank: number | null;
  crosslinks: MachineCrosslink[];
}

export interface MachinesDataset {
  generatedAt: string;
  counts: {
    machines: number;
    domains: number;
    countries: number;
    eras: number;
    statuses: number;
    active: number;
    crosslinks: number;
  };
  domains: Domain[];
  countries: Country[];
  eras: Era[];
  statuses: Status[];
  machines: Machine[];
}

export interface ListDef {
  id: string;
  title: string;
  shortTitle: string;
  eyebrow: string;
  description: string;
  metricLabel: string;
  getMetric: (m: Machine) => string;
  filterSort: (machines: Machine[]) => Machine[];
}
