"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { SubscriptionForm } from "@/components/subscription-form";
import { ScrollTextReveal } from "@/components/animation_page/scroll-text-reveal";
import entrance from "@/components/animation_page/content-entrance.module.css";

export default function Subscriptions() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [hasBeenNear, setHasBeenNear] = useState(false);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const updateMotion = () => setMotionAllowed(media.matches);
    updateMotion();
    media.addEventListener("change", updateMotion);
    return () => media.removeEventListener("change", updateMotion);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (!("IntersectionObserver" in window)) {
      setNearViewport(true);
      setHasBeenNear(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setNearViewport(entry.isIntersecting);
      if (entry.isIntersecting) setHasBeenNear(true);
    }, { rootMargin: "400px 0px" });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updatePlayback = () => {
      const video = videoRef.current;
      if (!video) return;
      if (nearViewport && motionAllowed && !document.hidden) {
        void video.play().catch(() => {});
      } else {
        video.pause();
      }
    };
    updatePlayback();
    document.addEventListener("visibilitychange", updatePlayback);
    return () => document.removeEventListener("visibilitychange", updatePlayback);
  }, [hasBeenNear, motionAllowed, nearViewport]);

  return (
    /* ================================================================
       SUSCRIPCIONES: CONTENEDOR EXTERNO
       `max-w-[1350px]` alinea esta banda con las demas secciones de Inicio.
       Ajustar `px` cambia solo los margenes laterales fuera de la imagen.
       ================================================================ */
    <section ref={sectionRef} className="mx-auto max-w-[1350px] px-3 py-10 sm:py-14 lg:px-8 2xl:px-0">
      {/* ==============================================================
          SUSCRIPCIONES: VIDEO DE FONDO
          La proporcion panoramica se mantiene en escritorio.
          En movil, la altura minima reserva aire vertical
          para que el titulo, la descripcion y el formulario no se encimen.
         ============================================================== */}
      <div
        className="
          relative min-h-[460px] overflow-hidden rounded-[15px] bg-[#1B2C1C]
          sm:min-h-[330px]
          lg:min-h-0 lg:aspect-[3.3/1]
        "
      >
        <Image
          src="/suscripcion-poster.webp"
          alt=""
          fill
          unoptimized
          sizes="(min-width: 1350px) 1350px, 100vw"
          className={`${entrance.image} absolute inset-0 size-full object-cover object-center`}
        />
        {/* El video solo se carga cerca de la sección y se pausa cuando queda lejos. */}
        {hasBeenNear && motionAllowed && !videoFailed && <video
          ref={videoRef}
          aria-hidden="true"
          muted
          loop
          playsInline
          preload="metadata"
          onLoadedMetadata={(event) => { event.currentTarget.playbackRate = 0.85; }}
          onLoadStart={() => setVideoReady(false)}
          onLoadedData={() => setVideoReady(true)}
          onError={() => setVideoFailed(true)}
          className={`absolute inset-0 size-full object-cover object-center ${videoReady ? "" : "opacity-0"}`}
        >
          <source src="/suscripcion.webm" type="video/webm" />
        </video>}

        {/* CAPA DE CONTRASTE: `bg-black/30` oscurece el video sin ocultarlo. */}
        <div aria-hidden="true" className="absolute inset-0 bg-black/30" />

        {/* ============================================================
            CONTENIDO CENTRAL: TITULO Y FORMULARIO
            Este grupo esta centrado sobre el video. `mt-4` controla la
            separacion entre [SUSCRIBETE] y el rectangulo para el correo.
           ============================================================ */}
        <div
          className="
            absolute inset-0 z-10 flex flex-col items-center justify-center
            px-5
          "
        >
          {/* TITULO CENTRAL: cambiar `text-4xl` ajusta su tamano en movil. */}
          <h2
            className={`
              text-center text-4xl font-semibold leading-none tracking-[-0.07em] text-white
              sm:text-5xl
            `}
          >
            <ScrollTextReveal text="Suscríbete" />
          </h2>
          <p className="mt-3 max-w-[390px] text-center text-base leading-snug tracking-[-0.07em] text-white">
            <ScrollTextReveal text="Recibe ofertas exclusivas, descuentos especiales y entérate antes que nadie de nuestras nuevas colecciones." />
          </p>

          {/* FORMULARIO: conserva el envio a /api/subscriptions y Strapi. */}
          <div className="mt-4 w-full max-w-[390px]">
            <SubscriptionForm variant="home" />
          </div>
        </div>
      </div>
    </section>
  );
}
