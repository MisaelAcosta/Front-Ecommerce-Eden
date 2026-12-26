"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";

type SubscriptionFormProps = {
  variant: "home" | "footer";
};

export function SubscriptionForm({ variant }: SubscriptionFormProps) {
  // Cada instancia mantiene su propio correo, mensaje de respuesta y estado de envio.
  // Esto permite usar el mismo componente en Inicio y Footer sin que se mezclen datos.
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const isFooter = variant === "footer";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    // Evita que el navegador recargue la pagina al enviar el formulario.
    event.preventDefault();
    setMessage("");
    setStatus("idle");
    setIsSubmitting(true);

    try {
      // Esta ruta interna valida el correo y usa el token privado del servidor para
      // crear la Suscripcion en Strapi. El navegador nunca recibe dicho token.
      const response = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = await response.json();

      if (!response.ok || !result?.ok) {
        throw new Error(result?.error || "No se pudo registrar el correo.");
      }

      // Strapi no crea duplicados: la API devuelve duplicate si el email ya existe.
      // En ambos casos mostramos una respuesta clara y limpiamos el campo.
      setMessage(
        result.duplicate
          ? "Este correo ya está suscrito."
          : "Listo, ya estás suscrito."
      );
      setStatus("success");
      setEmail("");
    } catch (error) {
      setStatus("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "No pudimos registrar tu correo."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    // variant define solo la apariencia. "home" usa el rectangulo blanco de la
    // seccion nueva; "footer" conserva la linea inferior sobre fondo oscuro.
    <form
      className={isFooter ? "mt-8 border-b border-white tracking-[-0.07em]" : "w-full max-w-[390px] tracking-[-0.07em]"}
      onSubmit={handleSubmit}
    >
      <label className="sr-only" htmlFor={`subscription-email-${variant}`}>
        Email
      </label>
      {/*
        Contenedor del input y boton. En Inicio h-10 cambia la altura del rectangulo
        blanco; en Footer no tiene caja, usa gap y el borde del formulario padre.
      */}
      <div className={`relative flex items-center ${isFooter ? "gap-3" : "h-14 overflow-hidden rounded-full bg-white p-1 text-black focus-within:ring-2 focus-within:ring-[#ADFE00] focus-within:ring-offset-2 focus-within:ring-offset-[#1B2C1C]"}`}>
        <input
          id={`subscription-email-${variant}`}
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Tu correo electrónico"
          autoComplete="email"
          disabled={isSubmitting || (status === "success" && !isFooter)}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          // En Inicio h-full/padding define el tamano del area escribible. En Footer
          // pb-3 alinea el texto con su borde inferior. El input ocupa todo el espacio
          // restante gracias a flex-1.
          className={`min-w-0 flex-1 bg-transparent text-base outline-none ${
            isFooter
              ? "pb-3 text-white placeholder:text-white/55"
              : "h-full px-4 text-black placeholder:text-black/50"
          }`}
        />
        <button
        type="submit"
        disabled={isSubmitting || (status === "success" && !isFooter)}
        className={`
          flex shrink-0 cursor-pointer items-center justify-center
          text-sm font-medium transition-opacity
          hover:opacity-80
          disabled:cursor-not-allowed disabled:opacity-45
          ${
            isFooter
              ? "pb-3 text-white"
              : "group/subscription h-12 gap-2 rounded-full bg-[#ADFE00] px-5 text-black"
          }`}
        aria-label="Suscribirme"
      >
        {isSubmitting ? (
          <LoaderCircle className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
        ) : isFooter ? (
          "Enviar"
        ) : (
          <><span>Suscribirme</span><ArrowRight className="h-4 w-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover/subscription:translate-x-1" strokeWidth={1.5} aria-hidden="true" /></>
        )}
      </button>
      {!isFooter && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-1 flex items-center justify-center gap-2 rounded-full bg-[#ADFE00] px-4 text-sm font-medium text-black transition-[clip-path,opacity] duration-500 ease-out motion-reduce:transition-none ${status === "success" ? "[clip-path:inset(0_0_0_0_round_9999px)] opacity-100" : "[clip-path:inset(0_0_0_100%_round_9999px)] opacity-0"}`}
        >
          <Check className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{message}</span>
        </div>
      )}
      </div>
      {/* Mensaje accesible para exito, duplicado o error de la solicitud. */}
      <p
        aria-live="polite"
        className={`min-h-5 pt-2 text-sm ${status === "success" && !isFooter ? "sr-only" : status === "error" ? "text-red-200" : "text-[#adff00]"}`}
      >
        {message}
      </p>
    </form>
  );
}
