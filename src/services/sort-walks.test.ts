import { expect, test } from "vitest";
import { sortWalks } from "./sort-walks";

const walks = [
  { name: "Long but easy", grade: 2, longestMinutes: 300 },
  { name: "Short but hard", grade: 4, longestMinutes: 60 },
];

test("easiest puts the lowest grade first", () => {
  expect(sortWalks(walks, "easiest")[0].name).toBe("Long but easy");
});

test("shortest puts the quickest walk first", () => {
  expect(sortWalks(walks, "shortest")[0].name).toBe("Short but hard");
});
