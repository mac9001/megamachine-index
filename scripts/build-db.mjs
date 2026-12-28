// Builds db/machines.sqlite (foreign keys + CHECK constraints enforced) and src/data/machines.json from db/seed/*.csv.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let q = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"' && s[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        q = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      q = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    if (row.some((v) => v !== '')) rows.push(row);
  }
  const head = rows.shift() ?? [];
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

const seed = (name) => parseCsv(readFileSync(`${root}db/seed/${name}.csv`, 'utf8'));
const dbPath = `${root}db/machines.sqlite`;
if (existsSync(dbPath)) rmSync(dbPath);

const db = new DatabaseSync(dbPath);
db.exec(`
PRAGMA foreign_keys = ON;
CREATE TABLE domains (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE countries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  iso2 TEXT NOT NULL UNIQUE,
  continent TEXT NOT NULL
);
CREATE TABLE eras (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE statuses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL,
  description TEXT NOT NULL
);
CREATE TABLE machines (
  rank INTEGER PRIMARY KEY,
  id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  domain_id TEXT NOT NULL REFERENCES domains(id),
  country_id TEXT NOT NULL REFERENCES countries(id),
  era_id TEXT NOT NULL REFERENCES eras(id),
  status_id TEXT NOT NULL REFERENCES statuses(id),
  manufacturer TEXT NOT NULL,
  location_label TEXT NOT NULL,
  origin_lat REAL NOT NULL CHECK (origin_lat BETWEEN -90 AND 90),
  origin_lon REAL NOT NULL CHECK (origin_lon BETWEEN -180 AND 180),
  length_m REAL NOT NULL CHECK (length_m > 0),
  width_m REAL NOT NULL CHECK (width_m > 0),
  height_m REAL NOT NULL CHECK (height_m > 0),
  mass_tons REAL NOT NULL CHECK (mass_tons > 0),
  payload_or_lift_tons REAL CHECK (payload_or_lift_tons IS NULL OR payload_or_lift_tons >= 0),
  power_mw REAL CHECK (power_mw IS NULL OR power_mw >= 0),
  year_introduced INTEGER NOT NULL CHECK (year_introduced BETWEEN 1900 AND 2030),
  wikipedia_slug TEXT NOT NULL,
  summary TEXT NOT NULL,
  engineering_note TEXT NOT NULL,
  record_note TEXT NOT NULL
);
CREATE TABLE machine_crosslinks (
  machine_id TEXT NOT NULL REFERENCES machines(id),
  target_site TEXT NOT NULL CHECK (target_site IN ('machine', 'landmark', 'bridge', 'mountain')),
  target_slug TEXT NOT NULL,
  target_name TEXT NOT NULL,
  relation_note TEXT NOT NULL,
  PRIMARY KEY (machine_id, target_site, target_slug)
);
`);

