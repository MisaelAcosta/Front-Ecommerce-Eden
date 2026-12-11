import { failure, HttpError, jsonBody, text } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    if (process.env.NODE_ENV !== "development") throw new HttpError(404, "No disponible.");
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    if (!origin || !host) throw new HttpError(403, "Solicitud no permitida.");
    const originUrl = new URL(origin);
    if (!["localhost", "127.0.0.1", "[::1]"].includes(originUrl.hostname) || originUrl.host !== host) {
      throw new HttpError(403, "Solicitud no permitida.");
    }
    const key = process.env.GOOGLEMAPS_API_TEST;
    if (!key) throw new HttpError(503, "La búsqueda de direcciones no está disponible.");
    const body = await jsonBody<{ action?: string; input?: string; placeId?: string; sessionToken?: string }>(request, 2048);
    const token = text(body.sessionToken, 36);
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(token)) {
      throw new HttpError(400, "Sesión inválida.");
    }
    let response: Response;
    if (body.action === "suggest") {
      const input = text(body.input, 180);
      if (input.length < 4) throw new HttpError(400, "Escribe al menos cuatro caracteres.");
      response = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": "suggestions.placePrediction.placeId,suggestions.placePrediction.text.text" },
        body: JSON.stringify({ input, includedRegionCodes: ["cl"], languageCode: "es", sessionToken: token }),
        cache: "no-store",
      });
    } else if (body.action === "details") {
      const placeId = text(body.placeId, 200);
      if (!/^[a-zA-Z0-9_-]+$/.test(placeId)) throw new HttpError(400, "Dirección inválida.");
      response = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=es&sessionToken=${encodeURIComponent(token)}`, {
        headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "addressComponents" },
        cache: "no-store",
      });
    } else {
      throw new HttpError(400, "Solicitud inválida.");
    }
    if (!response.ok) throw new HttpError(502, "No se pudo consultar Google Maps. Ingresa la dirección manualmente.");
    return Response.json(await response.json(), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return failure(error);
  }
}
