const walks = [
  ["Mount Ku-ring-gai to Berowra", "120c440e-ada1-449a-9b13-40157e8c94d8"],
  ["Cowan to Hawkesbury River", "cf8d83a4-49de-4101-b52c-ea7396bf1efd"],
  ["Karloo track from Heathcote", "ab32448a-4e9e-43f9-af06-6642a09b23af"],
  ["Wentworth Falls to Leura", "a4ff3ab8-5c50-47f2-ac76-4a6b4a36ffee"],
  ["National Pass", "c4a38481-5ebc-48e0-8760-e650eb234930"],
];
const base = "https://api-prd.nswparks.cloud/api/v1/AlertsClosures/alertsOverview/";

for (const [name, id] of walks) {
  let status = "COULD NOT CHECK";
  try {
    const response = await fetch(base + id, { signal: AbortSignal.timeout(10_000) });
    const park = response.ok ? await response.json() : {};
    if (park.LocationId === id) {
      status = "no closure listed";
      if (park.IsPartialClosed) status = "PARTLY CLOSED";
      if (park.IsClosed || park.IsParentClosed) status = "CLOSED";
    }
  } catch {}
  console.log(`${name}: ${status}`);
}