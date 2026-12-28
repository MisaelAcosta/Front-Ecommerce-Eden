import type { ReactNode } from "react";

export function SeccionExplora({ id, title, intro, children }: { id: string; title: string; intro: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-black/15 py-14 sm:py-20 lg:py-24">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <div>
          <h2 className="max-w-md text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">{title}</h2>
          <p className="mt-5 max-w-sm text-base leading-7 text-neutral-600">{intro}</p>
        </div>
        <div className="max-w-2xl space-y-8 text-base leading-7 text-neutral-700">{children}</div>
      </div>
    </section>
  );
}

export function Apartado({ title, children }: { title: string; children: ReactNode }) {
  return <div><h3 className="mb-2 text-lg font-semibold text-black">{title}</h3><div className="space-y-3">{children}</div></div>;
}

export function CorreoContacto() {
  return <a className="font-medium text-black underline decoration-black/40 underline-offset-4 hover:decoration-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black" href="mailto:eden.estudio1@gmail.com">eden.estudio1@gmail.com</a>;
}
