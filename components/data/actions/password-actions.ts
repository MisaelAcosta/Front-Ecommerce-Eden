// components/data/actions/password-actions.ts
"use server";
import { actionGuard } from "@/lib/security";

const STRAPI_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ??
  process.env.NEXT_PUBLIC_STRAPI_URL ??
  "http://localhost:1338";

export type ForgotState = {
  ok: boolean;
  message: string | null;
};

export async function forgotPasswordAction(
  prevState: ForgotState,
  formData: FormData
): Promise<ForgotState> {
  const email = formData.get("email")?.toString().trim();

  if (!email) {
    return { ok: false, message: "Ingresa tu correo." };
  }

  try {
    await actionGuard("forgot");
    const res = await fetch(`${STRAPI_URL}/api/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }), // Sin URL.
    });

    const raw = await res.text();

    if (!res.ok) {

      return {
        ok: true,
        message: "Si el correo existe, te enviaremos un enlace de recuperación.",
      };
    }

    return {
      ok: true,
      message: "Si el correo existe, te enviaremos un enlace de recuperación.",
    };
  } catch (e) {

    return { ok: false, message: "Error inesperado. Intenta nuevamente." };
  }
}

