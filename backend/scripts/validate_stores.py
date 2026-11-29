"""Check backend/data/stores.csv for mistakes before it reaches the site.

Usage (from the repo root):
    python backend/scripts/validate_stores.py

Exits with code 1 and lists every problem if anything is wrong. Also run by
backend/tests/test_stores.py, so `pytest` catches the same issues.
"""

from __future__ import annotations

import csv
import math
import re
import sys
from datetime import date

from store_chains import CHAIN_NAMES, STORES_CSV, google_maps_url, in_central_bbox

REQUIRED_COLUMNS = [
    "store_id",
    "chain",
    "branch_name",
    "lat",
    "lng",
    "address",
    "google_maps_url",
    "google_query",
    "directions_checked_on",
    "source",
    "osm_id",
    "osm_last_edit",
    "notes",
    "verified_on",
]
DUPLICATE_METRES = 30
STORE_ID_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)+$")
OSM_ID_RE = re.compile(r"^(node|way|relation)/\d+$")


def load_rows() -> list[dict[str, str]]:
    with STORES_CSV.open(newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def metres_between(a: dict, b: dict) -> float:
    lat1, lng1, lat2, lng2 = (float(a["lat"]), float(a["lng"]), float(b["lat"]), float(b["lng"]))
    dy = (lat1 - lat2) * 111_000
    dx = (lng1 - lng2) * 111_000 * math.cos(math.radians(lat1))
    return math.hypot(dx, dy)


def validate(rows: list[dict[str, str]], columns: list[str] | None = None) -> list[str]:
    """Return a list of human-readable problems; empty means the file is good."""
    problems: list[str] = []
    if columns is not None:
        missing = [c for c in REQUIRED_COLUMNS if c not in columns]
        if missing:
            return [f"missing columns: {', '.join(missing)}"]

    seen_ids: set[str] = set()
    for n, row in enumerate(rows, start=2):  # row 1 is the header
        where = f"row {n} ({row.get('store_id') or '?'})"
        sid = row["store_id"]
        if not STORE_ID_RE.match(sid):
            problems.append(f"{where}: store_id should look like 'tops-central-airport'")
        if sid in seen_ids:
            problems.append(f"{where}: duplicate store_id")
        seen_ids.add(sid)

        if row["chain"] not in CHAIN_NAMES:
            problems.append(f"{where}: unknown chain '{row['chain']}'")
        elif not sid.startswith(row["chain"] + "-"):
            problems.append(f"{where}: store_id should start with '{row['chain']}-'")
        if not row["branch_name"].strip():
            problems.append(f"{where}: branch_name is empty")

        try:
            lat, lng = float(row["lat"]), float(row["lng"])
        except ValueError:
            problems.append(f"{where}: lat/lng are not numbers")
            continue
        if not in_central_bbox(lat, lng):
            problems.append(f"{where}: {lat},{lng} is outside central Chiang Mai (lat/lng swapped?)")
        if row["google_maps_url"] != google_maps_url(lat, lng):
            problems.append(f"{where}: google_maps_url doesn't match lat/lng (moved the pin? rerun verify_stores.py)")

        if "chiang mai" not in row["google_query"].lower():
            problems.append(f"{where}: google_query should name the store and end with 'Chiang Mai'")

        if row["source"] == "osm" and not OSM_ID_RE.match(row["osm_id"]):
            problems.append(f"{where}: source is osm but osm_id is not like 'node/123'")
        for col in ("verified_on", "directions_checked_on"):
            if row[col]:
                try:
                    if date.fromisoformat(row[col]) > date.today():
                        problems.append(f"{where}: {col} is in the future")
                except ValueError:
                    problems.append(f"{where}: {col} must be YYYY-MM-DD")

    for i, a in enumerate(rows):
        for b in rows[i + 1 :]:
            try:
                d = metres_between(a, b)
            except ValueError:
                continue
            if d < DUPLICATE_METRES:
                problems.append(
                    f"{a['store_id']} and {b['store_id']} are only {d:.0f} m apart: likely the same store"
                )
    return problems


def main() -> int:
    with STORES_CSV.open(newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        rows = list(reader)
        columns = reader.fieldnames or []
    problems = validate(rows, columns)

    counts: dict[str, list[int]] = {c: [0, 0] for c in CHAIN_NAMES}
    for r in rows:
        if r["chain"] in counts:
            counts[r["chain"]][0] += 1
            counts[r["chain"]][1] += bool(r["verified_on"])
    links_checked = sum(bool(r["directions_checked_on"]) for r in rows)
    print(f"{len(rows)} stores in {STORES_CSV.name}")
    for chain, (total, verified) in counts.items():
        print(f"  {CHAIN_NAMES[chain]:17} {total} stores, {verified} verified on Google Maps")
    print(f"  Directions links checked: {links_checked}/{len(rows)}")

    if problems:
        print(f"\n{len(problems)} problem(s):")
        for p in problems:
            print(f"  ✗ {p}")
        return 1
    print("\n✓ No problems found.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
