// The facts we keep about one train trip
export type Trip = {
  leaves: string; // the date and time it leaves
  arrives: string; // the date and time it arrives at the last station
  getOffAt: string; // NEW: the station you get off at
  walkMinutes: number; // NEW: the walk from that station to the track
  changes: number; // how many times you change trains
  minutes: number; // how long it takes
  hasBus: boolean; // true if any part is a bus, for example during trackwork
};

// NEW: works out when you get to the track: the time you arrive plus the walk
export function reachesTrack(trip: Trip): Date {
  return new Date(new Date(trip.arrives).getTime() + trip.walkMinutes * 60_000);
}

// Puts the best trip first: gets there earliest, then fewest changes, then fastest
export function sortTrips(trips: Trip[]): Trip[] {
  return [...trips].sort(
    (a, b) =>
      reachesTrack(a).getTime() - reachesTrack(b).getTime() || // CHANGED: uses the time you reach the track
      a.changes - b.changes ||
      a.minutes - b.minutes,
  );
}
