"use client";

import "@/bones/registry";
import { useGetFeaturedProducts } from "@/api/useGetFeaturedProducts";
import { useEffect, useRef, useState, type RefObject } from "react";
import { ShoppingCart, X } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { VariantType } from "@/types/variant";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./ui/carousel";
import type { ResponseType } from "@/types/response";
import type { ProductType } from "@/types/product";
import type { PromotionType } from "@/types/promotion";
import { Card, CardContent } from "./ui/card";
import { formatPrice } from "@/lib/formatPrice";
import { LovedButton } from "./loved-button";
import { toAbsUrl } from "@/lib/media";
import Image from "next/image";
import { motion } from "motion/react";
import { fadeUp } from "@/lib/fade-up";
import { ProductCardSkeleton } from "@/components/skeleton-product";
import { useNavigationTransition } from "@/components/navigation-transition-provider";
import { Skeleton as BoneyardSkeleton } from "boneyard-js/react";

type ProductImage = {
  url?: string | null;
};

type StrapiImageWrapper = {
  attributes?: ProductImage | null;
};

type StrapiRelationArray<T> = {
  data?: T[] | null;
};

type StrapiRelationSingle<T> = {
  data?: T | null;
};

type PromotionLike = PromotionType & {
  value?: number | string | null;
};

type PromotionStrapiItem = {
  id?: number;
  attributes?: PromotionLike;
} & PromotionLike;

type ProductAttrs = {
  productName?: string | null;
  productName2?: string | null;
  variant?: string | null;
  slug?: string | null;
  price?: number | string | null;
  images?: ProductImage[] | StrapiRelationArray<StrapiImageWrapper> | null;
  promotions?:
    | PromotionType[]
    | StrapiRelationArray<PromotionStrapiItem>
    | StrapiRelationSingle<PromotionStrapiItem>
    | null;
};

type ProductWithAttributes = ProductType & {
  id: number;
  attributes?: ProductAttrs;
} & ProductAttrs;

export type FeaturedProductCardData = {
  id: number;
  displayName: string;
  secondaryName: string;
  productSlug: string;
  basePrice: number;
  finalPrice: number;
  hasDiscount: boolean;
  image1: string | null;
  image2: string | null;
  promotions: PromotionType[];
};

const featuredCaptureProducts: FeaturedProductCardData[] = Array.from(
  { length: 4 },
  (_, index) => ({
    id: -(index + 1),
    displayName: "PRODUCTO DESTACADO",
    secondaryName: "",
    productSlug: "",
    basePrice: 14990,
    finalPrice: 14990,
    hasDiscount: false,
    image1: "/frog.png",
    image2: null,
    promotions: [],
  })
);

// Promotion helpers used to decide the final visible price.
function isPromoActive(p: PromotionType, now = new Date()) {
  if (!p?.active) return false;

  const start = p.startAt ? new Date(p.startAt) : null;
  const end = p.endAt ? new Date(p.endAt) : null;

  if (start && now < start) return false;
  if (end && now > end) return false;

  return true;
}

function applyPromo(basePrice: number, promo: PromotionType | null) {
  if (!promo) return basePrice;

  const promoValue = promo as PromotionLike;
  const val = Number(promoValue.value || 0);
  let discount = 0;

  if (val <= 1) {
    discount = basePrice * val;
  } else if (val <= 100) {
    discount = basePrice * (val / 100);
  } else {
    discount = val;
  }

  return Math.max(0, Math.round(basePrice - discount));
}

function pickBestPromo(basePrice: number, promos?: PromotionType[] | null) {
  if (!promos || promos.length === 0) return null;

  const actives = promos.filter((p) => isPromoActive(p));
  if (actives.length === 0) return null;

  let best: { promo: PromotionType; finalPrice: number } | null = null;

  for (const p of actives) {
    const fp = applyPromo(basePrice, p);

    if (!best || fp < best.finalPrice) {
      best = { promo: p, finalPrice: fp };
    }
  }

  return best ? best.promo : null;
}

// Normalize Strapi promotion payloads into a flat array the UI can consume.
function normalizePromotionItem(x: PromotionStrapiItem): PromotionType {
  const source = x?.attributes ?? x;
  const { id: sourceId, ...rest } = source;

  return {
    ...rest,
    id: x?.id ?? sourceId,
  } as PromotionType;
}

