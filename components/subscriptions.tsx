import Image from "next/image";
import { SubscriptionForm } from "@/components/subscription-form";

export default function Subscriptions() {
  return (
    /* ================================================================
       SUSCRIPCIONES: CONTENEDOR EXTERNO
       `max-w-[1350px]` alinea esta banda con las demas secciones de Inicio.
       Ajustar `px` cambia solo los margenes laterales fuera de la imagen.
       ================================================================ */
    <section className="mx-auto max-w-[1350px] px-3 py-10 lg:px-8 2xl:px-0">
      {/* ==============================================================
          SUSCRIPCIONES: IMAGEN DE FONDO
          `aspect-[3.7/1]` conserva la proporcion de suscripcion_gmail.png
          en escritorio. En movil, `min-h-[360px]` reserva aire vertical
          para que el titulo, la descripcion y el formulario no se encimen.
         ============================================================== */}
      <div
        className="
          relative min-h-[460px] overflow-hidden rounded-[15px] bg-[#1B2C1C]
          sm:min-h-[330px]
          lg:min-h-0 lg:aspect-[3.3/1]
        "
      >
        {/*
          IMAGEN MOVIL: version vertical de la escena. Se usa antes de `lg`
          para mostrar el fantasma completo y mantener espacio oscuro al centro.
        */}
        <Image
          src="/movil.png"
          alt=""
          fill
          sizes="(max-width: 1023px) 100vw, 0px"
          className="object-cover object-center  lg:hidden"
        />

        {/*
          IMAGEN ESCRITORIO: conserva la composicion panoramica original.
          `lg:block` la activa desde 1024px en adelante.
        */}
        <Image
          src="/suscripcion_gmail.png"
          alt=""
          fill
          sizes="(min-width: 1024px) 1350px, 0px"
          className="hidden object-cover object-center  lg:block"
        />

        {/* CAPA DE CONTRASTE: `bg-black/30` oscurece la imagen sin ocultarla. */}
        <div aria-hidden="true" className="absolute inset-0 bg-black/30" />

        {/* ============================================================
            CONTENIDO CENTRAL: TITULO Y FORMULARIO
            Este grupo esta centrado sobre la imagen. `gap-4` controla la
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
