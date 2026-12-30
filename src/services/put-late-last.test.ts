import { expect, test } from "vitest";
import { putLateLast } from "./put-late-last";

const walks = [
  { name: "Start by 1 pm", latestStart: new Date("2027-01-02T13:00:00+11:00") },
  { name: "Start by 3 pm", latestStart: new Date("2027-01-02T15:00:00+11:00") },
];

test("at 2 pm, the 1 pm walk is too late and goes last", () => {
  const result = putLateLast(walks, new Date("2027-01-02T14:00:00+11:00"));
  expect(result[0].name).toBe("Start by 3 pm");
  expect(result[0].tooLate).toBe(false);
  expect(result[1].name).toBe("Start by 1 pm");
  expect(result[1].tooLate).toBe(true);
});

test("the day before, nothing is too late", () => {
  const result = putLateLast(walks, new Date("2027-01-01T14:00:00+11:00"));
  expect(result.some((walk) => walk.tooLate)).toBe(false);
});
