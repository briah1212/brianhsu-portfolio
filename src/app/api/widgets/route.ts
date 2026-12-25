import { loadWidgets } from "@/lib/widgets";

// Vercel keeps the answer for everyone, so the sources are asked at most four
// times an hour. A miss is tried again sooner.
const FRESH = "public, s-maxage=900, stale-while-revalidate=900";
const RETRY = "public, s-maxage=60";

export async function GET() {
  const data = await loadWidgets();
  const isComplete = data.weather !== null && data.markets !== null;
  return Response.json(data, {
    headers: { "Cache-Control": isComplete ? FRESH : RETRY },
  });
}
