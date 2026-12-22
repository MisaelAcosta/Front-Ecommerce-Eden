"use client";

import { useState } from "react";
import { SubscriptionForm } from "@/components/subscription-form";
import { HomeSubscriptionSkeleton } from "@/components/home-skeleton";

export default function Subscriptions() {
  const [videoReady, setVideoReady] = useState(false);
  return (
    /* ================================================================
       SUSCRIPCIONES: CONTENEDOR EXTERNO
       `max-w-[1350px]` alinea esta banda con las demas secciones de Inicio.
       Ajustar `px` cambia solo los margenes laterales fuera de la imagen.
       ================================================================ */
    <section className="mx-auto max-w-[1350px] px-3 py-10 sm:py-14 lg:px-8 2xl:px-0">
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
        {!videoReady && <HomeSubscriptionSkeleton />}
        {/* VIDEO DE FONDO: se adapta al contenedor tanto en móvil como en escritorio. */}
        <video
          aria-hidden="true"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onLoadedData={() => setVideoReady(true)}
          onError={() => setVideoReady(true)}
          poster="/suscripcion_gmail.png"
          className="absolute inset-0 size-full object-cover object-center"
        >
          <source src="/suscripcion.webm" type="video/webm" />
        </video>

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
            Suscríbete
          </h2>
          <p className="mt-3 max-w-[390px] text-center text-base leading-snug tracking-[-0.07em] text-white">
            Recibe ofertas exclusivas, descuentos especiales y entérate antes
            que nadie de nuestras nuevas colecciones.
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
