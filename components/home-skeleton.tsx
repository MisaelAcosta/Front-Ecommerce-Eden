import { ProductCardSkeleton } from "@/components/skeleton-product";
import { Skeleton } from "@/components/skeleton";
import { Diamond } from "@/components/diamond";

const placeholder = "bg-gradient-to-r from-[#bdbdbd] to-[#d3d3d3] motion-reduce:!animate-none";

// Cada sección conserva su espacio mientras recibe los datos de Strapi.
export function HomeHeroSkeleton() {
  return (
    <div role="status" aria-label="Cargando portada" className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#ededed]">
      <Skeleton aria-hidden="true" className={`h-full w-full rounded-none ${placeholder}`} />
      <Diamond aria-hidden="true" className="absolute size-12 text-[#454545] motion-reduce:[&_rect]:animate-none" />
    </div>
  );
}

export function HomeProductsSkeleton() {
  return (
    <div role="status" aria-label="Cargando productos" className="flex overflow-hidden">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="w-[76%] shrink-0 px-1 sm:w-1/2 lg:w-1/4">
          <ProductCardSkeleton />
        </div>
      ))}
    </div>
  );
}

export function HomePromotionsSkeleton() {
  return (
    <div role="status" aria-label="Cargando promociones" className="grid gap-8 md:grid-cols-2 lg:gap-3">
      {Array.from({ length: 2 }, (_, index) => (
        <div key={index} aria-hidden="true">
          <div className="relative aspect-[669/595] rounded-[5px] bg-[#ededed] lg:rounded-[10px]">
            <Skeleton className={`absolute left-5 top-5 h-10 w-24 rounded-[3px] ${placeholder}`} />
            <Skeleton className={`absolute bottom-4 right-4 size-10 rounded-full ${placeholder}`} />
          </div>
          <div className="mt-3 flex justify-between gap-4">
            <Skeleton className={`h-4 w-2/5 rounded-[2px] ${placeholder}`} />
            <div className="w-1/6 space-y-2">
              <Skeleton className={`h-4 w-full rounded-[2px] ${placeholder}`} />
              <Skeleton className={`h-4 w-full rounded-[2px] ${placeholder}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function HomeCategoriesSkeleton() {
  return (
    <div role="status" aria-label="Cargando categorías" className="flex flex-col gap-[10px] md:h-[495px] md:flex-row">
      {[0, 1, 2].map((index) => (
        <div key={index} aria-hidden="true" className={`relative overflow-hidden rounded-[10px] bg-[#ededed] ${index === 0 ? "h-[360px] md:h-full md:flex-[2.4]" : "h-24 md:h-full md:flex-1"}`}>
          <div className="absolute left-4 top-4 flex items-center gap-3 sm:left-6 sm:top-6">
            {index === 0 && <Skeleton className={`h-10 w-12 ${placeholder}`} />}
            <Skeleton className={`h-7 w-28 ${placeholder}`} />
          </div>
          {index === 0 && <Skeleton className={`absolute bottom-6 left-6 h-10 w-2/5 ${placeholder}`} />}
          <Skeleton className={`absolute bottom-4 right-4 size-11 ${placeholder}`} />
        </div>
      ))}
    </div>
  );
}

export function HomeSubscriptionSkeleton() {
  return (
    <div role="status" aria-label="Cargando suscripción" className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#ededed] px-5">
      <Skeleton aria-hidden="true" className={`h-10 w-52 ${placeholder}`} />
      <Skeleton aria-hidden="true" className={`h-4 w-full max-w-[390px] ${placeholder}`} />
      <Skeleton aria-hidden="true" className={`h-4 w-4/5 max-w-[320px] ${placeholder}`} />
      <Skeleton aria-hidden="true" className={`mt-2 h-12 w-full max-w-[390px] rounded-full ${placeholder}`} />
    </div>
  );
}
