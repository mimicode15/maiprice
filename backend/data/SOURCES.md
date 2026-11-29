# Data sources

Every row in /data must trace back to an entry here.

## stores.csv — store locations

- **Source:** OpenStreetMap, via the public Overpass API (no key needed).
  © OpenStreetMap contributors, licensed under the
  [Open Database License (ODbL)](https://www.openstreetmap.org/copyright).
  The site footer carries the required credit.
- **Pulled:** 2026-11-29 (OSM data as of 2026-11-28), with
  `backend/scripts/fetch_osm_stores.py`. Street addresses come from OSM's
  Nominatim reverse lookup.
- **Per row:** `osm_id` links back to the exact OSM feature
  (`https://www.openstreetmap.org/<osm_id>`); `osm_last_edit` shows how fresh it is.
- **Cross-check (2026-11-29):** Gemini (with Google Search) was asked for
  3–5 branches per chain. 12 of its pins landed within 85 m of an OSM pin
  (noted per row as "Gemini/Google agrees"). Two stores missing from OSM were
  added with `source` = `gemini` (Tops Central Festival, Lotus's Kham Thiang).
  Rows it gave without coordinates, or with copied/rounded ones, were not used.
- **Verification:** a row only counts as verified once someone has checked its
  pin by eye on Google Maps with `backend/scripts/verify_stores.py`, which
  fills in `verified_on`. Google Maps is used for checking only; no Google
  data is copied in bulk.

### Updating the store list

```bash
python backend/scripts/fetch_osm_stores.py      # 1. fresh candidates -> data/raw/osm_candidates.csv
#   2. copy the rows you want into data/stores.csv
python backend/scripts/verify_stores.py         # 3. check each pin on Google Maps
python backend/scripts/validate_stores.py       # 4. catch mistakes
python backend/scripts/build_frontend_stores.py # 5. update the website's store file
backend/.venv/bin/python -m pytest backend/tests -q
```
