import { expect, test } from "vitest";
import { cleanName, pickStation, type Place } from "./pick-station";

// Made-up search results, in the same shape as Transport for NSW's
const places: Place[] = [
  { id: "1", name: "Central Station, Adelaide", coord: [-34.92, 138.6], modes: [1], matchQuality: 1000 },
  { id: "2", name: "Central Station, Sydney", coord: [-33.88, 151.21], modes: [1, 2, 5], matchQuality: 900 },
  { id: "3", name: "Waterloo Rd, Macquarie Park", coord: [-33.78, 151.12], modes: [5], matchQuality: 990 },
  { id: "10101515", name: "Waterloo Station, Waterloo", coord: [-33.9, 151.2], modes: [2, 5], matchQuality: 800 },
  { id: "208010", name: "Mount Kuring-gai Station, Mount Kuring-gai", coord: [-33.65, 151.14], modes: [1], matchQuality: 700 },
  { id: "6", name: "North Parramatta Station", coord: [-33.8, 151], modes: [1], matchQuality: 999 },
  { id: "7", name: "Parramatta Station, Parramatta", coord: [-33.82, 151], modes: [1, 5], matchQuality: 600 },
];

test("takes out words like metro station", () => {
  expect(cleanName("waterloo metro station")).toBe("waterloo");
});

test("finds a metro station, even if its ID starts with 1", () => {
  expect(pickStation("waterloo metro station", places)?.id).toBe("10101515");
  expect(pickStation("Waterloo", places)?.id).toBe("10101515");
});

test("finds Mount Kuring-gai however the hyphens are typed", () => {
  for (const typed of ["Mount Kuring-gai", "mount kuring gai", "Mount Ku-ring-gai", "Mt Kuring-gai station"]) {
    expect(pickStation(typed, places)?.id).toBe("208010");
  }
});

test("chooses Sydney's Central, not Adelaide's", () => {
  expect(pickStation("Central", places)?.id).toBe("2");
});

test("puts the exact name first", () => {
  expect(pickStation("Parramatta", places)?.id).toBe("7");
});

test("finds nothing for a made-up name, or only the word station", () => {
  expect(pickStation("asdfgh", places)).toBeNull();
  expect(pickStation("station", places)).toBeNull();
});