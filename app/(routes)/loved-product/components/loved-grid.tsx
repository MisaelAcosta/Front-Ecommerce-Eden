"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import { useLoved } from "@/hooks/use-loved";
import { useNavigationTransition } from "@/components/navigation-transition-provider";
import { LovedButton } from "@/components/loved-button";
import { formatPrice } from "@/lib/formatPrice";
import { ProductCardSkeleton } from "@/components/skeleton-product";
import { Skeleton } from "@/components/skeleton";

function subscribeHydration(callback: () => void) {
  return useLoved.persist?.onFinishHydration(callback) ?? (() => {});
}

function isHydrated() {
  return useLoved.persist?.hasHydrated() ?? true;
}

function LovedGridSkeleton() {
  return (
    <section role="status" aria-label="Cargando favoritos">
      <div aria-hidden="true" className="mb-8 space-y-4 sm:mb-12">
        <Skeleton className="h-10 w-56 rounded-[3px] bg-gradient-to-r from-[#bdbdbd] to-[#d3d3d3] motion-reduce:!animate-none sm:h-14" />
        <Skeleton className="h-4 w-72 max-w-full rounded-[3px] bg-gradient-to-r from-[#bdbdbd] to-[#d3d3d3] motion-reduce:!animate-none" />
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => <ProductCardSkeleton key={index} />)}
      </div>
    </section>
  );
}

export default function LovedGrid() {
  const items = useLoved((state) => state.items);
  const hydrated = useSyncExternalStore(subscribeHydration, isHydrated, () => false);
  const { navigateWithTransition } = useNavigationTransition();

  if (!hydrated) return <LovedGridSkeleton />;

  if (items.length === 0) {
    return (
      <section className="flex min-h-[48vh] flex-col items-center justify-center text-center tracking-[-0.07em]">
        <h1 className="text-4xl font-medium leading-none text-black sm:text-6xl">Favoritos</h1>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-black/55">
          Aún no tienes productos guardados. Cuando marques un producto, aparecerá aquí.
        </p>
        <button type="button" onClick={() => navigateWithTransition("/")} className="mt-8 min-h-11 rounded-[5px] bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-black/85">
          Explorar productos
        </button>
      </section>
    );
  }

  return (
    <section className="tracking-[-0.07em]">
      <div className="mb-8 flex flex-col gap-2 sm:mb-12">
        <h1 className="text-4xl font-medium leading-none text-black sm:text-6xl">Favoritos</h1>
        <p className="max-w-xl text-sm text-black/55">Tus piezas guardadas para volver rápido cuando quieras comprar.</p>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {items.map((product) => (
          <article key={product.id} className="relative aspect-square overflow-hidden rounded-[5px] bg-[#eeeeee]">
            <button type="button" onClick={() => navigateWithTransition(`/product/${product.slug}`)} aria-label={`Ver ${product.title}`} className="absolute inset-0 w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-black">
              {product.imageUrl && <Image src={product.imageUrl} alt="" fill unoptimized sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw" className="object-contain p-3 lg:p-5" />}
            </button>
            <div className="absolute right-1 top-1 sm:right-2 sm:top-2">
              <LovedButton product={product} variant="bookmark" circularHover />
            </div>
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 text-sm leading-tight sm:bottom-4 sm:left-4 lg:text-base">
              <h2 className="truncate text-[#818181]">{product.title}</h2>
              <p className="text-black tabular-nums">{formatPrice(product.price)}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
