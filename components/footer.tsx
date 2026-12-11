"use client";

import localFont from "next/font/local";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

const maratype = localFont({
  src: "./fonts/Maratype.otf",
});

const exploreLinks = [
  { label: "Catálogo", href: "/category/todos-los-productos" },
  { label: "Servicios", href: "/servicio" },
  { label: "Imprime", href: "/cotiza" },
  { label: "Sobre nosotros", href: "/explora#sobre-nosotros" },
];

const categoryLinks = [
  { label: "Libros", href: "/category/libros" },
  { label: "Soportes", href: "/category/soporte" },
  { label: "Geek", href: "/category/geek" },
];

const policyLinks = [
  { label: "Políticas de privacidad", href: "/explora#politicas-privacidad" },
  { label: "Términos y condiciones", href: "/explora#terminos-condiciones" },
];

export default function Footer() {
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  return (
    <footer className="overflow-hidden border-t border-white/20
     bg-[#111111] tracking-[-0.07em] text-white">
      <div className="w-full px-9 pb-10 pt-10 sm:px-29 lg:px-44 ">
        {/* Contenido superior */}
        <div
          className="grid grid-cols-2 gap-x-8 gap-y-11
          lg:grid-cols-3
          lg:items-start lg:gap-x-12 lg:pb-10"
        >
          <nav aria-label="Explora">
            <h2
              className="mb-4 text-[14px] text-white/55 lg:text-base"
            >
              Explora
            </h2>

            <ul
              className="space-y-3 text-base leading-[1.15]"
            >
              {exploreLinks.map((link) => (
                <li key={link.label}>
                  <div className="flex items-center gap-1">
                    <Link
                      className="text-[14px] transition-opacity hover:opacity-60 lg:text-base"
                      href={link.href}
                    >
                      {link.label}
                    </Link>
                    {link.href === "/category/todos-los-productos" && (
                      <button
                        type="button"
                        aria-label={categoriesOpen ? "Cerrar categorías" : "Mostrar categorías"}
                        aria-expanded={categoriesOpen}
                        aria-controls="footer-categories"
                        onClick={() => setCategoriesOpen((open) => !open)}
                        className="flex h-11 w-11 items-center justify-center rounded-md transition-colors hover:text-[#ADFE00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        <ChevronDown aria-hidden="true" size={16} className={`transition-transform motion-reduce:transition-none ${categoriesOpen ? "rotate-180" : ""}`} />
                      </button>
                    )}
                  </div>

                  {link.href === "/category/todos-los-productos" && (
                    <ul id="footer-categories" hidden={!categoriesOpen} className="mt-2 space-y-2 border-l border-white/20 pl-3 text-[11px] text-white/60 lg:text-xs">
                      {categoryLinks.map((category) => (
                        <li key={category.label}>
                          <Link
                            className="transition-colors hover:text-[#ADFE00]"
                            href={category.href}
                          >
                            {category.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Politicas">
            <h2
              className="mb-4 text-[14px] text-white/55 lg:text-base"
            >
              Políticas
            </h2>

            <ul
              className="space-y-3 text-base leading-[1.15]"
            >
              {policyLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    className="text-[14px] transition-opacity hover:opacity-60 lg:text-base"
                    href={link.href}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <address className="not-italic" aria-label="Contáctanos">
            <h2
              className="mb-4 text-[14px] text-white/55 lg:text-base"
            >
              Contáctanos
            </h2>

            <ul
              className="space-y-4 text-base leading-none"
            >
              <li>
                <a
                  className="transition-opacity hover:opacity-60 text-[14px] lg:text-base"
                  href="mailto:EdenCorreos@gmail.com"
                >
                  Email
                </a>
              </li>

              <li>
                <a
                  className="transition-opacity hover:opacity-60 text-[14px] lg:text-base"
                  href="tel:+56931107284"
                >
                  WhatsApp
                </a>
              </li>

              <li>
                <a
                  className="transition-opacity hover:opacity-60 text-[14px] lg:text-base"
                  href="https://www.instagram.com/eden.3d_/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Instagram
                </a>
              </li>
            </ul>
          </address>
        </div>

        {/* Texto gigante inferior */}
        <div className="relative mt-16">
          <p
            className="absolute right-0 top-[-22px] lg:top-[-55px]
            text-[10px] leading-none  text-[#ADFE00]/45
            sm:text-[11px] lg:text-base"
          >
            &copy; 2026 Eden. Todos los derechos reservados
          </p>

          <h1
            className={`${maratype.className}
            whitespace-nowrap text-center
            text-4xl
            lg:text-[clamp(4rem,10.5vw,12rem)]
            leading-[0.7]
            tracking-normal
            text-[#ADFE00]`}
          >
            EL FUTURO ESTA IMPRESO
          </h1>
        </div>
      </div>
    </footer>
  );
}
