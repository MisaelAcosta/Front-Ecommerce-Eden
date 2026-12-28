import Link from "next/link";
import { SeccionExplora } from "./contenido-explora";

export default function SobreNosotros() {
  return (
    <SeccionExplora id="sobre-nosotros" title="Sobre nosotros" intro="Ideas que toman forma, capa a capa.">
      <p className="text-xl leading-8 text-black sm:text-2xl sm:leading-9">En Eden 3D creamos objetos mediante impresión 3D, combinando diseño, creatividad y funcionalidad.</p>
      <p>Nos inspiran la cultura geek, el diseño y las soluciones para el día a día. En nuestro catálogo encontrarás piezas decorativas, soportes y otros productos pensados para acompañar tus espacios e intereses.</p>
      <p>También exploramos proyectos personalizados: si tienes una idea, conversemos sobre sus posibilidades de fabricación.</p>
      <Link href="/category/todos-los-productos" className="inline-flex min-h-11 items-center border-b border-black font-medium text-black transition-opacity hover:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black">Explorar el catálogo <span aria-hidden="true" className="ml-3">↗</span></Link>
    </SeccionExplora>
  );
}
