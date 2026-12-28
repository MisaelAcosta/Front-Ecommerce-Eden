import Link from "next/link";
import { Instagram } from "lucide-react";

const primaryLinks = [
  { label: "Políticas de privacidad", href: "/explora#politicas-privacidad" },
  { label: "Términos y condiciones", href: "/explora#terminos-condiciones" },
  { label: "Sobre nosotros", href: "/explora#sobre-nosotros" },
];

const additionalLinks = [
  { label: "Catálogo", href: "/category/todos-los-productos" },
  { label: "Libros", href: "/category/libros" },
  { label: "Soportes", href: "/category/soporte" },
  { label: "Geek", href: "/category/geek" },
  { label: "Servicios", href: "/servicio" },
];

const footerLink = "inline-flex min-h-10 items-center text-sm leading-snug text-white/75 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

export default function Footer() {
  return (
    <footer className="bg-black text-white">
      <div className="mx-auto max-w-[1440px] px-6 pb-7 pt-9 sm:px-8 sm:pb-9 sm:pt-12 lg:px-12">
        <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(140px,180px)_minmax(150px,200px)_minmax(190px,220px)] lg:gap-8">
          <div className="col-span-2 flex flex-col items-start lg:col-span-1">
            <Link href="/" aria-label="Eden, ir al inicio" className="inline-block text-[clamp(5rem,10vw,9rem)] font-black leading-[0.8] tracking-[-0.1em] text-white focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-white">
              Eden
            </Link>
            <a
              href="https://www.instagram.com/eden.3d_/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram de Eden (se abre en una nueva pestaña)"
              className="mt-10 inline-flex size-11 items-center justify-center rounded-full bg-[#1b1b1b] text-white transition-colors hover:bg-[#333] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:mt-auto"
            >
              <Instagram size={20} strokeWidth={1.8} aria-hidden="true" />
            </a>
          </div>

          <nav aria-label="Explora">
            <h2 className="mb-2 text-base font-medium">Explora</h2>
            <ul>
              {primaryLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={footerLink}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Tienda">
            <h2 className="mb-2 text-base font-medium">Tienda</h2>
            <ul>
              {additionalLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={footerLink}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <address className="not-italic">
            <h2 className="mb-2 text-base font-medium">Contacto</h2>
            <a href="mailto:eden.estudio1@gmail.com" className={`${footerLink} break-all`}>
              eden.estudio1@gmail.com
            </a>
          </address>
        </div>

        <p className="mt-10 text-xs leading-relaxed text-white/55 md:mt-4 md:text-right">
          © 2026 Eden. Todos los derechos reservados
        </p>
      </div>
    </footer>
  );
}
