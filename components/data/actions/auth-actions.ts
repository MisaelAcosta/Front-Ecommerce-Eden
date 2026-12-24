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
  const rawPhone = (formData.get("telefono")?.toString() ?? "").trim();
  const phone = rawPhone.replace(/[\s()-]/g, "");
  const telefono = /^9\d{8}$/.test(phone) ? `+56${phone}` : phone;
  const acceptTerms = formData.get("acceptTerms") === "on";
  const marketingOptIn = formData.get("marketingOptIn") === "on";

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
  if (!acceptTerms) return { ok: false, message: "Debes aceptar los términos y condiciones." };
  if (telefono && !/^\+569\d{8}$/.test(telefono)) return { ok: false, message: "Ingresa un teléfono chileno válido, por ejemplo +56 9 1234 5678." };
  const domain = email.toLowerCase().split("@").pop() ?? "";
  if (["example.com", "example.org", "example.net"].some((reserved) => domain === reserved || domain.endsWith(`.${reserved}`))) {
    return { ok: false, message: "Usa una dirección de correo válida para registrarte." };
  }
  if (!turnstileToken || turnstileToken.length > 2048) return { ok: false, message: "Completa la verificación de seguridad e inténtalo de nuevo." };

  if (password.length < 6) return { ok: false, message: "Usa una contraseña de al menos 6 caracteres." };
  if (!/\p{Lu}/u.test(password)) return { ok: false, message: "Agrega al menos una letra mayúscula a tu contraseña." };
  if (new TextEncoder().encode(password).length > 72) return { ok: false, message: "La contraseña es demasiado larga. Usa una más corta." };
  if (email.length > 254) return { ok: false, message: "Revisa la dirección de correo." };
  const username = email;

  try {
    await actionGuard("auth");
    const res = await fetch(`${STRAPI_URL}/api/auth/local/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, email, password, turnstileToken, telefono, acceptTerms, marketingOptIn }),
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
        "Revisa tu correo y confirma tu cuenta antes de iniciar sesión. Si elegiste recibir ofertas, tu suscripción se activará al confirmar.",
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

