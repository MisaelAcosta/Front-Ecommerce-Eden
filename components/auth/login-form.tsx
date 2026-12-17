"use client";

import { useActionState, useEffect, useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, isPending] = useActionState<LoginState, FormData>(
    loginUserAction,
    initialLoginState
  );

  const safeState: LoginState = state ?? initialLoginState;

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
      <h1 className="text-[40px] font-semibold leading-tight">Bienvenido</h1>
      <p className="mt-1 text-base text-[#6b6b6b]">Por favor ingresa tus datos.</p>
      <form action={formAction} className="mt-9">
        <div className="space-y-6">
          <div>
          <label htmlFor="identifier" className="mb-2 block text-sm font-medium">Correo electrónico</label>
          <div className="relative">
          <Mail aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-[#777]" />
          <Input
            type="email"
            placeholder="Tu correo electrónico"
            className="h-[50px] rounded-[5px] border border-[#bababa] bg-white pl-12 text-base text-black shadow-none placeholder:text-[#818181] focus-visible:border-black focus-visible:ring-1 focus-visible:ring-black"
            id="identifier"
            name="identifier"
            autoComplete="email"
            required
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
          </div>
          </div>
          <div>
          <label htmlFor="password" className="mb-2 block text-sm font-medium">Contraseña</label>
          <div className="relative">
            <LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-[#777]" />
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Tu contraseña"
              className="h-[50px] rounded-[5px] border border-[#bababa] bg-white pl-12 pr-12 text-base text-black shadow-none placeholder:text-[#818181] focus-visible:border-black focus-visible:ring-1 focus-visible:ring-black"
              id="password"
              name="password"
              autoComplete="current-password"
              required
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded text-[#666] transition hover:text-black focus-visible:outline-2 focus-visible:outline-black"
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          </div>
        </div>

        <div className="mt-2 text-right">
          <button type="button" className="min-h-11 text-sm text-[#666] underline-offset-4 hover:text-black hover:underline focus-visible:outline-2 focus-visible:outline-black" onClick={onSwitchToForgot}>¿Olvidaste tu contraseña?</button>
        </div>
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

        <Button
          type="submit"
          className="mt-4 h-[50px] w-full cursor-pointer rounded-[5px] bg-black text-base font-medium text-white hover:bg-black/85 disabled:opacity-50"
          disabled={isPending}
        >
          {isPending ? "Ingresando..." : "Ingresar"}
        </Button>
      </form>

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
