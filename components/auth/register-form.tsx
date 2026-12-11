"use client";

import { useActionState, useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { registerUserAction } from "@/components/data/actions/auth-actions";
import { type RegisterState } from "@/components/data/actions/auth-state";
import { Turnstile } from "./turnstile";
import {
  AuthCard,
  authInputClassName,
  authLinkClassName,
  authPrimaryButtonClassName,
} from "./auth-card";

type RegisterFormProps = {
  onSwitchToLogin: () => void;
};

export function RegisterForm({ onSwitchToLogin }: RegisterFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [captchaReady, setCaptchaReady] = useState(false);

  const [state, formAction, isPending] = useActionState<
    RegisterState,
    FormData
  >(registerUserAction, { message: "", ok: false });

  const safeState: RegisterState = state ?? { message: "", ok: false };

  useEffect(() => {
    if (safeState.ok) {
      const t = setTimeout(() => {
        onSwitchToLogin();
      }, 1500);
      return () => clearTimeout(t);
    }
  }, [safeState.ok, onSwitchToLogin]);

  return (
    <AuthCard title="Crea tu cuenta">
      <p className="mt-1 text-base text-[#6b6b6b]">Compra más rápido, revisa tus pedidos y guarda tus datos de envío.</p>
      <form action={formAction} className="mt-9">
        <div className="space-y-6">
          <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium">Correo electrónico</label>
          <div className="relative">
          <Mail aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-[#777]" />
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="Tu correo electrónico"
            className={authInputClassName}
            autoComplete="email"
            required
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
          </div>
          </div>

          <PasswordInput
            id="password"
            name="password"
            placeholder="Tu contraseña"
            label="Contraseña"
            visible={showPassword}
            onToggle={() => setShowPassword((value) => !value)}
          />

          <PasswordInput
            id="confirm_password"
            name="confirm_password"
            placeholder="Repite tu contraseña"
            label="Confirmar contraseña"
            visible={showConfirm}
            onToggle={() => setShowConfirm((value) => !value)}
          />
        </div>
        <Turnstile pending={isPending} onReadyChange={setCaptchaReady} />

        {safeState.message && (
          <p
            role={safeState.ok ? "status" : "alert"}
            className={`mt-4 text-sm ${
              safeState.ok ? "text-emerald-700" : "text-red-700"
            }`}
          >
            {safeState.message}
          </p>
        )}

        <Button
          type="submit"
          className={`mt-4 w-full ${authPrimaryButtonClassName}`}
          disabled={isPending || !captchaReady}
        >
          {isPending ? "Registrando..." : "Crear cuenta"}
        </Button>
      </form>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-1 text-sm text-[#666]">
      <span>¿Ya tienes una cuenta?</span>
      <button
        type="button"
        className={authLinkClassName}
        onClick={onSwitchToLogin}
      >
        Inicia sesión
      </button>
      </div>
    </AuthCard>
  );
}

type PasswordInputProps = {
  id: string;
  name: string;
  placeholder: string;
  label: string;
  visible: boolean;
  onToggle: () => void;
};

function PasswordInput({
  id,
  name,
  placeholder,
  label,
  visible,
  onToggle,
}: PasswordInputProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">{label}</label>
      <div className="relative">
      <LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-[#777]" />
      <Input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        className={`${authInputClassName} pr-12`}
        autoComplete="new-password"
        required
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      <button
        type="button"
        className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded text-[#666] transition hover:text-black focus-visible:outline-2 focus-visible:outline-black"
        onClick={onToggle}
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        <span className="sr-only">
          {visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        </span>
      </button>
      </div>
    </div>
  );
}
