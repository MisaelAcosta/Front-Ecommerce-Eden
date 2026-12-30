"use client";

import { useGetFeaturedProducts } from "@/api/useGetFeaturedProducts";
import { useEffect, useRef, useState } from "react";
import { Check, ShoppingCart, X } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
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
import { canOptimizeCloudinaryImage, cloudinaryImageLoader, toAbsUrl } from "@/lib/media";
import Image from "next/image";
import { HomeProductsSkeleton } from "@/components/home-skeleton";
import { useNavigationTransition } from "@/components/navigation-transition-provider";
import { productCategoryName } from "@/lib/cart-product-details";
import hoverStyles from "./product-card-hover.module.css";
import { setCircularHoverOrigin } from "./circular-hover-origin";
import { useCircularTouchFeedback } from "./use-circular-touch-feedback";
import { ScrollTextReveal } from "@/components/animation_page/scroll-text-reveal";
import { ScrollCardReveal } from "@/components/animation_page/scroll-card-reveal";
import { SymmetricWave } from "@/components/symmetric-wave";
import { openCartSummary } from "@/lib/cart-summary-events";
import { Skeleton } from "@/components/skeleton";
import dialogStyles from "./quick-add-dialog.module.css";
import entrance from "./animation_page/content-entrance.module.css";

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
  category?: unknown;
  sub_category?: unknown;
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
  productSubtitle?: string | null;
  categoryName?: string | null;
  productSlug: string;
  basePrice: number;
  finalPrice: number;
  hasDiscount: boolean;
  image1: string | null;
  image2: string | null;
  promotions: PromotionType[];
};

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
    productSubtitle: attrs.productName2 ?? null,
    categoryName: productCategoryName(attrs.sub_category) ?? productCategoryName(attrs.category),
    productSlug,
    basePrice,
    finalPrice,
    hasDiscount: appliedPromo !== null && finalPrice < basePrice,
    image1,
    image2,
    promotions: promos,
  };
}

