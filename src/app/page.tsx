import { connection } from "next/server";
import { daylight } from "@/services/daylight";
import { Suspense } from "react";
import { ClosureLabel } from "./closure-label";

export const instant = false;


const walks = [
  { name: "Mount Ku-ring-gai to Berowra", parksId: "120c440e-ada1-449a-9b13-40157e8c94d8", distance: "10 km one way", time: "3.5 to 4.5 hours", longestMinutes: 270, lat: -33.65, lon: 151.15 },
  { name: "Cowan to Hawkesbury River", parksId: "cf8d83a4-49de-4101-b52c-ea7396bf1efd", distance: "11 km one way", time: "4.5 to 5.5 hours", longestMinutes: 330, lat: -33.57, lon: 151.2 },
  { name: "Karloo track from Heathcote", parksId: "ab32448a-4e9e-43f9-af06-6642a09b23af", distance: "10 km return", time: "3 to 5 hours", longestMinutes: 300, lat: -34.1, lon: 151.03 },
];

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

export default async function Home({ searchParams }: PageProps<"/">) {
  await connection();
  const chosen = (await searchParams).date;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Australia/Sydney" });
  const date = isRealDate(chosen) && chosen >= today ? chosen : today;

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
        <form className="flex items-end gap-3">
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
          <button className="h-12 rounded-xl bg-emerald-900 px-5 font-semibold text-white hover:bg-emerald-800">
            Show walks
          </button>
        </form>

        <h2 className="mt-8 text-xl font-semibold">{showDay(date)}</h2>
        <ul className="mt-4 space-y-4">
          {walks.map((walk) => {
            const { sunset, latestStart } = daylight(date, walk.lat, walk.lon, walk.longestMinutes);
            return (
              <li key={walk.name} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
                <Suspense fallback={<p className="mb-3 py-1 text-stone-600">Checking closures…</p>}>
                  <ClosureLabel parksId={walk.parksId} />
                </Suspense>
                <h3 className="text-lg font-semibold">{walk.name}</h3>
                <p className="mt-1 text-stone-600">{walk.distance} · {walk.time}</p>
                <p className="mt-4 text-3xl font-bold text-emerald-900">
                  Start by {showTime(latestStart)}
                </p>
                <p className="mt-1 text-stone-600">Sunset is at {showTime(sunset)}</p>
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
