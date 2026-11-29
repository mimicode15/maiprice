"""Tests for the real store list (backend/data/stores.csv).

Run from the repo root:  backend/.venv/bin/python -m pytest backend/tests -q
"""

from __future__ import annotations

import csv
import subprocess
import sys
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parents[1] / "scripts"
sys.path.insert(0, str(SCRIPTS))

from store_chains import CHAIN_NAMES, STORES_CSV, classify_chain, google_maps_url  # noqa: E402
from validate_stores import REQUIRED_COLUMNS, load_rows, validate  # noqa: E402


def good_row(**overrides: str) -> dict[str, str]:
    row = {
        "store_id": "tops-test",
        "chain": "tops",
        "branch_name": "Test",
        "lat": "18.790000",
        "lng": "98.990000",
        "address": "Test Rd",
        "google_maps_url": google_maps_url(18.79, 98.99),
        "google_query": "Tops Test, Chiang Mai",
        "directions_checked_on": "",
        "source": "osm",
        "osm_id": "node/1",
        "osm_last_edit": "2025-01-01",
        "notes": "",
        "verified_on": "",
    }
    row.update(overrides)
    return row


# ---- the real data file ----


def test_stores_csv_has_no_problems():
    with STORES_CSV.open(newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        rows = list(reader)
        assert validate(rows, reader.fieldnames) == []


def test_every_chain_has_at_least_two_stores():
    counts = {c: 0 for c in CHAIN_NAMES}
    for r in load_rows():
        counts[r["chain"]] += 1
    assert all(n >= 2 for n in counts.values()), counts


def test_frontend_file_is_up_to_date():
    result = subprocess.run(
        [sys.executable, str(SCRIPTS / "build_frontend_stores.py"), "--check"],
        capture_output=True,
        text=True,
    )
    assert result.returncode == 0, result.stdout + result.stderr


# ---- the validator catches mistakes ----


def test_validator_accepts_a_good_row():
    assert validate([good_row()], REQUIRED_COLUMNS) == []


def test_validator_catches_swapped_lat_lng():
    row = good_row(lat="98.990000", lng="18.790000")
    assert any("outside central" in p for p in validate([row]))


def test_validator_catches_stale_google_link_after_moving_pin():
    row = good_row(lat="18.800000")  # url still points at 18.79
    assert any("google_maps_url" in p for p in validate([row]))


def test_validator_catches_duplicates_within_30m():
    a = good_row()
    b = good_row(store_id="tops-test-two", lat="18.790100", google_maps_url=google_maps_url(18.7901, 98.99))
    assert any("likely the same store" in p for p in validate([a, b]))


def test_validator_catches_unknown_chain_and_bad_date():
    problems = validate([good_row(chain="makro", store_id="makro-x", verified_on="next week")])
    assert any("unknown chain" in p for p in problems)
    assert any("YYYY-MM-DD" in p for p in problems)


# ---- chain name matching ----


def test_classify_specific_formats_before_parent_brand():
    assert classify_chain("Tops Daily") == "topsdaily"
    assert classify_chain("Tops Market") == "tops"
    assert classify_chain("Mini Big C") == "bigcmini"
    assert classify_chain("มินิบิ๊กซี") == "bigcmini"
    assert classify_chain("Big C Extra") == "bigc"
    assert classify_chain("TESCO Lotus Express") == "lotusgofresh"
    assert classify_chain("Lotus's go fresh") == "lotusgofresh"
    assert classify_chain("Lotus's") == "lotus"
    assert classify_chain("Rimping Supermarket") == "rimping"
    assert classify_chain("7-Eleven") is None


def test_validator_requires_a_google_listing_name():
    assert any("google_query" in p for p in validate([good_row(google_query="")]))
