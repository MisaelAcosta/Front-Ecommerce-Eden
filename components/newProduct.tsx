"use client";

import { useGetNewProducts } from "@/api/useGetNewProduct";
import {
  buildFeaturedProductCardData,
  FeaturedProductCard,
} from "@/components/featured-products";
import { useNavigationTransition } from "@/components/navigation-transition-provider";
import { HomeProductsSkeleton } from "@/components/home-skeleton";
import {
  Carousel,
  CarouselContent,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { fadeUp } from "@/lib/fade-up";
import { motion } from "motion/react";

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
      <motion.h3
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.25 }}
        custom={0}
        className="mb-2 pl-2 text-left text-2xl font-semibold tracking-[-0.07em] text-[#030616] sm:mb-4 sm:text-5xl sm:leading-[40px] lg:pl-0"
      >
        Nuevos productos
      </motion.h3>

      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        custom={0.2}
      >
        {loading ? <HomeProductsSkeleton /> : (
          <Carousel>
            <CarouselContent className="ml-1 md:-ml-4">
              {products.map((product) => (
                <FeaturedProductCard key={product.id} product={product} onOpenProduct={handleOpenProduct} />
              ))}
            </CarouselContent>
            <CarouselPrevious className="border-0 bg-transparent shadow-none hover:bg-transparent" />
            <CarouselNext className="hidden border-0 bg-transparent shadow-none hover:bg-transparent sm:flex" />
          </Carousel>
        )}
      </motion.div>
    </section>
  );
};

export default NewProducts;
