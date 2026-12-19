import { ProductCardSkeleton } from "@/components/skeleton-product";
import { Skeleton } from "@/components/ui/skeleton";

// Cada sección conserva su espacio mientras recibe los datos de Strapi.
export function HomeHeroSkeleton() {
  return (
    <div role="status" aria-label="Cargando portada" className="relative h-full w-full overflow-hidden bg-[#e9e9e9]">
      <div aria-hidden="true" className="absolute bottom-20 left-5 right-5 space-y-3 md:left-15">
        <Skeleton className="h-9 w-3/4 max-w-lg bg-black/10 sm:h-12" />
        <Skeleton className="h-4 w-2/3 max-w-md bg-black/10" />
      </div>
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
        <div key={index} aria-hidden="true" className="space-y-3">
          <Skeleton className="aspect-[669/595] w-full rounded-[5px] bg-black/8 lg:rounded-[10px]" />
          <Skeleton className="h-5 w-3/4 bg-black/8" />
          <Skeleton className="h-4 w-1/3 bg-black/8" />
        </div>
      ))}
    </div>
  );
}
