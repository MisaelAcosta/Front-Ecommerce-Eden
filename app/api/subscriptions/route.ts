import { guard,jsonBody,failure } from "@/lib/security";
import { NextResponse } from "next/server";
import { strapiAdminFetch } from "@/lib/strapi-admin";

type StrapiListResponse = {
  data?: Array<{ id?: number }>;
};

const EMAIL_PATTERN = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export async function POST(request: Request) {
  try {
    await guard(request, "subscribe", 5);
    // Normaliza el valor antes de validar y guardar: evita duplicados por mayusculas
    // o espacios, por ejemplo "Correo@Ejemplo.com" vs "correo@ejemplo.com".
    const body = await jsonBody<{ email?: unknown }>(request, 2048);
    if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).some((key) => key !== "email") || typeof body.email !== "string") {
      return NextResponse.json({ ok: false, error: "Ingresa un correo valido." }, { status: 400 });
    }
    const email = body.email.trim().toLowerCase();

    const local = email.split("@")[0];
    if (email.length > 254 || local.length > 64 || local.startsWith(".") || local.endsWith(".") || local.includes("..") || !EMAIL_PATTERN.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Ingresa un correo valido." },
        { status: 400 }
      );
    }

    // Consulta previa para responder de forma amable si el email ya fue registrado.
    // El campo email tambien es unico en Strapi, que actua como segunda proteccion.
    const existing = await strapiAdminFetch<StrapiListResponse>(
      `/api/suscripciones?filters[email][$eq]=${encodeURIComponent(email)}&fields[0]=id`
    );

    if ((existing.data ?? []).length > 0) {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    // Crea el registro en la coleccion Suscripciones de Strapi mediante el token
    // privado del servidor. No exponemos credenciales del backend al navegador.
    await strapiAdminFetch("/api/suscripciones", {
      method: "POST",
      body: JSON.stringify({ data: { email } }),
    });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch(error) { return failure(error); }
}
