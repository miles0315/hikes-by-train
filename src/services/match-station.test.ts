import { expect, test } from "vitest";
import stationNames from "../../data/station-names.json";
import { countMistakes, matchStation } from "./match-station";

test("counts missing, extra, wrong and swapped letters", () => {
  expect(countMistakes("paramatta", "parramatta")).toBe(1); // missing
  expect(countMistakes("waterlooo", "waterloo")).toBe(1); // extra
  expect(countMistakes("redfarn", "redfern")).toBe(1); // wrong
  expect(countMistakes("cetnral", "central")).toBe(1); // swapped
  expect(countMistakes("central", "central")).toBe(0);
});

test.each([
  ["paramatta", "Parramatta"],
  ["moutnn kuring gai", "Mount Kuring-gai"],
  ["waterlo metro station", "Waterloo"],
  ["Stathfeild", "Strathfield"],
  ["wynard", "Wynyard"],
  ["eping", "Epping"],
])("understands the typo %s", (typed, name) => {
  expect(matchStation(typed, stationNames)).toEqual({ kind: "one", name });
});

test("understands part of a name", () => {
  expect(matchStation("parra", stationNames)).toEqual({ kind: "one", name: "Parramatta" });
});

test("asks when it could be more than one station", () => {
  expect(matchStation("macquarie", stationNames)).toEqual({
    kind: "several",
    names: ["Macquarie Fields", "Macquarie Park", "Macquarie University"],
  });
  // One letter away from both
  expect(matchStation("Banton", ["Canton", "Barton"])).toEqual({ kind: "several", names: ["Canton", "Barton"] });
});

test("doesn't guess when nothing is close", () => {
  expect(matchStation("asdfgh", stationNames)).toEqual({ kind: "none" });
  expect(matchStation("xy", stationNames)).toEqual({ kind: "none" });
});

test("every station on the list matches itself", () => {
  for (const name of stationNames) {
    expect(matchStation(name, stationNames)).toEqual({ kind: "one", name });
  }
});