import "server-only";
import { secret } from "./security";
export const STRAPI_URL = process.env.STRAPI_URL ?? process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:1338";

function mustEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
}

export async function strapiAdminFetch<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const token = mustEnv("STRAPI_API_TOKEN");
  if (!path.startsWith("/api/") || /[\\\r\n]/.test(path) || path.split("?")[0].split("/").some(p => p === "." || p === ".." || /%2e|%2f|%5c/i.test(p))) throw new Error("Invalid backend path");

  const res = await fetch(`${STRAPI_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
      Authorization: `Bearer ${token}`,
      "X-Eden-Internal": secret("EDEN_INTERNAL_SECRET"),
    },
    cache: "no-store",
  });

  const text = await res.text();
  let json: unknown = null;

  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }

  if (!res.ok) {
    throw new Error(
      `Backend request failed (${res.status})`
    );
  }

  return json as T;
}
