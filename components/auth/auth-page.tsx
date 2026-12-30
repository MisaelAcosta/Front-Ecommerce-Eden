"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";
import { RecoverForm } from "./recover-form";
import { ScrollTextReveal } from "@/components/animation_page/scroll-text-reveal";

// Velocidad compartida por las dos versiones del video de acceso.
const VIDEO_SPEED = 0.85;

function AuthBackgroundVideo({ mobile = false }: { mobile?: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(
      mobile
        ? "(max-width: 1023px) and (prefers-reduced-motion: no-preference)"
        : "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
    );
    const update = () => setEnabled(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [mobile]);

  useEffect(() => {
    const updatePlayback = () => {
      const video = videoRef.current;
      if (!video) return;
      if (document.hidden) video.pause();
      else void video.play().catch(() => {});
    };
    updatePlayback();
    document.addEventListener("visibilitychange", updatePlayback);
    return () => document.removeEventListener("visibilitychange", updatePlayback);
  }, [enabled, failed]);

  if (!enabled || failed) return null;

  return (
    <video
      ref={videoRef}
      aria-hidden="true"
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      onLoadStart={() => setReady(false)}
      onLoadedMetadata={(event) => { event.currentTarget.playbackRate = VIDEO_SPEED; }}
      onLoadedData={() => setReady(true)}
      onError={() => setFailed(true)}
      // object-position permite ajustar qué parte del video queda visible.
      className={`absolute inset-0 size-full object-cover ${mobile ? "object-bottom" : "object-center"} ${ready ? "" : "opacity-0"}`}
    >
      <source src="/Login.webm" type="video/webm" />
    </video>
  );
}

export function AuthPage() {
  // Vista activa: inicio de sesión, registro o recuperación de contraseña.
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");

  return (
    // ===== Página de acceso | Espaciado y distribución responsive =====
    <div className="min-h-dvh bg-white px-4 pb-4 pt-24 text-black tracking-[-0.07em] lg:px-6 lg:pb-6 lg:pt-13">
      {/* En escritorio, la altura ocupa la pantalla menos los espacios superior e inferior. */}
      <div className="mx-auto flex min-h-[calc(100dvh-7rem)] max-w-[1600px] flex-col lg:grid lg:min-h-[calc(100dvh-4.75rem)] lg:grid-cols-2 lg:gap-6">
      {/* ===== Video dentro del login | Escritorio ===== */}
      <aside className="relative hidden min-h-[700px] overflow-hidden rounded-[10px] bg-[#174b2b] lg:block">
        <Image src="/login-poster.webp" alt="" fill priority sizes="50vw" className="object-cover" />
        <AuthBackgroundVideo />
        <Link href="/" className="absolute left-8 top-7 z-10 inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
          <ArrowLeft size={16} aria-hidden="true" /> Volver a la tienda
        </Link>
        <div className="absolute bottom-12 left-6 right-6 text-white">
          <p className="text-4xl font-semibold leading-tight xl:text-5xl"><ScrollTextReveal text="Tu mundo, en 3D." /></p>
          <p className="mt-3 text-base"><ScrollTextReveal text="Bienvenido a Eden." /></p>
        </div>
      </aside>
      {/* ===== Video y enlace de regreso | Móvil ===== */}
      <div className="lg:hidden">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-[#444] hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black">
          <ArrowLeft size={16} aria-hidden="true" /> Volver a la tienda
        </Link>
        <div className="relative mt-2 h-[143px] overflow-hidden rounded-[5px] bg-[#174b2b]">
          <Image src="/login-poster.webp" alt="" fill sizes="100vw" className="object-cover object-bottom" />
          <AuthBackgroundVideo mobile />
        </div>
      </div>
      {/* ===== Formulario | Inicio de sesión, registro o recuperación ===== */}
      <div className="relative flex flex-1 flex-col lg:min-h-[700px]">
        <div className="flex flex-1 items-center py-8 lg:px-8 lg:pt-22 lg:pb-28">
          <div className={`mx-auto w-full ${mode === "register" ? "max-w-[590px]" : "max-w-[440px]"}`}>
            {mode === "login" ? (
              <LoginForm onSwitchToRegister={() => setMode("register")} onSwitchToForgot={() => setMode("forgot")} />
            ) : mode === "register" ? (
              <RegisterForm onSwitchToLogin={() => setMode("login")} />
            ) : (
              <RecoverForm onSwitchToLogin={() => setMode("login")} />
            )}
          </div>
        </div>
        {/* ===== Marca al pie de la página ===== */}
        <div className="flex items-end justify-between gap-4 pb-2 lg:justify-end lg:pr-3">
          <Link href="/" aria-label="Eden 3D, ir al inicio" className="text-2xl font-bold"><span className="text-[#4caf50]"></span></Link>
        </div>
      </div>
      </div>
    </div>
  );
}
