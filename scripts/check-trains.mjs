// Asks Transport for NSW for the next trains from Central to Mount Kuring-gai
const key = process.env.TFNSW_API_KEY;
const base = "https://api.transport.nsw.gov.au/v1/tp/";

// Sends one question to Transport for NSW and gives back the answer
async function ask(page, settings) {
  const search = new URLSearchParams({ outputFormat: "rapidJSON", coordOutputFormat: "EPSG:4326", ...settings });
  const response = await fetch(`${base}${page}?${search}`, {
    headers: { Authorization: `apikey ${key}` },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Transport for NSW answered with error ${response.status}`);
  return response.json();
}

// Finds a station's ID from its name
async function findStation(name) {
  const answer = await ask("stop_finder", { type_sf: "stop", name_sf: name, TfNSWSF: "true" });
  const places = answer.locations ?? [];
  const best = places.find((place) => place.isBest) ?? places[0];
  if (!best) throw new Error(`Could not find ${name}`);
  console.log(`Found: ${best.name} (ID ${best.id})`);
  return best.id;
}

// Turns a time into something like "8:15 am"
function showTime(time) {
  if (!time) return "unknown time";
  return new Date(time).toLocaleTimeString("en-AU", { timeZone: "Australia/Sydney", timeStyle: "short" });
}

try {
  const from = "200060"
  const to = "208010";

  const answer = await ask("trip", {
    depArrMacro: "dep",
    type_origin: "stop",
    name_origin: from,
    type_destination: "stop",
    name_destination: to,
    TfNSWTR: "true",
  });

  const journeys = answer.journeys ?? [];
  console.log(`\nTrips found: ${journeys.length}`);

  for (const journey of journeys) {
    console.log("");
    for (const leg of journey.legs) {
      const leaves = showTime(leg.origin.departureTimeEstimated ?? leg.origin.departureTimePlanned);
      const arrives = showTime(leg.destination.arrivalTimeEstimated ?? leg.destination.arrivalTimePlanned);
      const line = leg.transportation?.disassembledName ?? leg.transportation?.product?.name ?? "walk";
      console.log(`${leaves} to ${arrives}  ${line}: ${leg.origin.name} to ${leg.destination.name}`);
    }
  }
} catch (error) {
  console.log(`Could not get trains: ${error.message}`);
}