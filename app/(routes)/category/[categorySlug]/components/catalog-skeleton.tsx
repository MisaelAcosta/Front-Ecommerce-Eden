import { Skeleton } from "@/components/skeleton";

const placeholder = "bg-gradient-to-r from-[#bdbdbd] to-[#d3d3d3] motion-reduce:!animate-none";

export function CatalogTitleSkeleton() {
  return (
    <div role="status" aria-label="Cargando catálogo" className="mb-12 flex justify-center lg:mb-20">
      <Skeleton aria-hidden="true" className={`h-12 w-48 rounded-[3px] sm:h-16 sm:w-72 lg:h-24 lg:w-[390px] ${placeholder}`} />
    </div>
  );
}

export function CatalogCategoriesSkeleton() {
  return (
    <div role="status" aria-label="Cargando categorías" className="flex flex-col gap-5 py-3">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} aria-hidden="true" className={`h-5 w-full rounded-[3px] ${placeholder}`} />
      ))}
    </div>
  );
}

export function CatalogToolbarSkeleton() {
  return (
    <div role="status" aria-label="Cargando información de productos" className="mb-5 flex min-h-11 items-center justify-between gap-4">
      <Skeleton aria-hidden="true" className={`h-5 w-36 rounded-[3px] ${placeholder}`} />
      <Skeleton aria-hidden="true" className={`h-5 w-40 rounded-[3px] ${placeholder}`} />
    </div>
  );
}

export function CatalogPaginationSkeleton() {
  return (
    <div role="status" aria-label="Cargando paginación" className="mt-7 flex items-center justify-between gap-4">
      <Skeleton aria-hidden="true" className={`h-4 w-24 rounded-[3px] ${placeholder}`} />
      <div aria-hidden="true" className="flex gap-1">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className={`size-11 rounded-[5px] ${placeholder}`} />
        ))}
      </div>
    </div>
  );
}
