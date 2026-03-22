"""Load transformed data into SQLite database."""

import os
import sqlite3
from config import DB_PATH, CCAA_MAP


def ensure_db_dir():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)


def create_schema(conn: sqlite3.Connection):
    """Create database tables."""
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS ccaa (
            code TEXT PRIMARY KEY,
            name TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS nationalities (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            continent TEXT NOT NULL DEFAULT 'Otros'
        );

        -- CCAA-level foreign population totals (from table 56951)
        CREATE TABLE IF NOT EXISTS ccaa_foreign_population (
            year INTEGER NOT NULL,
            ccaa_code TEXT NOT NULL,
            sex TEXT NOT NULL DEFAULT 'total',
            population INTEGER NOT NULL,
            PRIMARY KEY (year, ccaa_code, sex),
            FOREIGN KEY (ccaa_code) REFERENCES ccaa(code)
        );

        -- National-level population by specific nationality (from table 56936)
        CREATE TABLE IF NOT EXISTS population_by_nationality (
            year INTEGER NOT NULL,
            nationality_id INTEGER NOT NULL,
            sex TEXT NOT NULL DEFAULT 'total',
            population INTEGER NOT NULL,
            PRIMARY KEY (year, nationality_id, sex),
            FOREIGN KEY (nationality_id) REFERENCES nationalities(id)
        );

        -- Immigration flows by CCAA and nationality (from tables 69693, 24313, 24287)
        CREATE TABLE IF NOT EXISTS immigration_flows (
            year INTEGER NOT NULL,
            ccaa_code TEXT NOT NULL DEFAULT '00',
            nationality_id INTEGER NOT NULL,
            flow_count INTEGER NOT NULL,
            PRIMARY KEY (year, ccaa_code, nationality_id)
        );

        CREATE INDEX IF NOT EXISTS idx_ccaa_fp_year ON ccaa_foreign_population(year);
        CREATE INDEX IF NOT EXISTS idx_pbn_year ON population_by_nationality(year);
        CREATE INDEX IF NOT EXISTS idx_flows_year ON immigration_flows(year);
        CREATE INDEX IF NOT EXISTS idx_flows_ccaa ON immigration_flows(ccaa_code);
    """)
    conn.commit()


def seed_ccaa(conn: sqlite3.Connection):
    """Seed CCAA dimension table."""
    for code, name in CCAA_MAP.items():
        conn.execute(
            "INSERT OR REPLACE INTO ccaa (code, name) VALUES (?, ?)",
            (code, name),
        )
    conn.commit()
    print(f"  Seeded {len(CCAA_MAP)} CCAA regions")


def get_or_create_nationality(conn: sqlite3.Connection, name: str, continent: str) -> int:
    """Get nationality ID, creating if needed."""
    row = conn.execute(
        "SELECT id FROM nationalities WHERE name = ?", (name,)
    ).fetchone()
    if row:
        return row[0]
    cursor = conn.execute(
        "INSERT INTO nationalities (name, continent) VALUES (?, ?)",
        (name, continent),
    )
    conn.commit()
    return cursor.lastrowid


def load_ccaa_population(conn: sqlite3.Connection, rows: list[dict]):
    """Load CCAA-level foreign population totals."""
    loaded = 0
    for row in rows:
        conn.execute(
            """INSERT OR REPLACE INTO ccaa_foreign_population
               (year, ccaa_code, sex, population)
               VALUES (?, ?, ?, ?)""",
            (row["year"], row["ccaa_code"], row["sex"], row["population"]),
        )
        loaded += 1
    conn.commit()
    print(f"  Loaded {loaded} CCAA population rows")


def load_population_by_nationality(conn: sqlite3.Connection, rows: list[dict]):
    """Load national-level population by specific nationality."""
    loaded = 0
    for row in rows:
        nat_id = get_or_create_nationality(conn, row["nationality"], row["continent"])
        conn.execute(
            """INSERT OR REPLACE INTO population_by_nationality
               (year, nationality_id, sex, population)
               VALUES (?, ?, ?, ?)""",
            (row["year"], nat_id, row["sex"], row["population"]),
        )
        loaded += 1
    conn.commit()
    print(f"  Loaded {loaded} population-by-nationality rows")


def load_flows(conn: sqlite3.Connection, rows: list[dict]):
    """Load immigration flow data."""
    loaded = 0
    for row in rows:
        nat_id = get_or_create_nationality(conn, row["nationality"], row["continent"])
        conn.execute(
            """INSERT OR REPLACE INTO immigration_flows
               (year, ccaa_code, nationality_id, flow_count)
               VALUES (?, ?, ?, ?)""",
            (row["year"], row["ccaa_code"], nat_id, row["flow_count"]),
        )
        loaded += 1
    conn.commit()
    print(f"  Loaded {loaded} flow rows")


def init_db() -> sqlite3.Connection:
    """Initialize database and return connection."""
    ensure_db_dir()
    # Remove existing DB for clean load
    if os.path.exists(DB_PATH):
        os.remove(DB_PATH)
    conn = sqlite3.connect(DB_PATH)
    conn.execute("PRAGMA journal_mode=WAL")
    create_schema(conn)
    seed_ccaa(conn)
    return conn