const tables = ['domains', 'countries', 'eras', 'statuses', 'machines', 'machine_crosslinks'];
db.exec('BEGIN');
for (const table of tables) {
  const rows = seed(table);
  if (!rows.length) continue;
  const cols = Object.keys(rows[0]);
  const stmt = db.prepare(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`);
  rows.forEach((row, i) => {
    try {
      stmt.run(...cols.map((c) => (row[c] === '' ? null : row[c])));
    } catch (err) {
      throw new Error(`db/seed/${table}.csv row ${i + 2}: ${err.message}\n${JSON.stringify(row)}`);
    }
  });
}
db.exec('COMMIT');

const all = (sql) => db.prepare(sql).all();
const domains = all('SELECT * FROM domains ORDER BY sort_order');
const countries = all('SELECT * FROM countries ORDER BY name');
const eras = all('SELECT * FROM eras ORDER BY sort_order');
const statuses = all('SELECT * FROM statuses ORDER BY sort_order');
const countryById = new Map(countries.map((c) => [c.id, c]));
const domainById = new Map(domains.map((d) => [d.id, d]));
const machineRows = all('SELECT * FROM machines ORDER BY rank');
const crossRows = all('SELECT * FROM machine_crosslinks ORDER BY machine_id, target_site, target_name');

if (machineRows.length !== 100) {
  throw new Error(`Expected exactly 100 machines, found ${machineRows.length}`);
}

const byMass = [...machineRows].sort((a, b) => b.mass_tons - a.mass_tons || a.rank - b.rank);
const massRank = new Map(byMass.map((m, i) => [m.id, i + 1]));

const byLength = [...machineRows].sort((a, b) => b.length_m - a.length_m || a.rank - b.rank);
const lengthRank = new Map(byLength.map((m, i) => [m.id, i + 1]));

const byHeight = [...machineRows].sort((a, b) => b.height_m - a.height_m || a.rank - b.rank);
const heightRank = new Map(byHeight.map((m, i) => [m.id, i + 1]));

const byPower = [...machineRows].sort((a, b) => (b.power_mw ?? -1) - (a.power_mw ?? -1) || a.rank - b.rank);
const powerRank = new Map(byPower.map((m, i) => [m.id, i + 1]));

const byLift = [...machineRows]
  .filter((m) => m.payload_or_lift_tons !== null && m.payload_or_lift_tons > 0)
  .sort((a, b) => b.payload_or_lift_tons - a.payload_or_lift_tons || a.rank - b.rank);
const liftRank = new Map(byLift.map((m, i) => [m.id, i + 1]));

const machines = machineRows.map((m) => {
  const country = countryById.get(m.country_id);
  const domain = domainById.get(m.domain_id);
  const crosslinks = crossRows
    .filter((x) => x.machine_id === m.id)
    .map((x) => ({
      target_site: x.target_site,
      target_slug: x.target_slug,
      target_name: x.target_name,
      relation_note: x.relation_note,
    }));
  return {
    ...m,
    country_name: country?.name ?? m.country_id,
    country_iso2: country?.iso2 ?? m.country_id.toUpperCase(),
    continent: country?.continent ?? 'Europe',
    domain_name: domain?.name ?? m.domain_id,
    mass_rank: massRank.get(m.id),
    length_rank: lengthRank.get(m.id),
    height_rank: heightRank.get(m.id),
    power_rank: m.power_mw !== null ? powerRank.get(m.id) : null,
    lift_rank: m.payload_or_lift_tons !== null && m.payload_or_lift_tons > 0 ? liftRank.get(m.id) : null,
    crosslinks,
  };
});

// Verify every country has at least 1 machine
const usedCountries = new Set(machines.map((m) => m.country_id));
const unusedCountries = countries.filter((c) => !usedCountries.has(c.id)).map((c) => c.id);
if (unusedCountries.length > 0) {
  throw new Error(`Unused countries in countries.csv: ${unusedCountries.join(', ')}`);
}

// Verify internal machine crosslink targets exist
const machineIds = new Set(machines.map((m) => m.id));
for (const x of crossRows) {
  if (x.target_site === 'machine' && !machineIds.has(x.target_slug)) {
    throw new Error(`Broken internal machine crosslink: ${x.machine_id} -> ${x.target_slug}`);
  }
}

const dataset = {
  generatedAt: new Date().toISOString(),
  counts: {
    machines: machines.length,
    domains: domains.length,
    countries: countries.length,
    eras: eras.length,
    statuses: statuses.length,
    active: machines.filter((m) => m.status_id === 'active').length,
    crosslinks: crossRows.length,
  },
  domains,
  countries,
  eras,
  statuses,
  machines,
};

mkdirSync(`${root}src/data`, { recursive: true });
writeFileSync(`${root}src/data/machines.json`, JSON.stringify(dataset, null, 2), 'utf8');
db.close();
console.log(
  `Built db/machines.sqlite and src/data/machines.json: ${machines.length} machines across ${domains.length} domains, ${countries.length} countries, ${eras.length} eras, ${statuses.length} statuses, ${crossRows.length} crosslinks.`
);
