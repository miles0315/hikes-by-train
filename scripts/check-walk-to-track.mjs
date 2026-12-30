// Asks Transport for NSW for a trip from any station all the way to where a walk starts,
// to see if it works out the walking part for us
const key = process.env.TFNSW_API_KEY;

// Where the trip starts. Change this to any station ID you like.
const from = "200060"; // Central

// Where each walk is on the map (from National Parks): longitude first, then latitude
const walks = [
  { name: "Mount Ku-ring-gai to Berowra", longitude: 151.1366, latitude: -33.65322 },
  { name: "Cowan to Hawkesbury River", longitude: 151.17183, latitude: -33.59327 },
  { name: "Karloo", longitude: 151.00871, latitude: -34.08782 },
];

for (const walk of walks) {
  console.log(`\n${walk.name}`);
  try {
    const search = new URLSearchParams({
      outputFormat: "rapidJSON",
      coordOutputFormat: "EPSG:4326",
      depArrMacro: "dep",
      itdDate: "20270102", // Saturday 2 January 2027
      itdTime: "0700", // 7:00 am
      type_origin: "stop",
      name_origin: from,
      type_destination: "coord", // a point on the map instead of a station
      name_destination: `${walk.longitude}:${walk.latitude}:EPSG:4326`,
      TfNSWTR: "true",
    });
    const response = await fetch(`https://api.transport.nsw.gov.au/v1/tp/trip?${search}`, {
      headers: { Authorization: `apikey ${key}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`Transport for NSW answered with error ${response.status}`);

    const answer = await response.json();
    const journey = answer.journeys?.[0]; // just look at the first trip
    if (!journey) {
      console.log("  No trips found");
      continue;
    }

    // Print each part of the trip: trains, buses and walking
    for (const leg of journey.legs) {
      const kind = leg.transportation?.product?.class;
      const isWalk = kind === undefined || kind === 99 || kind === 100; // 99 and 100 mean walking
      const label = isWalk ? "WALK" : (leg.transportation.disassembledName ?? "ride");
      const minutes = leg.duration === undefined ? "?" : Math.round(leg.duration / 60); // seconds to minutes
      console.log(`  ${label}, ${minutes} min: ${leg.origin?.name} to ${leg.destination?.name}`);
    }
  } catch (error) {
    console.log(`  Could not check: ${error.message}`);
  }
}
