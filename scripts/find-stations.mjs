// Finds the ID of each station our walks need
const key = process.env.TFNSW_API_KEY;
const base = "https://api.transport.nsw.gov.au/v1/tp/stop_finder";

const stations = [
  "Berowra Station",
  "Cowan Station",
  "Hawkesbury River Station",
  "Heathcote Station",
];

for (const name of stations) {
  const search = new URLSearchParams({
    outputFormat: "rapidJSON",
    coordOutputFormat: "EPSG:4326",
    type_sf: "stop",
    name_sf: name,
    TfNSWSF: "true",
  });

  console.log(`\nLooking for: ${name}`);
  try {
    const response = await fetch(`${base}?${search}`, {
      headers: { Authorization: `apikey ${key}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`error ${response.status}`);
    const answer = await response.json();

    // Show the first 4 matches, so a person can pick the right one
    for (const place of (answer.locations ?? []).slice(0, 4)) {
      console.log(`  ${place.id}  ${place.name}`);
    }
  } catch (error) {
    console.log(`  Could not look it up: ${error.message}`);
  }
}
