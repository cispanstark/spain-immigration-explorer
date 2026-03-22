"""Main ETL orchestrator. Run this to fetch INE data and load into SQLite."""

import sys
from fetch_ine import fetch_all
from transform import parse_flows_ccaa, parse_flows_historical, parse_population_nationality, parse_population_ccaa
from load_sqlite import init_db, load_ccaa_population, load_population_by_nationality, load_flows


def main():
    force = "--force" in sys.argv
    print("=" * 60)
    print("Spain Immigration ETL Pipeline")
    print("=" * 60)

    # Step 1: Fetch
    print("\n[1/3] Fetching data from INE API...")
    raw_data = fetch_all(force=force)

    # Step 2: Transform
    print("\n[2/3] Transforming data...")

    # Population by CCAA (española/extranjera totals)
    ccaa_pop_rows = parse_population_ccaa(raw_data.get("population_ccaa", []))

    # Population by specific nationality (national level)
    nat_pop_rows = parse_population_nationality(raw_data.get("population_nationality", []))

    # Immigration flows - combine historical and current CCAA data
    flow_rows = []
    for key in ["flows_ccaa_current", "flows_ccaa_historical"]:
        if raw_data.get(key):
            flow_rows.extend(parse_flows_ccaa(raw_data[key]))
    # Historical national-level flows have different format
    if raw_data.get("flows_historical"):
        flow_rows.extend(parse_flows_historical(raw_data["flows_historical"]))

    # Step 3: Load
    print("\n[3/3] Loading into SQLite...")
    conn = init_db()
    try:
        if ccaa_pop_rows:
            load_ccaa_population(conn, ccaa_pop_rows)
        else:
            print("  WARNING: No CCAA population rows parsed")

        if nat_pop_rows:
            load_population_by_nationality(conn, nat_pop_rows)
        else:
            print("  WARNING: No nationality population rows parsed")

        if flow_rows:
            load_flows(conn, flow_rows)
        else:
            print("  WARNING: No flow rows parsed")

        # Print summary
        ccaa_count = conn.execute("SELECT COUNT(*) FROM ccaa_foreign_population").fetchone()[0]
        nat_count = conn.execute("SELECT COUNT(*) FROM population_by_nationality").fetchone()[0]
        flow_count = conn.execute("SELECT COUNT(*) FROM immigration_flows").fetchone()[0]
        nationalities = conn.execute("SELECT COUNT(*) FROM nationalities").fetchone()[0]

        years_ccaa = conn.execute("SELECT DISTINCT year FROM ccaa_foreign_population ORDER BY year").fetchall()
        years_flows = conn.execute("SELECT DISTINCT year FROM immigration_flows ORDER BY year").fetchall()

        print(f"\n{'=' * 60}")
        print(f"Summary:")
        print(f"  CCAA population rows:     {ccaa_count}")
        print(f"  Nationality pop rows:     {nat_count}")
        print(f"  Immigration flow rows:    {flow_count}")
        print(f"  Unique nationalities:     {nationalities}")
        print(f"  CCAA pop years:           {', '.join(str(y[0]) for y in years_ccaa) if years_ccaa else 'none'}")
        print(f"  Flow years:               {', '.join(str(y[0]) for y in years_flows) if years_flows else 'none'}")

        # Show top nationalities by flow
        print(f"\n  Top 10 nationalities by recent flows:")
        top = conn.execute("""
            SELECT n.name, n.continent, SUM(f.flow_count) as total
            FROM immigration_flows f
            JOIN nationalities n ON f.nationality_id = n.id
            WHERE f.ccaa_code = '00'
            GROUP BY n.name ORDER BY total DESC LIMIT 10
        """).fetchall()
        for name, continent, total in top:
            print(f"    {name} ({continent}): {total:,.0f}")

        # Show CCAA totals
        print(f"\n  Top CCAA by foreign population (latest year):")
        latest_year = conn.execute("SELECT MAX(year) FROM ccaa_foreign_population").fetchone()[0]
        if latest_year:
            ccaa_top = conn.execute("""
                SELECT c.name, fp.population
                FROM ccaa_foreign_population fp
                JOIN ccaa c ON fp.ccaa_code = c.code
                WHERE fp.year = ? AND fp.sex = 'total'
                ORDER BY fp.population DESC LIMIT 10
            """, (latest_year,)).fetchall()
            for name, pop in ccaa_top:
                print(f"    {name}: {pop:,.0f}")

        print(f"{'=' * 60}")
    finally:
        conn.close()


if __name__ == "__main__":
    main()
