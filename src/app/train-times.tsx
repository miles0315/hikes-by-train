import { getTrips } from "@/adapters/transport";
import { reachesTrack, sortTrips, type Trip } from "@/services/sort-trips";

type Station = { name: string; id: string };

function showTime(time: string) {
  return new Date(time).toLocaleTimeString("en-AU", { timeZone: "Australia/Sydney", timeStyle: "short" });
}

// Turns 0 into "Direct", 1 into "1 change" and 2 into "2 changes"
function showChanges(changes: number) {
  if (changes === 0) return "Direct";
  return changes === 1 ? "1 change" : `${changes} changes`;
}

function TripLine({ trip }: { trip: Trip }) {
  return (
    <>
      {showTime(trip.leaves)} to {showTime(trip.arrives)} · {showChanges(trip.changes)} · {trip.minutes} min
      {trip.hasBus && " · Includes a bus"}
      {/* NEW: where to get off, and the walk to the track */}
      <span className="block font-normal text-stone-600">
        Get off at {trip.getOffAt}, then walk {trip.walkMinutes} min
      </span>
    </>
  );
}

export async function TrainTimes({ from, lat, lon, date, time, startBy }: {
  from: Station;
  lat: number; // CHANGED: where the walk starts, instead of a station
  lon: number;
  date: string;
  time: string;
  startBy: Date; // CHANGED: the latest time to start walking
}) {
  const trips = await getTrips(from.id, lat, lon, date, time);
  const heading = <p className="font-semibold">Getting there from {from.name}</p>;

  // We couldn't check, so say so and link to the official site
  if (trips === null) {
    return (
      <div className="mt-4 rounded-xl bg-amber-50 p-4">
        {heading}
        <p className="mt-1">
          We couldn’t check trains.{" "}
          <a href="https://transportnsw.info/trip" className="font-medium underline">Use the official trip planner</a>
        </p>
      </div>
    );
  }

  // CHANGED: only keep trips that reach the track before the latest start, then put the best first
  const inTime = trips.filter((trip) => reachesTrack(trip) <= startBy);
  const [best, ...others] = sortTrips(inTime);

  if (!best) {
    return (
      <div className="mt-4 rounded-xl bg-amber-50 p-4">
        {heading}
        <p className="mt-1">We found no trains that get there in time.</p>
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-xl bg-stone-100 p-4">
      {heading}
      <p className="mt-2 text-stone-600">Best option</p>
      <p className="font-medium"><TripLine trip={best} /></p>
      {others.length > 0 && (
        <details className="mt-2">
          <summary className="cursor-pointer py-2 font-medium text-emerald-800">
            Other options ({others.length})
          </summary>
          <ul className="space-y-2">
            {others.map((trip) => (
              <li key={trip.leaves + trip.arrives + trip.changes}><TripLine trip={trip} /></li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}