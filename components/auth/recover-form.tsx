"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FloatingInput } from "./floating-input";
import { AuthPendingSkeleton } from "./auth-skeleton";
import { ScrollTextReveal } from "@/components/animation_page/scroll-text-reveal";
import {
  forgotPasswordAction,
  type ForgotState,
} from "@/components/data/actions/password-actions";
import {
  AuthCard,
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
          <ScrollTextReveal text="Ingresa tu correo y te enviaremos un enlace para recuperar tu contraseña." />
        </p>

        <form action={formAction} className="mt-9">
          <FloatingInput
            id="recover-email"
            name="email"
            type="email"
            label="Correo electrónico"
            autoComplete="email"
            required
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />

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
            {isPending ? <AuthPendingSkeleton label="Enviando..." /> : "Enviar enlace"}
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
