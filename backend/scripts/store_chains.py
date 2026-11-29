"""Shared settings for the store-location scripts.

Kept in one place so the OSM fetcher, the validator and the frontend builder
all agree on which chains exist and what "central Chiang Mai" means.
"""

from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
STORES_CSV = ROOT / "backend" / "data" / "stores.csv"
OSM_CANDIDATES_CSV = ROOT / "backend" / "data" / "raw" / "osm_candidates.csv"
FRONTEND_STORES_TS = ROOT / "frontend" / "src" / "lib" / "stores.generated.ts"

# Chain ids must match ChainId in frontend/src/lib/demo-data.ts.
CHAIN_NAMES: dict[str, str] = {
    "tops": "Tops",
    "topsdaily": "Tops Daily",
    "bigc": "Big C",
    "bigcmini": "Big C Mini",
    "lotus": "Lotus's",
    "lotusgofresh": "Lotus's Go Fresh",
    "rimping": "Rimping",
}

# Order matters: the more specific format must be tested before its parent
# brand ("Tops Daily" before "Tops", "Mini Big C" before "Big C", ...).
# "Tesco Lotus Express" was renamed "Lotus's Go Fresh" in 2021.
CHAIN_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("topsdaily", re.compile(r"tops ?daily|ท็อปส์ ?เดลี่", re.I)),
    ("tops", re.compile(r"\btops\b|ท็อปส์", re.I)),
    ("bigcmini", re.compile(r"big ?c ?mini|mini ?big ?c|มินิ ?บิ๊กซี|บิ๊กซี ?มินิ", re.I)),
    ("bigc", re.compile(r"big ?c\b|บิ๊กซี", re.I)),
    ("lotusgofresh", re.compile(r"go ?fresh|โก ?เฟรช|lotus'?s? express|โลตัส ?เอ็กซ์เพรส", re.I)),
    ("lotus", re.compile(r"lotus|โลตัส", re.I)),
    ("rimping", re.compile(r"rimping|rim ping|ริมปิง", re.I)),
]

# "Central Chiang Mai": a box around the Old City that reaches the
# Superhighway / outer ring road malls on every side.
CENTRAL_BBOX = {"south": 18.73, "west": 98.94, "north": 18.84, "east": 99.05}

# Tha Phae Gate area, used to report distance from the city centre.
OLD_CITY_CENTRE = (18.7883, 98.9853)


def classify_chain(text: str) -> str | None:
    """Return the chain id whose pattern first matches the given names, or None."""
    for chain_id, pattern in CHAIN_PATTERNS:
        if pattern.search(text):
            return chain_id
    return None


def in_central_bbox(lat: float, lng: float) -> bool:
    b = CENTRAL_BBOX
    return b["south"] <= lat <= b["north"] and b["west"] <= lng <= b["east"]


def google_maps_url(lat: float, lng: float) -> str:
    """A link that drops a Google Maps pin exactly at these coordinates."""
    return f"https://www.google.com/maps/search/?api=1&query={lat:.6f}%2C{lng:.6f}"
