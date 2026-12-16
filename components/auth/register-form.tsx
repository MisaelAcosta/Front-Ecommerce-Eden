"use client";

import { useActionState, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, LockKeyhole, Mail, Phone } from "lucide-react";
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

  return (
    <AuthCard title="Crea tu cuenta" className="max-w-[700px] sm:px-12 sm:pb-8 sm:pt-14">
      <p className="mt-1 text-base text-[#6b6b6b]">Compra más rápido, revisa tus pedidos y guarda tus datos de envío.</p>
      <form action={formAction} className="mt-6">
        <div className="grid gap-4 sm:grid-cols-2">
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
          <div>
            <label htmlFor="register-phone" className="mb-2 block text-sm font-medium">Teléfono <span className="font-normal text-[#666]">(opcional)</span></label>
            <div className="relative">
              <Phone aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-[#777]" />
              <Input id="register-phone" name="telefono" type="tel" autoComplete="tel" placeholder="+56 9 1234 5678" className={authInputClassName} />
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
        <div className="mt-5 space-y-3 text-sm leading-snug text-[#454545]">
          <label className="flex items-start gap-3">
            <input type="checkbox" name="acceptTerms" required className="mt-0.5 size-4 shrink-0 accent-black" />
            <span>He leído y acepto los <a href="/explora#terminos-condiciones" target="_blank" rel="noopener noreferrer" className="text-black underline underline-offset-4">términos y condiciones</a> y la <a href="/explora#politicas-privacidad" target="_blank" rel="noopener noreferrer" className="text-black underline underline-offset-4">política de privacidad</a>.</span>
          </label>
          <label className="flex items-start gap-3">
            <input type="checkbox" name="marketingOptIn" className="mt-0.5 size-4 shrink-0 accent-black" />
            <span>Quiero recibir noticias y ofertas por correo. <span className="text-[#666]">(opcional)</span></span>
          </label>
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
          disabled={isPending || !captchaReady || safeState.ok}
        >
          {isPending ? "Registrando..." : "Crear cuenta"}
        </Button>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-1 text-sm text-[#666]">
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
