"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";
import {
  forgotPasswordAction,
  type ForgotState,
} from "@/components/data/actions/password-actions";
import {
  AuthCard,
  authInputClassName,
  authLinkClassName,
  authPrimaryButtonClassName,
} from "./auth-card";

type RecoverFormProps = {
  onSwitchToLogin: () => void;
};

const initialForgotState: ForgotState = {
  ok: false,
  message: null,
};

export function RecoverForm({ onSwitchToLogin }: RecoverFormProps) {
  const [state, formAction, isPending] = useActionState<ForgotState, FormData>(
    forgotPasswordAction,
    initialForgotState
  );

  const safeState = state ?? initialForgotState;

  return (
    <AuthCard title="Recupera tu contraseña">
      <div className="mt-1">
        <p className="text-base leading-snug text-[#6b6b6b]">
          Ingresa tu correo y te enviaremos un enlace para recuperar tu contraseña.
        </p>

        <form action={formAction} className="mt-9">
          <label htmlFor="recover-email" className="mb-2 block text-sm font-medium">Correo electrónico</label>
          <div className="relative">
          <Mail aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-[#777]" />
          <Input
            id="recover-email"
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
            disabled={isPending}
            className={`mt-4 w-full ${authPrimaryButtonClassName}`}
          >
            {isPending ? "Enviando..." : "Enviar enlace"}
          </Button>
        </form>
      </div>

      <div className="mt-8 text-center">
      <button
        type="button"
        className={authLinkClassName}
        onClick={onSwitchToLogin}
      >
        Volver a iniciar sesión
      </button>
      </div>
    </AuthCard>
  );
}