function normalizePromotions(
  input:
    | PromotionType[]
    | StrapiRelationArray<PromotionStrapiItem>
    | StrapiRelationSingle<PromotionStrapiItem>
    | null
    | undefined
): PromotionType[] {
  if (!input) return [];

  if (Array.isArray(input)) {
    return input as PromotionType[];
  }

  if ("data" in input && Array.isArray(input.data)) {
    return input.data.map(normalizePromotionItem);
  }

  if (
    "data" in input &&
    input.data &&
    !Array.isArray(input.data) &&
    typeof input.data === "object"
  ) {
    return [normalizePromotionItem(input.data)];
  }

  return [];
}

// Resolve product images regardless of whether Strapi returns raw arrays or relations.
function getImagesArray(attrs: ProductAttrs): ProductImage[] {
  if (Array.isArray(attrs.images)) {
    return attrs.images;
  }

  if (attrs.images && "data" in attrs.images && Array.isArray(attrs.images.data)) {
    return attrs.images.data
      .map((i: StrapiImageWrapper) => i.attributes)
      .filter((img): img is ProductImage => Boolean(img));
  }

  return [];
}

// Convert the raw product payload into the shape used by the card UI.
export function buildFeaturedProductCardData(product: ProductType): FeaturedProductCardData {
  const raw = product as ProductWithAttributes;
  const attrs: ProductAttrs = raw.attributes ?? raw;
  const imagesArray = getImagesArray(attrs);
  const image1 = toAbsUrl(imagesArray[0]?.url ?? null);
  const image2 = toAbsUrl(imagesArray[1]?.url ?? null);
  const displayName = attrs.productName ?? "Producto sin nombre";
  const secondaryName = attrs.productName2 ?? attrs.variant ?? "";
  const productSlug = attrs.slug ?? "";
  const basePrice = Number(attrs.price ?? 0);
  const promos = normalizePromotions(attrs.promotions);
  const appliedPromo = pickBestPromo(basePrice, promos);
  const finalPrice = appliedPromo
    ? applyPromo(basePrice, appliedPromo)
    : basePrice;

  return {
    id: raw.id,
    displayName,
    secondaryName,
    productSlug,
    basePrice,
    finalPrice,
    hasDiscount: appliedPromo !== null && finalPrice < basePrice,
    image1,
    image2,
    promotions: promos,
  };
}

