import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import styles from "./confirm.module.css";

export default function ConfirmPage() {
  return (
    <div className="flex min-h-[min(720px,85vh)] items-center bg-[#f6f6f4] px-6 pb-20 pt-36 sm:px-8 lg:px-12">
      <section className="mx-auto w-full max-w-[1350px]">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-green-100 text-green-700">
            <Check className={styles.check} size={25} strokeWidth={2.5} aria-hidden="true" />
          </div>
          <h1 className="mt-8 text-5xl font-semibold leading-[1.05] tracking-tight text-black sm:text-6xl">
            Bienvenido a Eden.
          </h1>
          <p className="mt-6 text-xl leading-8 text-black sm:text-2xl">
            Tu cuenta fue confirmada correctamente.
          </p>
          <p className="mx-auto mt-3 max-w-md text-base leading-7 text-neutral-600">
            Ya puedes iniciar sesión y seguir explorando nuestra tienda.
          </p>

          <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row">
            <Link
              href="/auth/login"
              className="inline-flex min-h-12 items-center justify-center gap-3 rounded-[5px] bg-black px-6 text-sm font-medium text-white transition-colors hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
            >
              Iniciar sesión <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              href="/category/todos-los-productos"
              className="inline-flex min-h-12 items-center justify-center rounded-[5px] border border-black/25 px-6 text-sm font-medium text-black transition-colors hover:border-black hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
            >
              Explorar catálogo
            </Link>
          </div>
          <Link href="/" className="mt-8 inline-flex min-h-11 items-center text-sm text-neutral-600 underline decoration-neutral-400 underline-offset-4 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black">
            Volver al inicio
          </Link>
        </div>
      </section>
    </div>
  );
}
