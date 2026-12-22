"use client";

import { useGetFeaturedProducts } from "@/api/useGetFeaturedProducts";
import { useCategoryRecommended } from "@/api/getCategoryRecommend";
import { buildFeaturedProductCardData, FeaturedProductCard } from "@/components/featured-products";
import { useNavigationTransition } from "@/components/navigation-transition-provider";
import { ProductCardSkeleton } from "@/components/skeleton-product";
import { Carousel, CarouselContent, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import type { ProductType } from "@/types/product";

type RecommendedProps = {
  currentProductId: number;
  categorySlug: string;
};

export default function Recommended({ currentProductId, categorySlug }: RecommendedProps) {
  const { navigateWithTransition } = useNavigationTransition();
  const { result: featured, loading: loadingFeatured } = useGetFeaturedProducts();
  const { result: category, loading: loadingCategory } = useCategoryRecommended(categorySlug);
  const products: ProductType[] = [];

  for (const product of [
    ...(Array.isArray(category) ? category : []),
    ...(Array.isArray(featured) ? featured : []),
  ]) {
    if (product.id !== currentProductId && !products.some((existing) => existing.id === product.id)) {
      products.push(product);
    }
  }

  const loading = loadingFeatured || loadingCategory;
  if (!loading && products.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1350px] px-4 py-10 tracking-[-0.07em] sm:px-6 lg:px-8 2xl:px-0">
      <h2 className="mb-8 text-4xl font-medium leading-none text-black sm:mb-12 sm:text-5xl">
        Te puede interesar
      </h2>
      {loading ? (
        <div role="status" className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" aria-label="Cargando recomendaciones">
          {Array.from({ length: 4 }, (_, index) => <ProductCardSkeleton key={index} />)}
        </div>
      ) : (
        <Carousel>
          <CarouselContent className="-ml-1 md:-ml-3">
            {products.slice(0, 6).map((product) => (
              <FeaturedProductCard
                key={product.id}
                product={buildFeaturedProductCardData(product)}
                onOpenProduct={(slug) => { if (slug) navigateWithTransition(`/product/${slug}`); }}
              />
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-1" />
          <CarouselNext className="right-1" />
        </Carousel>
      )}
    </section>
  );
}
