"use client";

import { useGetNewProducts } from "@/api/useGetNewProduct";
import {
  buildFeaturedProductCardData,
  FeaturedProductCard,
} from "@/components/featured-products";
import { useNavigationTransition } from "@/components/navigation-transition-provider";
import { HomeProductsSkeleton } from "@/components/home-skeleton";
import { ScrollTextReveal } from "@/components/animation_page/scroll-text-reveal";
import { ScrollCardReveal } from "@/components/animation_page/scroll-card-reveal";
import {
  Carousel,
  CarouselContent,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const NewProducts = () => {
  const { result, loading } = useGetNewProducts();
  const { navigateWithTransition } = useNavigationTransition();
  const products = Array.isArray(result)
    ? result.map(buildFeaturedProductCardData)
    : [];

  const handleOpenProduct = (slug: string) => {
    if (slug) navigateWithTransition(`/product/${slug}`);
  };

  return (
    <section className="mx-auto max-w-[1350px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 2xl:px-0">
      <h3
        className="mb-2 pl-2 text-left text-2xl font-semibold tracking-[-0.07em] text-[#030616] sm:mb-4 sm:text-5xl sm:leading-[40px] lg:pl-0"
      >
        <ScrollTextReveal text="Nuevos productos" />
      </h3>

      <div>
        {loading ? <HomeProductsSkeleton /> : (
          <ScrollCardReveal staggered><Carousel>
            <CarouselContent className="ml-1 md:-ml-4">
              {products.map((product) => (
                <FeaturedProductCard key={product.id} product={product} onOpenProduct={handleOpenProduct} clipReveal />
              ))}
            </CarouselContent>
            <CarouselPrevious className="border-0 bg-transparent shadow-none hover:bg-transparent" />
            <CarouselNext className="hidden border-0 bg-transparent shadow-none hover:bg-transparent sm:flex" />
          </Carousel></ScrollCardReveal>
        )}
      </div>
    </section>
  );
};

export default NewProducts;
