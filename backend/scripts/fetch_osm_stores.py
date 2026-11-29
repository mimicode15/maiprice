"""Pull candidate chain stores in central Chiang Mai from OpenStreetMap.

Usage (from the repo root):
    python backend/scripts/fetch_osm_stores.py

Writes backend/data/raw/osm_candidates.csv. These are CANDIDATES only: copy the
ones you want into backend/data/stores.csv, then check each on Google Maps with
verify_stores.py before they count as verified.

No API key is needed. The public Overpass servers are shared and sometimes
busy, so the script retries with backoff and falls back to mirror servers.
Data © OpenStreetMap contributors, ODbL 1.0.
"""

from __future__ import annotations

import csv
import json
import math
import sys
import time
import urllib.parse
import urllib.request

from store_chains import (
    CENTRAL_BBOX,
    OLD_CITY_CENTRE,
    OSM_CANDIDATES_CSV,
    classify_chain,
    google_maps_url,
)

SERVERS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
]
USER_AGENT = "maiprice-store-fetch/0.1"
NAME_TAGS = ["name", "name:en", "name:th", "brand", "brand:en", "brand:th", "operator"]


def build_query() -> str:
    b = CENTRAL_BBOX
    bbox = f'{b["south"]},{b["west"]},{b["north"]},{b["east"]}'
    shops = "supermarket|convenience|department_store|wholesale|mall|general"
    return f'[out:json][timeout:90];nwr["shop"~"{shops}"]({bbox});out center meta;'


def fetch(query: str) -> dict:
    data = urllib.parse.urlencode({"data": query}).encode()
    for attempt, wait in enumerate([0, 15, 30, 60]):
        if wait:
            time.sleep(wait)
        server = SERVERS[attempt % len(SERVERS)]
        req = urllib.request.Request(server, data=data, headers={"User-Agent": USER_AGENT})
        try:
            with urllib.request.urlopen(req, timeout=120) as resp:
                body = resp.read()
            return json.loads(body)
        except Exception as exc:  # busy server (502/504), timeout, or HTML error page
            print(f"  {server} failed ({exc}); retrying…", file=sys.stderr)
    raise SystemExit("All Overpass servers are busy. Try again in a few minutes.")


def km_between(a: tuple[float, float], b: tuple[float, float]) -> float:
    dy = (a[0] - b[0]) * 111.0
    dx = (a[1] - b[1]) * 111.0 * math.cos(math.radians(a[0]))
    return math.hypot(dx, dy)


def main() -> None:
    print("Querying OpenStreetMap (Overpass)…")
    result = fetch(build_query())
    rows = []
    for el in result["elements"]:
        tags = el.get("tags", {})
        chain = classify_chain(" ".join(tags.get(k, "") for k in NAME_TAGS))
        if not chain:
            continue
        lat = el.get("lat", el.get("center", {}).get("lat"))
        lng = el.get("lon", el.get("center", {}).get("lon"))
        if lat is None or lng is None:
            continue
        rows.append(
            {
                "osm_id": f'{el["type"]}/{el["id"]}',
                "chain": chain,
                "name": tags.get("name", ""),
                "name_en": tags.get("name:en", ""),
                "shop": tags.get("shop", ""),
                "lat": round(lat, 6),
                "lng": round(lng, 6),
                "street": tags.get("addr:street", ""),
                "osm_last_edit": el.get("timestamp", "")[:10],
                "check_date": tags.get("check_date", ""),
                "km_from_old_city": round(km_between((lat, lng), OLD_CITY_CENTRE), 2),
                "osm_url": f'https://www.openstreetmap.org/{el["type"]}/{el["id"]}',
                "google_maps_url": google_maps_url(lat, lng),
            }
        )

    rows.sort(key=lambda r: (r["chain"], r["km_from_old_city"]))
    OSM_CANDIDATES_CSV.parent.mkdir(parents=True, exist_ok=True)
    with OSM_CANDIDATES_CSV.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)

    counts: dict[str, int] = {}
    for r in rows:
        counts[r["chain"]] = counts.get(r["chain"], 0) + 1
    print(f"OSM data as of {result.get('osm3s', {}).get('timestamp_osm_base', '?')}")
    for chain, n in sorted(counts.items()):
        print(f"  {chain:13} {n}")
    print(f"Wrote {len(rows)} candidates to {OSM_CANDIDATES_CSV.relative_to(OSM_CANDIDATES_CSV.parents[3])}")


if __name__ == "__main__":
    main()
