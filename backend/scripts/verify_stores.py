"""Walk through unverified stores and confirm each one on Google Maps by eye.

Usage (from the repo root):
    python backend/scripts/verify_stores.py          # only stores not yet verified
    python backend/scripts/verify_stores.py --all    # re-check every store

For each store it opens Google Maps with a pin at the stored coordinates.
Check the pin sits on the right shop (use Street View or the shop's own
Google listing), then answer:
    y      correct: records today's date in verified_on
    n      wrong or closed: you can paste corrected coordinates, or leave a note
    s      skip for now
    q      save and quit
Saves to backend/data/stores.csv after every answer, so quitting early is safe.
"""

from __future__ import annotations

import csv
import sys
import webbrowser
from datetime import date

from store_chains import CHAIN_NAMES, STORES_CSV, google_maps_url, in_central_bbox
from validate_stores import load_rows


def save(rows: list[dict[str, str]]) -> None:
    with STORES_CSV.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)


def parse_coords(text: str) -> tuple[float, float] | None:
    """Accept '18.79, 98.98' as copied from Google Maps (right-click a spot)."""
    try:
        lat_s, lng_s = text.replace(" ", "").split(",")
        lat, lng = float(lat_s), float(lng_s)
    except ValueError:
        return None
    return (lat, lng) if in_central_bbox(lat, lng) else None


def main() -> int:
    rows = load_rows()
    todo = [r for r in rows if "--all" in sys.argv or not r["verified_on"]]
    print(f"{len(todo)} store(s) to check.\n")
    for i, row in enumerate(todo, start=1):
        print(f"[{i}/{len(todo)}] {CHAIN_NAMES[row['chain']]} · {row['branch_name']}")
        print(f"  {row['address']}")
        if row["notes"]:
            print(f"  note: {row['notes']}")
        print(f"  {row['google_maps_url']}")
        webbrowser.open(row["google_maps_url"])
        answer = input("  Is the pin on this store? [y/n/s/q] ").strip().lower()
        if answer == "q":
            break
        if answer == "y":
            row["verified_on"] = date.today().isoformat()
        elif answer == "n":
            fixed = input("  Paste correct 'lat, lng' from Google Maps (blank if closed/unknown): ").strip()
            coords = parse_coords(fixed) if fixed else None
            if coords:
                row["lat"], row["lng"] = f"{coords[0]:.6f}", f"{coords[1]:.6f}"
                row["google_maps_url"] = google_maps_url(*coords)
                row["source"] = "osm+google-corrected" if row["source"] == "osm" else row["source"]
                row["verified_on"] = date.today().isoformat()
                print("  ✓ Moved and marked verified.")
            else:
                if fixed:
                    print("  Couldn't read those coordinates (or they're outside central Chiang Mai).")
                note = input("  Short note (e.g. 'closed', 'is a Go Fresh'): ").strip()
                row["notes"] = f"CHECK FAILED {date.today().isoformat()}: {note or 'pin wrong'}"
                row["verified_on"] = ""
        save(rows)
        print()

    print("Saved. Next: python backend/scripts/validate_stores.py && python backend/scripts/build_frontend_stores.py")
    return 0


if __name__ == "__main__":
    sys.exit(main())
