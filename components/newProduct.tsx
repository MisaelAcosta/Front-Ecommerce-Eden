"use client";

import "@/bones/registry";
import { useGetNewProducts } from "@/api/useGetNewProduct";
import {
  buildFeaturedProductCardData,
  FeaturedProductCard,
} from "@/components/featured-products";
import { useNavigationTransition } from "@/components/navigation-transition-provider";
import { ProductCardSkeleton } from "@/components/skeleton-product";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { fadeUp } from "@/lib/fade-up";
import { Skeleton as BoneyardSkeleton } from "boneyard-js/react";
import { motion } from "motion/react";

const captureProducts = Array.from({ length: 4 }, (_, index) =>
  buildFeaturedProductCardData({
    id: -(index + 1),
    productName: "PRODUCTO NUEVO",
    slug: "",
    active: true,
    isFeatured: false,
    newProduct: true,
    price: 14990,
    images: [{ id: index, url: "/frog.png" }],
  })
);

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
        <BoneyardSkeleton
          name="home-new-products"
          loading={loading}
          className={loading ? "min-h-[331px] sm:min-h-[405px] lg:min-h-[345px]" : undefined}
          select="viewport"
          color="rgba(0,0,0,0.08)"
          fixture={
            <Carousel>
              <CarouselContent className="ml-1 md:-ml-4">
                {captureProducts.map((product) => (
                  <FeaturedProductCard key={product.id} product={product} onOpenProduct={() => {}} />
                ))}
              </CarouselContent>
              <CarouselPrevious className="border-0 bg-transparent shadow-none hover:bg-transparent" />
              <CarouselNext className="hidden border-0 bg-transparent shadow-none hover:bg-transparent sm:flex" />
            </Carousel>
          }
          fallback={
            <Carousel>
              <CarouselContent className="ml-1 md:-ml-4">
                {Array.from({ length: 4 }, (_, index) => (
                  <CarouselItem key={index} className="basis-[76%] px-1 sm:basis-1/3 md:px-3 lg:basis-1/4">
                    <ProductCardSkeleton />
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
          }
        >
          <Carousel>
            <CarouselContent className="ml-1 md:-ml-4">
              {products.map((product) => (
                <FeaturedProductCard key={product.id} product={product} onOpenProduct={handleOpenProduct} />
              ))}
            </CarouselContent>
            <CarouselPrevious className="border-0 bg-transparent shadow-none hover:bg-transparent" />
            <CarouselNext className="hidden border-0 bg-transparent shadow-none hover:bg-transparent sm:flex" />
          </Carousel>
        </BoneyardSkeleton>
      </motion.div>
    </section>
  );
};

export default NewProducts;
