import { daylight } from "../src/services/daylight.ts";

const { sunset, latestStart } = daylight("2027-01-02", -33.65, 151.15, 270);
const show = (time) =>
  time.toLocaleTimeString("en-AU", { timeZone: "Australia/Sydney", timeStyle: "short" });

console.log(`Sunset: ${show(sunset)}`);
console.log(`Start by: ${show(latestStart)}`);