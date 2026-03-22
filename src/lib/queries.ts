import { getDb } from "./db";

/**
 * Get immigration flows summed by CCAA for a given year.
 * Used for the choropleth map.
 */
export function getFlowsByCcaaForYear(year: number, continent?: string) {
  const db = getDb();
  let sql = `
    SELECT f.ccaa_code, c.name as ccaa_name, SUM(f.flow_count) as total
    FROM immigration_flows f
    JOIN ccaa c ON f.ccaa_code = c.code
    JOIN nationalities n ON f.nationality_id = n.id
    WHERE f.year = ? AND f.ccaa_code != '00'
  `;
  const params: (string | number)[] = [year];

  if (continent) {
    sql += " AND n.continent = ?";
    params.push(continent);
  }

  sql += " GROUP BY f.ccaa_code, c.name ORDER BY total DESC";
  return db.prepare(sql).all(...params) as { ccaa_code: string; ccaa_name: string; total: number }[];
}

/**
 * Get top nationalities by population stock (national level).
 */
export function getTopNationalities(year: number, continent?: string, limit = 15) {
  const db = getDb();
  let sql = `
    SELECT n.name as nationality, n.continent, pbn.population as total
    FROM population_by_nationality pbn
    JOIN nationalities n ON pbn.nationality_id = n.id
    WHERE pbn.year = ? AND pbn.sex = 'total'
  `;
  const params: (string | number)[] = [year];

  if (continent) {
    sql += " AND n.continent = ?";
    params.push(continent);
  }

  sql += " ORDER BY pbn.population DESC LIMIT ?";
  params.push(limit);
  return db.prepare(sql).all(...params) as { nationality: string; continent: string; total: number }[];
}

/**
 * Get continent breakdown by population stock.
 */
export function getContinentBreakdown(year: number) {
  const db = getDb();
  return db.prepare(`
    SELECT n.continent, SUM(pbn.population) as total
    FROM population_by_nationality pbn
    JOIN nationalities n ON pbn.nationality_id = n.id
    WHERE pbn.year = ? AND pbn.sex = 'total'
    GROUP BY n.continent
    ORDER BY total DESC
  `).all(year) as { continent: string; total: number }[];
}

/**
 * Get immigration flows by year (for time evolution chart).
 */
export function getFlowsByYear(continent?: string) {
  const db = getDb();
  let sql = `
    SELECT f.year, SUM(f.flow_count) as total_flows
    FROM immigration_flows f
    JOIN nationalities n ON f.nationality_id = n.id
    WHERE f.ccaa_code = '00'
  `;
  const params: (string | number)[] = [];

  if (continent) {
    sql += " AND n.continent = ?";
    params.push(continent);
  }

  sql += " GROUP BY f.year ORDER BY f.year";
  return db.prepare(sql).all(...params) as { year: number; total_flows: number }[];
}

/**
 * Get top nationalities by flows for a specific CCAA.
 */
export function getTopNationalitiesByCcaa(year: number, ccaa: string, limit = 15) {
  const db = getDb();
  return db.prepare(`
    SELECT n.name as nationality, n.continent, SUM(f.flow_count) as total
    FROM immigration_flows f
    JOIN nationalities n ON f.nationality_id = n.id
    WHERE f.year = ? AND f.ccaa_code = ?
    GROUP BY n.name, n.continent
    ORDER BY total DESC
    LIMIT ?
  `).all(year, ccaa, limit) as { nationality: string; continent: string; total: number }[];
}

/**
 * Get available years from the data.
 */
export function getAvailableYears(): number[] {
  const db = getDb();
  const rows = db.prepare(`
    SELECT DISTINCT year FROM immigration_flows ORDER BY year DESC
  `).all() as { year: number }[];
  return rows.map((r) => r.year);
}

export function getRegions(): { code: string; name: string }[] {
  const db = getDb();
  return db.prepare("SELECT code, name FROM ccaa ORDER BY name").all() as {
    code: string;
    name: string;
  }[];
}

export function getContinents(): string[] {
  const db = getDb();
  const rows = db.prepare(
    "SELECT DISTINCT continent FROM nationalities WHERE continent != 'Otros' ORDER BY continent"
  ).all() as { continent: string }[];
  return rows.map((r) => r.continent);
}
