import { expect, test } from "vitest";
import { daylight } from "./daylight";

test("leaves time for the walk plus 90 spare minutes", () => {
  const { sunset, latestStart } = daylight("2027-01-02", -33.65, 151.15, 270);
  const gap = (sunset.getTime() - latestStart.getTime()) / 60_000;
  expect(gap).toBe(360);
});