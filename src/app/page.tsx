import { daylight } from "@/services/daylight";

const date = "2027-01-02";

const walks = [
  { name: "Mount Ku-ring-gai to Berowra", distance: "10 km one way", time: "3.5 to 4.5 hours", longestMinutes: 270, lat: -33.65, lon: 151.15 },
  { name: "Cowan to Hawkesbury River", distance: "11 km one way", time: "4.5 to 5.5 hours", longestMinutes: 330, lat: -33.57, lon: 151.2 },
  { name: "Karloo track from Heathcote", distance: "10 km return", time: "3 to 5 hours", longestMinutes: 300, lat: -34.1, lon: 151.03 },
];

function showTime(time: Date) {
  return time.toLocaleTimeString("en-AU", { timeZone: "Australia/Sydney", timeStyle: "short" });
}

export default function Home() {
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
        <h2 className="text-xl font-semibold">Saturday 2 January</h2>
        <ul className="mt-4 space-y-4">
          {walks.map((walk) => {
            const { sunset, latestStart } = daylight(date, walk.lat, walk.lon, walk.longestMinutes);
            return (
              <li key={walk.name} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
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