"""Fetch data from INE JSON API."""

import json
import os
import time
import requests
from config import INE_BASE_URL, TABLES, REQUEST_DELAY_SECONDS

CACHE_DIR = os.path.join(os.path.dirname(__file__), "data", "cache")


def ensure_cache_dir():
    os.makedirs(CACHE_DIR, exist_ok=True)


def fetch_table(table_key: str, force: bool = False) -> list[dict]:
    """Fetch a table from INE API, using local cache if available."""
    table = TABLES[table_key]
    table_id = table["id"]
    nult = table.get("nult", 5)
    cache_path = os.path.join(CACHE_DIR, f"{table_key}_{table_id}.json")

    ensure_cache_dir()

    if not force and os.path.exists(cache_path):
        print(f"  Using cached data for {table_key} ({table_id})")
        with open(cache_path, "r", encoding="utf-8") as f:
            return json.load(f)

    url = f"{INE_BASE_URL}/DATOS_TABLA/{table_id}?nult={nult}"
    print(f"  Fetching {table_key} from {url}")

    response = requests.get(url, timeout=180)
    response.raise_for_status()
    data = response.json()

    with open(cache_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    print(f"  Cached {len(data)} series for {table_key}")
    time.sleep(REQUEST_DELAY_SECONDS)
    return data


def fetch_all(force: bool = False) -> dict[str, list[dict]]:
    """Fetch all configured tables."""
    results = {}
    for key in TABLES:
        print(f"\nFetching table: {key} ({TABLES[key]['description']})")
        try:
            results[key] = fetch_table(key, force=force)
        except Exception as e:
            print(f"  ERROR fetching {key}: {e}")
            results[key] = []
    return results


if __name__ == "__main__":
    import sys
    force = "--force" in sys.argv
    fetch_all(force=force)
    print("\nDone fetching all tables.")
