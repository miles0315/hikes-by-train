//works out the latest time you can start a hike and still finish before dark.

import * as SunCalc from "suncalc";

export function daylight(date: string, lat: number, lon: number, longestWalkMinutes: number) {
  const noon = new Date(`${date}T02:00:00Z`);
  const { sunset } = SunCalc.getTimes(noon, lat, lon);
  if (!sunset) throw new Error("Could not work out sunset");
  const spare = 60 + 30;
  const latestStart = new Date(sunset.getTime() - (longestWalkMinutes + spare) * 60_000);
  return { sunset, latestStart };
}