import "server-only"; // keeps this file, and your key, away from the visitor's browser
import { cleanName, pickStation, shortName, type Place } from "@/services/pick-station"; // NEW
import type { Trip } from "@/services/sort-trips";

const base = "https://api.transport.nsw.gov.au/v1/tp";

// Sends one question to Transport for NSW. Gives back null if we couldn't check.
async function ask(question: "trip" | "stop_finder", settings: Record<string, string>) {
  const key = process.env.TFNSW_API_KEY;
  if (!key) return null;

  const search = new URLSearchParams({
    outputFormat: "rapidJSON",
    coordOutputFormat: "EPSG:4326",
    ...settings,
  });

  try {
    const response = await fetch(`${base}/${question}?${search}`, {
      headers: { Authorization: `apikey ${key}` },
      signal: AbortSignal.timeout(10_000),
    });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

// A station a visitor can start from
export type Station = { name: string; id: string };

// CHANGED: finds the station a visitor typed. "none" means we checked and found nothing.
export async function findStation(typed: string): Promise<Station | "none" | null> {
  const name = cleanName(typed); // NEW: "waterloo metro station" becomes "waterloo"
  if (!name) return "none";

  // NEW: ways to ask, best first. "any" searches by name, which "stop" doesn't always do.
  const searches = [
    { type_sf: "any", name_sf: `${name} Station` },
    { type_sf: "any", name_sf: name },
    { type_sf: "stop", name_sf: name },
  ];

  let couldNotCheck = false;
  for (const search of searches) {
    const answer = await ask("stop_finder", { ...search, TfNSWSF: "true" });
    if (!answer) {
      couldNotCheck = true;
      continue; // try the next way
    }
    const places: Place[] = Array.isArray(answer.locations) ? answer.locations : [];
    const station = pickStation(name, places); // NEW: the choosing now lives in pick-station.ts
    if (station?.id) return { id: station.id, name: shortName(station) }; // found it, so stop here
  }
  return couldNotCheck ? null : "none";
}

// The parts of Transport for NSW's answer that we use
type Leg = {
  duration?: number; // How long this part takes, in seconds
  origin: { departureTimePlanned?: string; departureTimeEstimated?: string };
  destination: { name?: string; arrivalTimePlanned?: string; arrivalTimeEstimated?: string };
  transportation?: { product?: { class?: number } };
};

const WALKING = [99, 100];
const BUSES = [5, 7, 11]; // bus, coach and school bus

// Moved into its own function. True for trains and buses, false for walking
function isRide(leg: Leg) {
  const kind = leg.transportation?.product?.class;
  return kind !== undefined && !WALKING.includes(kind);
}

// Turns one journey from Transport for NSW into our own simple Trip
function toTrip(journey: { legs: Leg[] }): Trip | null {
  const rides = journey.legs.filter(isRide);
  const first = rides[0];
  const last = rides[rides.length - 1];
  if (!first || !last) return null;

  const leaves = first.origin.departureTimeEstimated ?? first.origin.departureTimePlanned;
  const arrives = last.destination.arrivalTimeEstimated ?? last.destination.arrivalTimePlanned;
  if (!leaves || !arrives) return null;

  // Everything after the last train or bus is the walk to the track
  const lastWalk = journey.legs.slice(journey.legs.indexOf(last) + 1);
  if (lastWalk.some((leg) => leg.duration === undefined)) return null; // don't guess
  const walkSeconds = lastWalk.reduce((total, leg) => total + (leg.duration ?? 0), 0);

  return {
    leaves,
    arrives,
    getOffAt: last.destination.name?.split(",")[0] ?? "the last stop",
    walkMinutes: Math.ceil(walkSeconds / 60),
    changes: rides.length - 1,
    minutes: Math.round((new Date(arrives).getTime() - new Date(leaves).getTime()) / 60_000),
    hasBus: rides.some((leg) => BUSES.includes(leg.transportation?.product?.class ?? 0)),
  };
}

// Finds trips from a station to a point on the map, where the walk starts. Gives back null if we couldn't check.
export async function getTrips(fromId: string, lat: number, lon: number, date: string, time: string): Promise<Trip[] | null> {
  const answer = await ask("trip", {
    depArrMacro: "dep",
    itdDate: date.replaceAll("-", ""), // 2027-01-02 becomes 20270102
    itdTime: time.replace(":", ""), // 07:00 becomes 0700
    type_origin: "stop",
    name_origin: fromId,
    type_destination: "coord", // a point on the map instead of a station
    name_destination: `${lon}:${lat}:EPSG:4326`,
    TfNSWTR: "true",
  });
  if (!Array.isArray(answer?.journeys)) return null;
  return answer.journeys.map(toTrip).filter((trip: Trip | null) => trip !== null);
}
