// The parts of a search result from Transport for NSW that we use
export type Place = {
  id?: string;
  name?: string;
  coord?: number[]; // where it is: latitude first, then longitude
  modes?: number[]; // what stops there: 1 is trains, 2 is metro
  matchQuality?: number; // higher means a closer match
};

const TRAIN = 1;
const METRO = 2;

// Takes out words that aren't part of the name: "Waterloo metro station" becomes "Waterloo"
export function cleanName(typed: string): string {
  return typed
    .replace(/\b(metro|train|railway|station)\b/gi, " ")
    .replace(/\bmt\b/gi, "Mount")
    .replace(/\s+/g, " ")
    .trim();
}

// CHANGED: added "export" so match-station.ts can use it too
// Keeps only the letters, so "Mount Kuring-gai" and "mount kuring gai" count as the same
export function onlyLetters(name: string): string {
  return cleanName(name).toLowerCase().replace(/[^a-z]/g, "");
}

// "Waterloo Station, Waterloo" becomes "Waterloo Station"
export function shortName(place: Place): string {
  return (place.name ?? "").split(",")[0].trim();
}

// True if the place is inside a box drawn around NSW. This skips Central in Adelaide.
function isInNsw(place: Place): boolean {
  if (!place.coord) return place.id?.startsWith("2") ?? false; // no location, so use the ID instead
  const [lat, lon] = place.coord;
  return lat > -37.6 && lat < -28.1 && lon > 140.9 && lon < 153.7;
}

function hasTrains(place: Place): boolean {
  return place.modes?.some((mode) => mode === TRAIN || mode === METRO) ?? false;
}

// Chooses the station the visitor meant, or null if none of the places fit
export function pickStation(typed: string, places: Place[]): Place | null {
  const wanted = onlyLetters(typed);
  if (!wanted) return null;

  const isExact = (place: Place) => onlyLetters(shortName(place)) === wanted;

  const stations = places
    .filter((place) => place.id && isInNsw(place))
    // A station has trains or the metro, and its name has what the visitor typed in it
    .filter((place) => hasTrains(place) && onlyLetters(shortName(place)).includes(wanted))
    .sort(
      (a, b) =>
        Number(isExact(b)) - Number(isExact(a)) || // the exact name first
        (b.matchQuality ?? 0) - (a.matchQuality ?? 0), // then the closest match
    );

  return stations[0] ?? null;
}