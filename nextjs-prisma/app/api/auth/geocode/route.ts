import { json, requireAdmin } from "@/lib/api-auth";

interface NominatimResult {
  display_name?: unknown;
  lat?: unknown;
  lon?: unknown;
}

let lastSearchAt = 0;

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const query = new URL(request.url).searchParams.get("q")?.trim();
  if (!query || query.length > 200) {
    return json({ error: "Vul een zoekterm in van maximaal 200 tekens." }, 400);
  }

  const now = Date.now();
  if (now - lastSearchAt < 1000) {
    return json(
      { error: "Wacht even voordat je opnieuw naar een locatie zoekt." },
      429,
    );
  }
  lastSearchAt = now;

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "5");

  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        "Accept-Language": "nl,en",
        "User-Agent":
          "EchtWerk admin pinpoint search (https://github.com/SamuelsCamiel/EchtWerk)",
      },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
  } catch {
    return json(
      { error: "De locatieservice is tijdelijk niet beschikbaar." },
      502,
    );
  }

  if (!response.ok) {
    return json(
      { error: "De locatieservice is tijdelijk niet beschikbaar." },
      502,
    );
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    return json({ error: "De locatieservice gaf een ongeldig antwoord." }, 502);
  }

  if (!Array.isArray(data)) {
    return json({ error: "De locatieservice gaf een ongeldig antwoord." }, 502);
  }

  const results = data
    .filter(
      (result): result is NominatimResult =>
        typeof result === "object" && result !== null,
    )
    .flatMap((result) => {
      const latitude = Number(result.lat);
      const longitude = Number(result.lon);
      if (
        typeof result.display_name !== "string" ||
        !Number.isFinite(latitude) ||
        latitude < -90 ||
        latitude > 90 ||
        !Number.isFinite(longitude) ||
        longitude < -180 ||
        longitude > 180
      ) {
        return [];
      }

      return [
        {
          displayName: result.display_name,
          latitude,
          longitude,
        },
      ];
    });

  return json(results);
}
