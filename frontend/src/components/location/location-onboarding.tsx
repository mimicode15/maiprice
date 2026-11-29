"use client";

import { useEffect, useRef, useState } from "react";
import { kmBetween } from "@/lib/geo";
import { placeName, searchPlaces, type Place } from "@/lib/mapbox";
import { useLocation } from "@/store/location-store";

const CITY = { lat: 18.7883, lng: 98.9853 };
const MAX_KM_FROM_CITY = 60;

/** "Where are you shopping from?" card shown over the map on first visit. */
export function LocationOnboarding() {
  const setLocation = useLocation((s) => s.setLocation);
  const dismiss = useLocation((s) => s.dismiss);
  const hasLocation = useLocation((s) => s.location !== null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => inputRef.current?.focus(), []);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      searchPlaces(q, ctrl.signal)
        .then(setResults)
        .catch(() => {});
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query]);

  const shown = query.trim().length < 2 ? [] : results;

  const choose = (p: Place) => {
    if (kmBetween(CITY, p) > MAX_KM_FROM_CITY) {
      setError(
        "MaiPrice only covers Chiang Mai so far. Pick somewhere nearby.",
      );
      return;
    }
    setLocation({ lat: p.lat, lng: p.lng, label: p.label });
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Your browser can't share your location. Type a place instead.");
      return;
    }
    setBusy(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const at = { lat: coords.latitude, lng: coords.longitude };
        if (kmBetween(CITY, at) > MAX_KM_FROM_CITY) {
          setBusy(false);
          setError(
            "You look to be outside Chiang Mai. Type a Chiang Mai area instead, e.g. Hang Dong.",
          );
          return;
        }
        setLocation({ ...at, label: await placeName(at) });
        setBusy(false);
      },
      () => {
        setBusy(false);
        setError("Couldn't get your location. Type a place instead.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <div className="bg-ink/25 absolute inset-0 z-30 flex items-center justify-center p-4 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-labelledby="loc-title"
        className="border-ink/10 bg-cream w-full max-w-md rounded-3xl border p-6 shadow-2xl"
      >
        <p className="text-teal-ink text-xs font-bold tracking-[0.2em] uppercase">
          Welcome to MaiPrice
        </p>
        <h2 id="loc-title" className="font-display mt-2 text-2xl leading-tight">
          Where are you shopping from?
        </h2>
        <p className="text-ink-soft mt-1 text-sm">
          We&apos;ll zoom to the stores around you. Zoom out any time to see
          them all.
        </p>

        <div className="relative mt-4">
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && shown[0]) choose(shown[0]);
            }}
            placeholder="Area, street or place, e.g. Hang Dong"
            className="border-ink/15 focus:border-teal-ink w-full rounded-full border bg-white px-4 py-3 text-sm outline-none"
          />
          {shown.length > 0 && (
            <ul className="border-ink/10 absolute inset-x-0 top-full z-10 mt-2 overflow-hidden rounded-2xl border bg-white shadow-lg">
              {shown.map((p) => (
                <li key={`${p.lat},${p.lng}`}>
                  <button
                    type="button"
                    onClick={() => choose(p)}
                    className="hover:bg-cream-deep w-full px-4 py-2.5 text-left text-sm"
                  >
                    <span className="font-semibold">{p.label}</span>
                    {p.detail && (
                      <span className="text-ink-soft block text-xs">
                        {p.detail}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="button"
          onClick={useMyLocation}
          disabled={busy}
          className="bg-teal-ink mt-3 w-full rounded-full px-4 py-3 text-sm font-bold text-white disabled:opacity-60"
        >
          {busy ? "Finding you…" : "Use my current location"}
        </button>

        {error && (
          <p className="mt-3 text-xs font-semibold text-red-600">{error}</p>
        )}

        <button
          type="button"
          onClick={dismiss}
          className="text-ink-soft hover:text-ink mt-3 w-full text-xs font-semibold"
        >
          {hasLocation ? "Cancel" : "Skip for now"}
        </button>
      </div>
    </div>
  );
}
