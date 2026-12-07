import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export function secret(name: string) {
  const value = process.env[name];
  if (!value || value.length < 32) throw new HttpError(503, "Servicio temporalmente no disponible.");
  return value;
}
export function identifier(value: unknown) {
  if (typeof value !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(value))
    throw new HttpError(400, "Identificador invalido.");
  return value;
}
export function text(value: unknown, max = 200, required = true) {
  if (typeof value !== "string" || value.trim().length > max || (required && !value.trim()) || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value))
    throw new HttpError(400, "Datos invalidos.");
  return value.trim();
}
export function email(value: unknown) {
  const result = text(value, 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result)) throw new HttpError(400, "Correo invalido.");
  return result;
}
export function sameOrigin(h: Headers) {
  const site = process.env.SITE_URL;
  if (!site || h.get("origin") !== new URL(site).origin) throw new HttpError(403, "Solicitud no permitida.");
}
export async function guard(req: Request, _bucket: string, _maximum = 20, mutate = true) {
  if (mutate) sameOrigin(req.headers);
}
export async function actionGuard(_bucket: string) {
  const h = await headers();
  sameOrigin(h);
}
export async function jsonBody<T>(req: Request, max = 65536): Promise<T> {
  if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) throw new HttpError(415, "Formato invalido.");
  const reader = req.body?.getReader(); if (!reader) throw new HttpError(400, "Datos invalidos.");
  let size = 0; const parts: Uint8Array[] = [];
  for (;;) { const { done, value } = await reader.read(); if (done) break; size += value.byteLength; if (size > max) { await reader.cancel(); throw new HttpError(413, "Solicitud demasiado grande."); } parts.push(value); }
  try { return JSON.parse(Buffer.concat(parts).toString("utf8")); } catch { throw new HttpError(400, "Datos invalidos."); }
}
export function failure(error: unknown) {
  const status = error instanceof HttpError ? error.status : 500;
  return Response.json({ ok: false, error: error instanceof HttpError ? error.message : "No se pudo completar la solicitud." }, { status, headers: { "Cache-Control": "no-store", ...(status === 429 ? { "Retry-After": "60" } : {}) } });
}
export function signReceipt(kind: string, data: Record<string, unknown>, seconds = 86400) {
  const payload = Buffer.from(JSON.stringify({ kind, data, exp: Math.floor(Date.now() / 1000) + seconds })).toString("base64url");
  return payload + "." + createHmac("sha256", secret("CHECKOUT_SIGNING_SECRET")).update(payload).digest("base64url");
}
export function verifyReceipt(kind: string, token: string): Record<string, unknown> {
  if (!token || token.length > 12000) throw new HttpError(403, "Autorizacion invalida.");
  const [payload, signature, extra] = token.split(".");
  const expected = createHmac("sha256", secret("CHECKOUT_SIGNING_SECRET")).update(payload || "").digest();
  const actual = Buffer.from(signature || "", "base64url");
  if (extra || actual.length !== expected.length || !timingSafeEqual(actual, expected)) throw new HttpError(403, "Autorizacion invalida.");
  let result; try { result = JSON.parse(Buffer.from(payload, "base64url").toString()); } catch { throw new HttpError(403, "Autorizacion invalida."); }
  if (result.kind !== kind || !Number.isFinite(result.exp) || result.exp <= Date.now() / 1000 || !result.data) throw new HttpError(403, "Autorizacion vencida. Vuelve a iniciar la compra.");
  return result.data;
}
export async function checkoutAccess() {
  return verifyReceipt("checkout", (await cookies()).get("eden_checkout")?.value || "");
}
