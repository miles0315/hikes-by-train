import { expect, test } from "vitest";
import { reachesTrack, sortTrips, type Trip } from "./sort-trips";

// Makes a pretend trip from its arrival time, changes and minutes
function makeTrip(arrives: string, changes: number, minutes: number, walkMinutes = 0): Trip {
  return {
    leaves: "2027-01-02T07:00:00+11:00",
    arrives: `2027-01-02T${arrives}:00+11:00`,
    changes,
    minutes,
    getOffAt: "Cowan Station", // NEW
    walkMinutes, // NEW
    hasBus: false,
  };
}

test("the trip that gets there earliest wins, even with more changes", () => {
  const result = sortTrips([makeTrip("08:46", 0, 61), makeTrip("08:16", 1, 53)]);
  expect(result[0].changes).toBe(1);
});

test("if they arrive at the same time, fewest changes wins", () => {
  const result = sortTrips([makeTrip("08:16", 1, 53), makeTrip("08:16", 0, 61)]);
  expect(result[0].changes).toBe(0);
});

test("if those are the same too, the fastest wins", () => {
  const result = sortTrips([makeTrip("08:16", 0, 70), makeTrip("08:16", 0, 61)]);
  expect(result[0].minutes).toBe(61);
});

// NEW: the walk counts too
test("a shorter walk can beat an earlier train", () => {
  const result = sortTrips([makeTrip("08:10", 0, 60, 20), makeTrip("08:16", 0, 60, 3)]);
  expect(result[0].walkMinutes).toBe(3);
});

test("adds the walk to the time you arrive", () => {
  expect(reachesTrack(makeTrip("08:10", 0, 60, 13))).toEqual(new Date("2027-01-02T08:23:00+11:00"));
});