export function QuickAddToCart({ product, className, circularHover = false }: { product: FeaturedProductCardData; className?: string; circularHover?: boolean }) {
  const [open, setOpen] = useState(false);
  const [variants, setVariants] = useState<VariantType[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [status, setStatus] = useState<"loading-variants" | "ready" | "error" | "adding" | "success">("loading-variants");
  const requestRef = useRef<AbortController | null>(null);
  const successTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const addingRef = useRef(false);
  const addItem = useCart((state) => state.addItem);
  const touchFeedback = useCircularTouchFeedback(circularHover);

  useEffect(() => () => {
    requestRef.current?.abort();
    if (successTimerRef.current) clearTimeout(successTimerRef.current);
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
  }, []);

  const addVariant = (variant: VariantType) => {
    if (addingRef.current) return;
    addingRef.current = true;
    setStatus("adding");
    const basePrice = Number(variant.price ?? product.basePrice);
    const promotion =
      pickBestPromo(basePrice, variant.promotions) ??
      pickBestPromo(basePrice, product.promotions);
    const image = Array.isArray(variant.image) ? variant.image[0] : variant.image;

    try {
      addItem({
      kind: "product",
      productId: product.id,
      productSlug: product.productSlug,
      variantId: variant.id,
      variantName: variant.variantName,
      productName: product.displayName,
      productSubtitle: product.productSubtitle,
      categoryName: product.categoryName,
      imageUrl: toAbsUrl(image?.url) ?? product.image1 ?? "/no-image.png",
      sku: variant.sku ?? null,
      unitPrice: promotion ? applyPromo(basePrice, promotion) : basePrice,
        qty: 1,
      }, { notify: false });
      // El carrito local ya se actualizó; dejamos visible brevemente la confirmación.
      successTimerRef.current = setTimeout(() => {
        setStatus("success");
        successTimerRef.current = setTimeout(() => {
          setOpen(false);
          addingRef.current = false;
          successTimerRef.current = setTimeout(() => {
            successTimerRef.current = null;
            openCartSummary();
          }, 200);
        }, 900);
      }, 650);
    } catch {
      addingRef.current = false;
      setStatus("error");
    }
  };

  const loadVariants = async () => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setStatus("loading-variants");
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
        setVariants(available);
        if (available.length === 1) setSelectedId(available[0].id);
        setStatus("ready");
      } catch {
        if (!controller.signal.aborted) {
          setStatus("error");
        }
      }
  };

  const selected = variants.find((variant) => variant.id === selectedId);
  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setOpen(true);
      void loadVariants();
    } else {
      requestRef.current?.abort();
      if (successTimerRef.current) clearTimeout(successTimerRef.current);
      addingRef.current = false;
      setOpen(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          disabled={!product.productSlug}
          onPointerEnter={circularHover ? (event) => { if (event.pointerType === "mouse") setCircularHoverOrigin(event); } : undefined}
          onPointerDown={touchFeedback.onPointerDown}
          onPointerCancel={touchFeedback.onPointerCancel}
          aria-label={`Agregar ${product.displayName} al carrito`}
          onClick={(event) => {
            event.stopPropagation();
            const touched = touchFeedback.onClick(event);
            if (touched && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
              event.preventDefault();
              if (openTimerRef.current) clearTimeout(openTimerRef.current);
              openTimerRef.current = setTimeout(() => {
                openTimerRef.current = null;
                handleOpenChange(true);
              }, 200);
            }
          }}
          className={`${className ?? "absolute bottom-2 right-1 z-20 flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed sm:bottom-3 sm:right-2"} ${circularHover ? hoverStyles.trigger : ""}`}
        >
          <span data-circular-surface={circularHover ? "" : undefined} className={`relative flex h-9 w-9 items-center justify-center rounded-full bg-white ${circularHover ? hoverStyles.surface : ""}`}>
            <ShoppingCart size={18} strokeWidth={1.5} aria-hidden="true" className={`text-black ${circularHover ? hoverStyles.icon : ""}`} />
          </span>
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={dialogStyles.overlay} />
        <Dialog.Content className={`${dialogStyles.panel} p-5 text-[#030616] outline-none sm:p-6`} aria-describedby={undefined}>
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-lg font-semibold">Agregar al carrito</Dialog.Title>
            <Dialog.Close aria-label="Cerrar" className="-mr-2 -mt-2 flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-black">
              <X size={20} />
            </Dialog.Close>
          </div>

          <div className="mt-4 flex items-center gap-4 border-b border-black/10 pb-5">
            <div className="relative size-[72px] shrink-0 overflow-hidden rounded-[5px] bg-[#ededed]">
              {product.image1 && <Image src={product.image1} alt="" fill unoptimized className="object-contain p-1" />}
            </div>
            <div className="min-w-0">
              <p className="font-semibold leading-snug">{product.displayName}</p>
              {product.productSubtitle && <p className="mt-1 text-sm text-black/60">{product.productSubtitle}</p>}
              <p className="mt-1 text-sm font-medium tabular-nums">{formatPrice(selected ? applyPromo(Number(selected.price ?? product.basePrice), pickBestPromo(Number(selected.price ?? product.basePrice), selected.promotions) ?? pickBestPromo(Number(selected.price ?? product.basePrice), product.promotions)) : product.finalPrice)}</p>
            </div>
          </div>

          {status === "loading-variants" && (
            <div role="status" aria-label="Cargando opciones del producto">
              <p aria-hidden="true" className="mt-5 text-sm font-medium">Selecciona una opción</p>
              <div aria-hidden="true" className="mt-3 flex gap-3">
                {[0, 1].map((item) => (
                  <div key={item} className="flex w-16 flex-col items-center gap-1">
                    <Skeleton className="size-14 rounded-[5px] bg-[#ededed] motion-reduce:!animate-none" />
                    <Skeleton className="mt-0.5 h-3 w-12 rounded-sm bg-[#ededed] motion-reduce:!animate-none" />
                  </div>
                ))}
              </div>
              <Skeleton aria-hidden="true" className="mt-6 h-12 w-full rounded-full bg-[#ededed] motion-reduce:!animate-none" />
            </div>
          )}
          {status === "error" && <div role="alert" className="py-5 text-sm"><p>No se pudo completar la solicitud. Inténtalo de nuevo.</p><button type="button" onClick={() => void loadVariants()} className="mt-3 min-h-11 cursor-pointer font-medium underline underline-offset-4">Reintentar</button></div>}
          {status === "ready" && variants.length === 0 && <p role="status" className="py-6 text-sm text-black/65">Este producto no tiene opciones disponibles.</p>}
          {(status === "ready" || status === "adding" || status === "success") && variants.length > 0 && (
            <>
            <p className="mt-5 text-sm font-medium">Selecciona una opción</p>
            <div role="group" aria-label="Opciones disponibles" className="mt-3 flex flex-wrap gap-3">
              {variants.map((variant) => {
                const image = Array.isArray(variant.image) ? variant.image[0] : variant.image;
                const imageUrl = toAbsUrl(image?.url);
                return (
                  <button
                    key={variant.id}
                    type="button"
                    aria-pressed={selectedId === variant.id}
                    onClick={() => setSelectedId(variant.id)}
                    disabled={status !== "ready"}
                    className="flex w-16 cursor-pointer flex-col items-center gap-1 text-center text-xs leading-tight focus-visible:outline-2 focus-visible:outline-black disabled:cursor-default"
                  >
                    <span className={`relative block size-14 overflow-hidden rounded-[5px] bg-[#ededed] ${selectedId === variant.id ? "ring-2 ring-black ring-offset-2" : "border border-black/10"}`}>
                      {imageUrl && <Image src={imageUrl} alt="" fill unoptimized className="object-contain" />}
                    </span>
                    <span className="w-full break-words">{variant.variantName}</span>
                  </button>
                );
              })}
            </div>
            <button type="button" onClick={() => selected && addVariant(selected)} disabled={!selected || status !== "ready"} aria-live="polite" className={`mt-6 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#030616] px-5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed ${!selected ? "opacity-60" : ""}`}>
              {status === "adding" ? <span className={dialogStyles.loader}><SymmetricWave className="text-sm" aria-label="Agregando al carrito" /></span> : status === "success" ? <><Check className="text-[#74df78]" size={20} strokeWidth={3} aria-hidden="true" /> Agregado al carrito</> : "Agregar al carrito"}
            </button>
            {status === "success" && <Link href="/cart" className="mt-3 flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full border border-[#030616] text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">Ver carrito</Link>}
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// Product card renderer used by the carousel to keep the main section compact.
export function FeaturedProductCard({
  product,
  onOpenProduct,
  grid = false,
  circularHover = true,
  clipReveal = false,
}: {
  product: FeaturedProductCardData;
  onOpenProduct: (slug: string) => void;
  grid?: boolean;
  circularHover?: boolean;
  clipReveal?: boolean;
}) {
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
  } = product;
  // ANCHO MOVIL DEL RIEL: cambia `basis-[76%]` para agrandar o achicar cada tarjeta de Top Ventas.
  return (
    <Wrapper
      key={id}
      data-reveal-grid-card={grid && clipReveal ? "" : undefined}
      className={`${grid ? "min-w-0 p-0" : "basis-[76%] sm:basis-1/3 lg:basis-1/4 px-1 md:px-3"} ${clipReveal ? "overflow-hidden" : ""}`}
    >
      <Card
        className={`
          group relative ${grid ? "aspect-[20/27] sm:aspect-square" : "my-4 aspect-square"} w-full overflow-hidden
          rounded-[5px] border-none bg-[#ededed] p-0 shadow-none
        `}
      >
        {hasDiscount && (
          <div
            className={`absolute left-4 top-4 z-10 px-3 py-1 ${
              grid
                ? "rounded-[5px] bg-[#1b2c1c] text-xs font-semibold tracking-[-0.07em] text-[#adfe00]"
                : "rounded-full bg-green-500 text-[11px] font-black tracking-wide text-white"
            }`}
          >
            {grid ? "Oferta" : "OFERTA"}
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
                circularHover={circularHover}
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
              <div data-reveal-card-image className="absolute inset-0">
              <Image
                src={image1}
                alt={displayName}
                fill
                loader={canOptimizeCloudinaryImage(image1) ? cloudinaryImageLoader : undefined}
                unoptimized={!canOptimizeCloudinaryImage(image1)}
                sizes={grid ? "(max-width: 639px) 50vw, (max-width: 1279px) 40vw, 25vw" : "(max-width: 639px) 76vw, (max-width: 1023px) 33vw, 25vw"}
                className={`${entrance.image} object-contain p-3 lg:p-5 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out motion-safe:group-hover:scale-[1.04]`}
              />
              </div>
            )}

            {!image1 && (
              <span className="text-sm text-muted-foreground">Sin imagen</span>
            )}

            <div className={`${entrance.text} pointer-events-none absolute bottom-3 left-3 right-14 z-10 text-left text-sm font-normal tracking-[-0.07em] sm:bottom-4 sm:left-4 sm:right-16 lg:text-base`}>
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
            <QuickAddToCart product={product} circularHover={circularHover} />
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
        <h3
          className="text-2xl font-semibold tracking-[-0.07em] text-[#030616]
          pl-2
          lg:pl-0
          text-left mb-2
          sm:text-5xl sm:leading-[40px] sm:mb-4"
        >
          <ScrollTextReveal text="Top ventas" />
        </h3>

      </div>

      <div>
        {loading ? <HomeProductsSkeleton /> : (
          <ScrollCardReveal staggered><Carousel>
            <CarouselContent className="ml-1 md:-ml-4">
              {featuredProducts.map((product) => (
                <FeaturedProductCard
                  key={product.id}
                  product={product}
                  onOpenProduct={handleOpenProduct}
                  clipReveal
                />
              ))}
            </CarouselContent>

            {/* CONTROLES DEL RIEL: sin borde ni fondo para no competir con las tarjetas. */}
            <CarouselPrevious className="border-0 bg-transparent shadow-none hover:bg-transparent" />
            <CarouselNext className="hidden border-0 bg-transparent shadow-none hover:bg-transparent sm:flex" />
          </Carousel></ScrollCardReveal>
        )}
      </div>
    </section>
  );
};

export default FeaturedProducts;
