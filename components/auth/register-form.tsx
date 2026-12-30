"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff } from "lucide-react";
import { FloatingInput } from "./floating-input";
import { registerUserAction } from "@/components/data/actions/auth-actions";
import { type RegisterState } from "@/components/data/actions/auth-state";
import { Turnstile } from "./turnstile";
import { AuthPendingSkeleton } from "./auth-skeleton";
import { ScrollTextReveal } from "@/components/animation_page/scroll-text-reveal";
import {
  AuthCard,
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
  const [phoneRest, setPhoneRest] = useState("");
  const [password, setPassword] = useState("");
  const [passwordFocused, setPasswordFocused] = useState(false);
  const passwordLongEnough = password.length >= 6;
  const passwordHasUppercase = /\p{Lu}/u.test(password);
  const passwordHint = !passwordLongEnough
    ? "Tu contraseña debe tener al menos 6 caracteres."
    : !passwordHasUppercase
      ? "Agrega al menos una letra mayúscula."
      : "";
  const showPasswordHint = Boolean(passwordHint) && (passwordFocused || password.length > 0);

  const [state, formAction, isPending] = useActionState<
    RegisterState,
    FormData
  >(registerUserAction, { message: "", ok: false });

  const safeState: RegisterState = state ?? { message: "", ok: false };

  return (
    <AuthCard title="Crea tu cuenta">
      <p className="mt-1 text-base text-[#6b6b6b]"><ScrollTextReveal text="Compra más rápido, revisa tus pedidos y guarda tus datos de envío." /></p>
      <form action={formAction} className="mt-6">
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <FloatingInput
            id="email"
            name="email"
            type="email"
            label="Correo electrónico"
            autoComplete="email"
            required
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
          <div className="relative">
            <input
              id="register-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-local"
              pattern="[0-9]{8}"
              title="Ingresa los 8 dígitos restantes del teléfono"
              aria-describedby="register-phone-prefix"
              value={phoneRest}
              onChange={(event) => setPhoneRest(event.target.value.replace(/\D/g, "").slice(0, 8))}
              className="h-14 w-full rounded-[5px] border border-transparent bg-[#f4f4f4] pb-1 pl-[74px] pr-4 pt-5 text-base text-black outline-none transition-colors focus:border-black motion-reduce:transition-none"
            />
            <label htmlFor="register-phone" className="pointer-events-none absolute left-4 top-2 text-xs leading-none text-black/60">Teléfono (opcional)</label>
            <span id="register-phone-prefix" className="pointer-events-none absolute bottom-[7px] left-4 text-base text-black">+56 9</span>
            <input type="hidden" name="telefono" value={phoneRest ? `+569${phoneRest}` : ""} />
          </div>

          <div
            onFocus={() => setPasswordFocused(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setPasswordFocused(false);
            }}
          >
            <PasswordInput
              id="password"
              name="password"
              label="Contraseña"
              visible={showPassword}
              onToggle={() => setShowPassword((value) => !value)}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              ariaDescribedBy={showPasswordHint ? "password-requirements" : undefined}
              invalid={showPasswordHint && !passwordFocused}
            />
            {showPasswordHint && (
              <p id="password-requirements" aria-live="polite" className={`mt-1 text-sm ${passwordFocused ? "text-[#818181]" : "text-red-700"}`}>
                {passwordHint}
              </p>
            )}
          </div>

          <PasswordInput
            id="confirm_password"
            name="confirm_password"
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
          {isPending ? <AuthPendingSkeleton label="Registrando..." /> : "Crear cuenta"}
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
  label: string;
  visible: boolean;
  onToggle: () => void;
  value?: string;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  ariaDescribedBy?: string;
  invalid?: boolean;
};

function PasswordInput({
  id,
  name,
  label,
  visible,
  onToggle,
  value,
  onChange,
  ariaDescribedBy,
  invalid,
}: PasswordInputProps) {
  return (
      <FloatingInput
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        label={label}
        autoComplete="new-password"
        required
        value={value}
        onChange={onChange}
        aria-describedby={ariaDescribedBy}
        aria-invalid={invalid || undefined}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        endAdornment={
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
        }
      />
  );
}
