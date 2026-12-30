"use client";

import { useActionState, useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { FloatingInput } from "./floating-input";
import { ScrollTextReveal } from "@/components/animation_page/scroll-text-reveal";
import { Button } from "@/components/ui/button";
import { AuthPendingSkeleton } from "./auth-skeleton";
import { loginUserAction } from "@/components/data/actions/auth-actions";
import {
  initialLoginState,
  type LoginState,
} from "@/components/data/actions/auth-state";

type LoginFormProps = {
  onSwitchToRegister: () => void;
  onSwitchToForgot: () => void;
};

export function LoginForm({
  onSwitchToRegister,
  onSwitchToForgot,
}: LoginFormProps) {
  // ===== Estado del formulario y visibilidad de la contraseña =====
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, isPending] = useActionState<LoginState, FormData>(
    loginUserAction,
    initialLoginState
  );

  const safeState: LoginState = state ?? initialLoginState;

  // ===== Después de iniciar sesión | Regreso seguro a la página anterior =====
  useEffect(() => {
    if (safeState.ok) {
      const t = setTimeout(() => {
        window.localStorage.setItem("eden-auth-event", "login");
        const requested = new URLSearchParams(window.location.search).get("returnTo");
        const destination = requested && requested.startsWith("/") && !requested.startsWith("//") && !requested.includes("\\") ? requested : "/";
        window.location.assign(destination);
      }, 800);
      return () => clearTimeout(t);
    }
  }, [safeState.ok]);

  return (
    <section className="mx-auto w-full text-black tracking-[-0.07em]">
      {/* ===== Bienvenida ===== */}
      <h1 className="text-[40px] font-semibold leading-tight"><ScrollTextReveal text="Bienvenido" /></h1>
      <p className="mt-1 text-base text-[#6b6b6b]"><ScrollTextReveal text="Por favor ingresa tus datos." /></p>
      {/* ===== Formulario de inicio de sesión ===== */}
      <form action={formAction} className="mt-9">
        <div className="space-y-6">
          {/* Campo de correo electrónico */}
          <FloatingInput
            type="email"
            label="Correo electrónico"
            id="identifier"
            name="identifier"
            autoComplete="email"
            required
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
          {/* Campo de contraseña y botón para mostrarla u ocultarla */}
            <FloatingInput
              type={showPassword ? "text" : "password"}
              label="Contraseña"
              id="password"
              name="password"
              autoComplete="current-password"
              required
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              endAdornment={
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded text-[#666] transition hover:text-black focus-visible:outline-2 focus-visible:outline-black"
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
              }
            />
        </div>

        {/* ===== Recuperación de contraseña ===== */}
        <div className="mt-2 text-right">
          <button type="button" className="min-h-11 text-sm text-[#666] underline-offset-4 hover:text-black hover:underline focus-visible:outline-2 focus-visible:outline-black" onClick={onSwitchToForgot}>¿Olvidaste tu contraseña?</button>
        </div>
        {/* Mensaje de error o confirmación del inicio de sesión */}
        {safeState.message && (
          <p
            role={safeState.ok ? "status" : "alert"}
            className={`mt-3 text-sm ${
              safeState.ok ? "text-emerald-700" : "text-red-700"
            }`}
          >
            {safeState.message}
          </p>
        )}

        {/* ===== Botón de ingreso ===== */}
        <Button
          type="submit"
          className="mt-4 h-[50px] w-full cursor-pointer rounded-[5px] bg-black text-base font-medium text-white hover:bg-black/85 disabled:opacity-50"
          disabled={isPending}
        >
          {isPending ? <AuthPendingSkeleton label="Ingresando..." /> : "Ingresar"}
        </Button>
      </form>

      {/* ===== Enlace al registro ===== */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-1 text-sm text-[#666] lg:absolute lg:bottom-1 lg:left-0 lg:right-0 lg:mt-0">
        <span>¿No tienes una cuenta?</span>
        <button
          type="button"
          className="min-h-11 text-black underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-black"
          onClick={onSwitchToRegister}
        >
          Regístrate
        </button>
      </div>
    </section>
  );
}
