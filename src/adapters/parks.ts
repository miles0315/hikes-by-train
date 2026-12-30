const base = "https://api-prd.nswparks.cloud/api/v1/AlertsClosures/alertsOverview/";

export type Closure = "none" | "partial" | "closed" | "coming" | "unknown";

export async function getClosure(parksId: string): Promise<Closure> {
  try {
    const response = await fetch(base + parksId, { signal: AbortSignal.timeout(10_000) });
    if (!response.ok) return "unknown";
    const park = await response.json();
    if (park.LocationId !== parksId) return "unknown";
    if (typeof park.IsClosed !== "boolean" || typeof park.IsPartialClosed !== "boolean") return "unknown";
    if (park.IsClosed || park.IsParentClosed) return "closed";
    if (park.IsPartialClosed) return "partial";
    if (park.FutureIsClosed || park.FutureIsPartialClosed) return "coming";
    return "none";
  } catch {
    return "unknown";
  }
}
