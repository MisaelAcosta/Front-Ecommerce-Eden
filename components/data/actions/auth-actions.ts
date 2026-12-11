// components/data/actions/auth-actions.ts
"use server";
import { actionGuard } from "@/lib/security";

import { cookies } from "next/headers";
import type {
  RegisterState,
  LoginState,
} from "@/components/data/actions/auth-state";

// Usamos el mismo BACKEND_URL que ya tienes configurado.
const STRAPI_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ??
  process.env.NEXT_PUBLIC_STRAPI_URL ??
  "http://localhost:1338"; // ajusta si cambia el puerto

type StrapiAuthOk = {
  jwt?: string;
  user: unknown;
};

type StrapiAuthError = {
  error?: {
    status?: number;
    name?: string;
    message?: string;
    details?: Record<string, unknown>;
  };
};

type StrapiAuthResponse = StrapiAuthOk | StrapiAuthError;

/* ------------------------------------------------------------------
   REGISTRO CON ESTADO (useActionState en RegisterForm)
-------------------------------------------------------------------*/

export async function registerUserAction(
  prevState: RegisterState,
  formData: FormData
): Promise<RegisterState> {


  const email = formData.get("email")?.toString().trim();
  const password = formData.get("password")?.toString();
  const confirmPassword = formData.get("confirm_password")?.toString();
  const turnstileToken = formData.get("cf-turnstile-response")?.toString();

  if (!email || !password || !confirmPassword) {

    return {
      ok: false,
      message: "Completa todos los campos.",
    };
  }

  if (password !== confirmPassword) {

    return {
      ok: false,
      message: "Las contraseñas no coinciden.",
    };
  }
  const domain = email.toLowerCase().split("@").pop() ?? "";
  if (["example.com", "example.org", "example.net"].some((reserved) => domain === reserved || domain.endsWith(`.${reserved}`))) {
    return { ok: false, message: "Usa una dirección de correo válida para registrarte." };
  }
  if (!turnstileToken || turnstileToken.length > 2048) return { ok: false, message: "Completa la verificación de seguridad e inténtalo de nuevo." };

  if (password.length < 12 || new TextEncoder().encode(password).length > 72 || email.length > 254) return {ok:false,message:"Usa una contraseña de al menos 12 caracteres (máximo 72 bytes)."};
  const username = email;

  try {
    await actionGuard("auth");
    const res = await fetch(`${STRAPI_URL}/api/auth/local/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, email, password, turnstileToken }),
    });

    const raw = await res.text();


    let data: StrapiAuthResponse | null = null;
    try {
      data = raw ? (JSON.parse(raw) as StrapiAuthResponse) : null;
    } catch {

    }

    if (!res.ok) {

      return {
        ok: false,
        message: "No se pudo completar la solicitud. Revisa los datos o intenta más tarde.",
      };
    }



    // Mensaje para confirmación por correo.
    return {
      ok: true,
      message:
        "Cuenta creada correctamente. Te enviamos un correo para confirmar tu cuenta. Revisa tu bandeja de entrada.",
    };
  } catch {

    return {
      ok: false,
      message: "Error inesperado. Intenta nuevamente.",
    };
  }
}


/* ------------------------------------------------------------------
   LOGIN CON ESTADO (useActionState en LoginForm)
-------------------------------------------------------------------*/

export async function loginUserAction(
  prevState: LoginState,
  formData: FormData
): Promise<LoginState> {


  const identifier = formData.get("identifier")?.toString().trim();
  const password = formData.get("password")?.toString();

  if (!identifier || !password) {

    return {
      ok: false,
      message: "Completa correo y contraseña.",
    };
  }

  try {
    await actionGuard("auth");
    const res = await fetch(`${STRAPI_URL}/api/auth/local`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ identifier, password }),
    });

    const raw = await res.text();


    let data: StrapiAuthResponse | null = null;
    try {
      data = raw ? (JSON.parse(raw) as StrapiAuthResponse) : null;
    } catch {

    }

    if (!res.ok) {


      return {
        ok: false,
        message: "No se pudo completar la solicitud. Revisa los datos o intenta más tarde.",
      };
    }

    if (!data || !("jwt" in data) || !data.jwt) {

      return {
        ok: false,
        message: "No se pudo iniciar sesión. Intenta nuevamente.",
      };
    }

    const cookieStore = await cookies();
    cookieStore.set("jwt", data.jwt, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60,
    });



    return {
      ok: true,
      message: "Sesión iniciada correctamente.",
    };
  } catch {

    return {
      ok: false,
      message: "Error inesperado. Intenta nuevamente.",
    };
  }
}

