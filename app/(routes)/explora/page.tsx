import TerminosCondiciones from "./components/terminos-condiciones";
import SobreNosotros from "./components/sobre-nosostros";
import PoliticasPrivacidad from "./components/politicas-privacidad";

export default function Page() {
  return (
    <main className="bg-[#f6f6f4] text-black">
      <div className="mx-auto max-w-[1350px] px-6 pb-4 pt-32 sm:px-8 sm:pt-40 lg:px-10">
        <header className="pb-14 sm:pb-20">
          <h1 className="max-w-4xl text-5xl font-semibold leading-[1.02] tracking-tight sm:text-7xl">
            Conoce Eden
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-7 text-neutral-600">
            Nuestra historia y la información que necesitas para comprar con confianza.
          </p>
          <nav aria-label="Contenido de esta página" className="mt-8 flex flex-wrap gap-x-7 gap-y-1">
            {[
              ["Sobre nosotros", "#sobre-nosotros"],
              ["Términos y condiciones", "#terminos-condiciones"],
              ["Política de privacidad", "#politicas-privacidad"],
            ].map(([label, href]) => (
              <a key={href} href={href} className="inline-flex min-h-11 items-center text-sm font-medium underline decoration-black/30 underline-offset-4 hover:decoration-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black">
                {label}
              </a>
            ))}
          </nav>
        </header>
        <SobreNosotros />
        <TerminosCondiciones />
        <PoliticasPrivacidad />
      </div>
    </main>
  );
}
