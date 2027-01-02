import { connection } from "next/server";
import { daylight } from "@/services/daylight";
import { Suspense } from "react";
import { findStation } from "@/adapters/transport"; 
import { ClosureLabel } from "./closure-label";
import { TrainTimes } from "./train-times";
import walks from "../../data/walks.json";
import stationNames from "../../data/station-names.json"; // NEW
import { matchStation } from "@/services/match-station"; // NEW
import { onlyLetters } from "@/services/pick-station"; // NEW
import { sortWalks, type Choice } from "@/services/sort-walks";
import { putLateLast } from "@/services/put-late-last"; 

export const instant = false;

function showTime(time: Date) {
  return time.toLocaleTimeString("en-AU", { timeZone: "Australia/Sydney", timeStyle: "short" });
}

function showDay(date: string) {
  return new Date(`${date}T02:00:00Z`).toLocaleDateString("en-AU", { timeZone: "Australia/Sydney", dateStyle: "full" });
}

function isRealDate(date: unknown): date is string {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const day = new Date(`${date}T00:00:00Z`);
  return !isNaN(day.getTime()) && day.toISOString().startsWith(date);
}

// Checks the time looks like 05:00 and is a real time
function isRealTime(time: unknown): time is string {
  return typeof time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
}

export default async function Home({ searchParams }: PageProps<"/">) {
  await connection();
  const search = await searchParams; 
  const chosen = search.date;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Australia/Sydney" });
  const date = isRealDate(chosen) && chosen >= today ? chosen : today;
  const choice: Choice = search.sort === "shortest" ? "shortest" : "easiest";
  const sortedWalks = sortWalks(walks, choice);
  const walksWithTimes = sortedWalks.map((walk) => ({
    ...walk,
    ...daylight(date, walk.lat, walk.lon, walk.longestMinutes),
  }));
  const plannedWalks = putLateLast(walksWithTimes, new Date());
  const allTooLate = plannedWalks.every((walk) => walk.tooLate);
  const timeNow = new Date().toLocaleTimeString("en-GB", { timeZone: "Australia/Sydney", timeStyle: "short" });
  // Use the time the visitor picked, even 5 am. If they haven't picked one, start with 7 am.
  const chosenTime = isRealTime(search.time) ? search.time : "07:00";
  // If it's today and that time has gone, look from now instead
  const trainsFrom = date === today && chosenTime < timeNow ? timeNow : chosenTime;

  // What the visitor typed, with spaces trimmed and at most 60 letters
  const typedStation = typeof search.station === "string" ? search.station.trim().slice(0, 60) : "";
  // NEW: compare it with our list of stations, which allows small spelling mistakes
  const match = matchStation(typedStation, stationNames);
  // NEW: the corrected name if we're sure, otherwise exactly what they typed
  const stationName = match.kind === "one" ? match.name : typedStation;
  // NEW: true if we changed the spelling, so the page can say so
  const corrected = typedStation !== "" && onlyLetters(stationName) !== onlyLetters(typedStation);
  // CHANGED: look up the corrected name, but not if we need to ask which station they meant
  const found = typedStation && match.kind !== "several" ? await findStation(stationName) : null;
  const homeStation = found === "none" ? null : found;

  return (
    <div className="flex-1 bg-stone-100 font-sans text-stone-900">
      <header className="bg-emerald-900 text-white">
        <div className="mx-auto max-w-2xl px-5 py-12">
          <h1 className="text-4xl font-bold tracking-tight">Hikes by Train</h1>
          <p className="mt-3 text-lg text-emerald-100">
            Sydney walks you can reach by train and finish before dark.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 py-8">
        <form className="space-y-5">
          <fieldset>
            <legend className="font-medium">What matters most today?</legend>
            <div className="mt-2 flex gap-3">
              {[
                { value: "easiest", text: "Easiest" },
                { value: "shortest", text: "Shortest" },
              ].map((option) => (
                <label
                  key={option.value}
                  className="flex h-12 flex-1 cursor-pointer items-center justify-center rounded-xl border border-stone-400 bg-white font-medium has-checked:border-emerald-900 has-checked:bg-emerald-100 has-focus-visible:outline-2"
                >
                  <input
                    key={choice}
                    type="radio"
                    name="sort"
                    value={option.value}
                    defaultChecked={option.value === choice}
                    className="sr-only"
                  />
                  {option.text}
                </label>
              ))}
            </div>
          </fieldset>
          {/* The visitor types their own station */}
          <label className="block font-medium">
            Your station
            <input
              key={stationName} // CHANGED: shows the corrected name
              type="text"
              name="station"
              defaultValue={stationName} // CHANGED
              maxLength={60}
              placeholder="For example, Parramatta"
              className="mt-1 block h-12 w-full rounded-xl border border-stone-400 bg-white px-3"
            />
          </label>
          <div className="flex flex-wrap items-end gap-3">
          <label className="flex-1 font-medium">
            When are you going?
            <input
              key={date}
              type="date"
              name="date"
              defaultValue={date}
              min={today}
              className="mt-1 block h-12 w-full rounded-xl border border-stone-400 bg-white px-3"
            />
          </label>
          {/* The visitor picks the earliest time they want to leave */}
          <label className="flex-1 font-medium">
            Leave after
            <input
              key={trainsFrom}
              type="time"
              name="time"
              defaultValue={trainsFrom}
              className="mt-1 block h-12 w-full rounded-xl border border-stone-400 bg-white px-3"
            />
          </label>
          <button className="h-12 rounded-xl bg-emerald-900 px-5 font-semibold text-white hover:bg-emerald-800">
            Show walks
          </button>
          </div>
        </form>

        <h2 className="mt-8 text-xl font-semibold">{showDay(date)}</h2>
        <p className="mt-1 text-stone-600">{choice === "shortest" ? "Shortest walks first" : "Easiest walks first"}</p>
        {!typedStation && (
          <p className="mt-4 rounded-xl bg-white p-4">Type your station to see how to get to each walk.</p>
        )}
        {/* NEW: say which station we used, so a wrong guess is easy to notice */}
        {corrected && homeStation && (
          <p className="mt-4 rounded-xl bg-white p-4">
            Showing trains from <strong>{stationName}</strong>. You typed “{typedStation}”.
          </p>
        )}
        {/* NEW: it could be more than one station, so let them choose */}
        {match.kind === "several" && (
          <div className="mt-4 rounded-xl bg-white p-4">
            <p className="font-medium">Which station did you mean?</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {match.names.map((name) => (
                <li key={name}>
                  <a
                    href={`/?${new URLSearchParams({ sort: choice, station: name, date, time: trainsFrom })}`}
                    className="inline-flex h-11 items-center rounded-xl border border-emerald-900 px-4 font-medium text-emerald-900"
                  >
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        {/* END OF NEW */}
        {typedStation && found === "none" && (
          <p className="mt-4 rounded-xl bg-amber-100 p-4 font-medium text-amber-900">
            We couldn’t find a train or metro station called “{typedStation}”. Check the spelling and try again.
          </p>
        )}
        {typedStation && match.kind !== "several" && found === null && ( // CHANGED: not while we're asking which station
          <p className="mt-4 rounded-xl bg-amber-100 p-4 font-medium text-amber-900">
            We couldn’t check stations just now. Try again in a minute.
          </p>
        )}
       
        {allTooLate && (
          <p className="mt-4 rounded-xl bg-amber-100 p-4 font-medium text-amber-900">
            It’s too late to start these walks today. Try another day.
          </p>
        )}
        <ul className="mt-4 space-y-4">
          {plannedWalks.map((walk) => {
            return (
              <li key={walk.name} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
                <Suspense fallback={<p className="mb-3 py-1 text-stone-600">Checking closures…</p>}>
                  <ClosureLabel parksId={walk.parksId} />
                </Suspense>
                <h3 className="text-lg font-semibold">{walk.name}</h3>
                <p className="mt-1 text-stone-600">{walk.distance} · {walk.time} · Grade {walk.grade}</p>
                {walk.tooLate ? (
                  <p className="mt-4 text-xl font-bold text-red-900">
                    Too late to start today. Latest start was {showTime(walk.latestStart)}
                  </p>
                ) : (
                  <p className="mt-4 text-3xl font-bold text-emerald-900">
                    Start by {showTime(walk.latestStart)}
                  </p>
                )}
                <p className="mt-1 text-stone-600">Sunset is at {showTime(walk.sunset)}</p>
                {/* Trains there, but not if it's already too late */}
                {!walk.tooLate && homeStation && ( 
                  <Suspense fallback={<p className="mt-4 text-stone-600">Checking trains…</p>}>
                    <TrainTimes
                      from={homeStation}
                      lat={walk.lat} // Where the walk starts on the map
                      lon={walk.lon}
                      date={date}
                      time={trainsFrom}
                      startBy={walk.latestStart} // No more 20-minute guess
                    />
                  </Suspense>
                )}
                <a href={walk.officialUrl} className="mt-3 inline-block py-2 font-medium text-emerald-800 underline">
                  Official walk page<span className="sr-only"> for {walk.name}</span>
                </a>
              </li>
            );
          })}
        </ul>
        <p className="mt-8 text-stone-600">
          Times are estimates. Tell someone where you’re going.
        </p>
      </main>
    </div>
  );
}