export function QuickAddToCart({ product, cardRef, className }: { product: FeaturedProductCardData; cardRef: RefObject<HTMLDivElement | null>; className?: string }) {
  const [open, setOpen] = useState(false);
  const [variants, setVariants] = useState<VariantType[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [status, setStatus] = useState<"ready" | "error">("ready");
  const [loading, setLoading] = useState(false);
  const requestRef = useRef<AbortController | null>(null);
  const addItem = useCart((state) => state.addItem);

  useEffect(() => () => requestRef.current?.abort(), []);

  const addVariant = (variant: VariantType) => {
    const basePrice = Number(variant.price ?? product.basePrice);
    const promotion =
      pickBestPromo(basePrice, variant.promotions) ??
      pickBestPromo(basePrice, product.promotions);
    const image = Array.isArray(variant.image) ? variant.image[0] : variant.image;

    addItem({
      kind: "product",
      productId: product.id,
      productSlug: product.productSlug,
      variantId: variant.id,
      variantName: variant.variantName,
      imageUrl: toAbsUrl(image?.url) ?? product.image1 ?? "/no-image.png",
      sku: variant.sku ?? null,
      unitPrice: promotion ? applyPromo(basePrice, promotion) : basePrice,
      qty: 1,
    });
    setOpen(false);
  };

  const handleOpen = async () => {
    if (loading) return;
    const controller = new AbortController();
    requestRef.current = controller;
    setLoading(true);
    setSelectedId(null);
    try {
        const base = process.env.NEXT_PUBLIC_BACKEND_URL;
        const url = `${base}/api/variants?filters[product][slug][$eq]=${encodeURIComponent(product.productSlug)}&populate[0]=image&populate[1]=promotions&populate[2]=product`;
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error("No se pudieron cargar las variantes");
        const json = await response.json();
        if (!Array.isArray(json.data)) throw new Error("Respuesta de variantes inválida");
        if (controller.signal.aborted) return;
        const available = json.data.filter((variant: VariantType) => variant.active);
        if (available.length === 1) {
          addVariant(available[0]);
          return;
        }
        setVariants(available);
        setStatus("ready");
        setOpen(true);
      } catch {
        if (!controller.signal.aborted) {
          setStatus("error");
          setOpen(true);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
  };

  const selected = variants.find((variant) => variant.id === selectedId);
  const handleAdd = () => {
    if (selected) addVariant(selected);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor virtualRef={cardRef as RefObject<HTMLDivElement>} />
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={!product.productSlug || loading}
          aria-label={loading ? `Cargando variantes de ${product.displayName}` : `Agregar ${product.displayName} al carrito`}
          onClick={(event) => {
            event.preventDefault();
            if (open) setOpen(false);
            else void handleOpen();
          }}
          className={className ?? "absolute bottom-2 right-1 z-20 flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed sm:bottom-3 sm:right-2"}
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white">
            <ShoppingCart size={18} strokeWidth={1.5} aria-hidden="true" className="text-black" />
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        side="bottom"
        sideOffset={8}
        aria-label={`Selecciona una variante de ${product.displayName}`}
        className="w-[var(--radix-popover-trigger-width)] max-w-[calc(100vw-24px)] rounded-[5px] border-0 bg-[rgba(236,236,236,0.94)] p-3 text-black shadow-md backdrop-blur-[4.6px] sm:p-[15px]"
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-base leading-[21px] tracking-[-0.07em]">Selecciona el producto</p>
          <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar selector de variantes" className="-mr-2 -mt-2 flex h-9 w-9 items-center justify-center rounded focus-visible:outline-2 focus-visible:outline-black">
            <X size={18} />
          </button>
        </div>
        {status === "error" && <p role="alert" className="mt-2 text-sm">No se pudieron cargar las variantes. Cierra y vuelve a intentarlo.</p>}
        {status === "ready" && variants.length === 0 && <p className="mt-2 text-sm">Este producto no tiene variantes disponibles.</p>}
        {status === "ready" && variants.length > 0 && (
          <div className="mt-2 flex flex-wrap items-end gap-3">
            <div role="group" aria-label="Variantes disponibles" className="flex min-w-0 flex-1 flex-wrap gap-3">
              {variants.map((variant) => {
                const image = Array.isArray(variant.image) ? variant.image[0] : variant.image;
                const imageUrl = toAbsUrl(image?.url);
                return (
                  <button
                    key={variant.id}
                    type="button"
                    aria-pressed={selectedId === variant.id}
                    onClick={() => setSelectedId(variant.id)}
                    className="flex w-12 flex-col items-center text-center text-[11px] leading-4 tracking-[-0.07em] focus-visible:outline-2 focus-visible:outline-black"
                  >
                    <span className={`relative block h-[42px] w-10 overflow-hidden rounded-[5px] bg-[#d9d9d9] ${selectedId === variant.id ? "border border-black" : ""}`}>
                      {imageUrl && <Image src={imageUrl} alt="" fill unoptimized className="object-contain" />}
                    </span>
                    <span className="w-full break-words">{variant.variantName}</span>
                  </button>
                );
              })}
            </div>
            <button type="button" onClick={handleAdd} disabled={!selected} className="ml-auto min-h-11 rounded-[5px] bg-black px-4 text-sm tracking-[-0.07em] text-white disabled:cursor-not-allowed disabled:opacity-40 sm:text-base">
              Agregar
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

// Product card renderer used by the carousel to keep the main section compact.
export function FeaturedProductCard({
  product,
  onOpenProduct,
  grid = false,
}: {
  product: FeaturedProductCardData;
  onOpenProduct: (slug: string) => void;
  grid?: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const Wrapper = grid ? "div" : CarouselItem;
  const {
    id,
    displayName,
    secondaryName,
    productSlug,
    basePrice,
    finalPrice,
    hasDiscount,
    image1,
    image2,
  } = product;
  // ANCHO MOVIL DEL RIEL: cambia `basis-[76%]` para agrandar o achicar cada tarjeta de Top Ventas.
  return (
    <Wrapper
      key={id}
      className={grid ? "min-w-0 p-0" : "basis-[76%] sm:basis-1/3 lg:basis-1/4 px-1 md:px-3"}
    >
      <Card
        ref={cardRef}
        className={`
          group relative ${grid ? "" : "my-4"} aspect-square w-full overflow-hidden
          rounded-[5px] border-none bg-[#eeeeee] p-0 shadow-none
        `}
      >
        {hasDiscount && (
          <div
            className="
              absolute left-4 top-4 z-10
              rounded-full px-3 py-1
              text-[11px] font-black tracking-wide
              bg-green-500 text-white
            "
          >
            OFERTA
          </div>
        )}

        <CardContent className="relative h-full p-0">
          <div className="relative h-full w-full overflow-hidden">
            <button
              type="button"
              aria-label={`Ver ${displayName}`}
              onClick={() => onOpenProduct(productSlug)}
              className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-black"
            />
            <div className="absolute right-1 top-1 z-20 sm:right-2 sm:top-2">
              <LovedButton
                variant="bookmark"
                product={{
                  id,
                  title: displayName,
                  secondaryName,
                  price: basePrice,
                  slug: productSlug,
                  imageUrl: image1,
                }}
              />
            </div>

            {image1 && (
              <Image
                src={image1}
                alt={displayName}
                fill
                unoptimized
                className={`
                  object-contain p-3 lg:p-5
                  transition-opacity duration-700 ease-out
                  opacity-100 ${image2 ? "group-hover:opacity-0" : ""}
                `}
              />
            )}

            {image2 && (
              <Image
                src={image2}
                alt={displayName}
                fill
                unoptimized
                className={`
                  absolute inset-0
                  object-contain p-3 lg:p-5
                  transition-opacity duration-700 ease-out
                  opacity-0 group-hover:opacity-100
                `}
              />
            )}

            {!image1 && (
              <span className="text-sm text-muted-foreground">Sin imagen</span>
            )}

            <div className="pointer-events-none absolute bottom-3 left-3 right-14 z-10 text-left text-sm font-normal tracking-[-0.07em] sm:bottom-4 sm:left-4 sm:right-16 lg:text-base">
            <h3 className="truncate leading-snug text-[#818181]">
              {displayName}
            </h3>
            {hasDiscount ? (
              <div className="flex flex-wrap items-baseline gap-x-2 leading-tight">
                <p className="text-[#030616] tabular-nums">
                  {formatPrice(finalPrice)}
                </p>
                <p className="text-xs text-black/40 line-through">{formatPrice(basePrice)}</p>
              </div>
            ) : (
              <p className="leading-tight text-[#030616] tabular-nums">
                {formatPrice(basePrice)}
              </p>
            )}
            </div>
            <QuickAddToCart product={product} cardRef={cardRef} />
          </div>
        </CardContent>
      </Card>
    </Wrapper>
  );
}

const FeaturedProducts = () => {
  const { result, loading }: ResponseType = useGetFeaturedProducts();
  const { navigateWithTransition } = useNavigationTransition();
  const featuredProducts = Array.isArray(result)
    ? result.map(buildFeaturedProductCardData)
    : [];

  // Keep navigation logic in one place instead of repeating it in the JSX.
  const handleOpenProduct = (slug: string) => {
    if (!slug) return;
    navigateWithTransition(`/product/${slug}`);
  };

  // RITMO VERTICAL DE INICIO: py-10 movil y sm:py-14 en pantallas grandes.
  return (
    <section className="mx-auto max-w-[1350px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 2xl:px-0">
      <div>
        <motion.h3
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          custom={0}
          className="text-2xl font-semibold tracking-[-0.07em] text-[#030616]
          pl-2
          lg:pl-0
          text-left mb-2
          sm:text-5xl sm:leading-[40px] sm:mb-4"
        >
          Top ventas
        </motion.h3>

      </div>

      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        custom={0.2}
      >
        <BoneyardSkeleton
          name="home-top-ventas"
          loading={loading}
          className={loading ? "min-h-[331px] sm:min-h-[405px] lg:min-h-[345px]" : undefined}
          select="viewport"
          color="rgba(0,0,0,0.08)"
          fixture={
            <Carousel>
              <CarouselContent className="ml-1 md:-ml-4">
                {featuredCaptureProducts.map((product) => (
                  <FeaturedProductCard
                    key={product.id}
                    product={product}
                    onOpenProduct={() => {}}
                  />
                ))}
              </CarouselContent>
              <CarouselPrevious className="border-0 bg-transparent shadow-none hover:bg-transparent" />
              <CarouselNext className="hidden border-0 bg-transparent shadow-none hover:bg-transparent sm:flex" />
            </Carousel>
          }
          fallback={
            <Carousel>
              <CarouselContent className="ml-1 md:-ml-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <CarouselItem
                    key={`featured-product-skeleton-${index}`}
                    className="basis-[76%] px-1 sm:basis-1/2 md:px-1 lg:basis-1/4"
                  >
                    <ProductCardSkeleton />
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
          }
        >
          <Carousel>
            <CarouselContent className="ml-1 md:-ml-4">
              {featuredProducts.map((product) => (
                <FeaturedProductCard
                  key={product.id}
                  product={product}
                  onOpenProduct={handleOpenProduct}
                />
              ))}
            </CarouselContent>

            {/* CONTROLES DEL RIEL: sin borde ni fondo para no competir con las tarjetas. */}
            <CarouselPrevious className="border-0 bg-transparent shadow-none hover:bg-transparent" />
            <CarouselNext className="hidden border-0 bg-transparent shadow-none hover:bg-transparent sm:flex" />
          </Carousel>
        </BoneyardSkeleton>
      </motion.div>
    </section>
  );
};

export default FeaturedProducts;
