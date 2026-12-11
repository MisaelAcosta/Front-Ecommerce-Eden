"use client";

import "@/bones/registry";
import { useGetTempProducts } from "@/api/useGetTempProducts";
import { useRef } from "react";
import { QuickAddToCart, type FeaturedProductCardData } from "@/components/featured-products";
import SkeletonSchema from "./skeletonSchema";
import type { ResponseType } from "@/types/response";
import { formatPrice } from "@/lib/formatPrice";
import type { PromotionType } from "@/types/promotion";
import { toAbsUrl } from "@/lib/media";
import Image from "next/image";
import type { ProductType } from "@/types/product";
import { motion } from "motion/react";
import { fadeUp } from "@/lib/fade-up";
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

type TempProductCardData = FeaturedProductCardData & {
  appliedPromo: PromotionType | null;
};

const promotionCaptureProducts: TempProductCardData[] = [1, 2].map((id) => ({
  id: -id,
  displayName: "PRODUCTO EN PROMOCIÓN",
  secondaryName: "",
  productSlug: "",
  basePrice: 19990,
  finalPrice: 14990,
  hasDiscount: true,
  image1: "/frog.png",
  image2: null,
  promotions: [],
  appliedPromo: null,
}));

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

  if (val <= 1) discount = basePrice * val;
  else if (val <= 100) discount = basePrice * (val / 100);
  else discount = val;

  return Math.max(0, Math.round(basePrice - discount));
}

function pickBestPromo(basePrice: number, promos?: PromotionType[] | null) {
  if (!promos || promos.length === 0) return null;

  const actives = promos.filter((p) => isPromoActive(p));
  if (actives.length === 0) return null;

  let best: { promo: PromotionType; finalPrice: number } | null = null;

  for (const p of actives) {
    const fp = applyPromo(basePrice, p);
    if (!best || fp < best.finalPrice) best = { promo: p, finalPrice: fp };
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
    return input;
  }

  const data = "data" in input ? input.data : null;

  if (Array.isArray(data)) {
    return data.map(normalizePromotionItem);
  }

  if (data && typeof data === "object") {
    return [normalizePromotionItem(data)];
  }

  return [];
}

// Resolve product images regardless of whether Strapi returns raw arrays or relations.
function getImagesArray(attrs: ProductAttrs): ProductImage[] {
  if (Array.isArray(attrs.images)) {
    return attrs.images;
  }

  if (
    attrs.images &&
    "data" in attrs.images &&
    Array.isArray(attrs.images.data)
  ) {
    return attrs.images.data
      .map((i: StrapiImageWrapper) => i.attributes)
      .filter((img): img is ProductImage => Boolean(img));
  }

  return [];
}

// Convert the raw product payload into the shape used by the card UI.
function buildTempProductCardData(product: ProductType): TempProductCardData {
  const raw = product as ProductWithAttributes;
  const attrs: ProductAttrs = raw.attributes ?? raw;
  const imagesArray = getImagesArray(attrs);
  // PROMOCIONES: usa la segunda imagen del producto para variar este riel.
  // Si aun no existe una segunda imagen, conserva la primera como respaldo.
  const image1 = toAbsUrl(imagesArray[1]?.url ?? imagesArray[0]?.url ?? null);
  const image2 = toAbsUrl(imagesArray[0]?.url ?? null);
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
    appliedPromo,
  };
}

// Product card renderer used by the promotions grid.
function TempProductCard({
  product,
  onOpenProduct,
}: {
  product: TempProductCardData;
  onOpenProduct: (slug: string) => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const {
    id,
    displayName,
    productSlug,
    basePrice,
    finalPrice,
    hasDiscount,
    image1,
  } = product;
  const discount = basePrice > 0 ? Math.round(((basePrice - finalPrice) / basePrice) * 100) : 0;

  return (
    <article key={id} className="group w-full">
      <div ref={cardRef} className="relative aspect-[669/595] overflow-hidden rounded-[5px] lg:rounded-[10px] bg-neutral-100">
      <button
        type="button"
        className="
          absolute inset-0 block w-full cursor-pointer overflow-hidden text-left
        "
        onClick={() => onOpenProduct(productSlug)}
        aria-label={`Ver ${displayName}`}
      >
        {hasDiscount && (
          <span
            className="
              absolute left-4 top-4 z-10 rounded-[5px] bg-[#1b2c1c] px-4 py-2
              text-xl font-semibold tracking-[-0.07em] text-[#adfe00] sm:left-6 sm:top-6 sm:text-3xl lg:left-[50px] lg:top-[34px] lg:px-6 lg:text-4xl
            "
          >
            -{discount}%
          </span>
        )}

        {image1 ? (
          <Image
            src={image1}
            alt={displayName}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            unoptimized
            className="object-cover transition-transform
            duration-300 ease-out group-hover:scale-[1.02]"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-sm text-muted-foreground">
            Sin imagen
          </span>
        )}
      </button>
      <QuickAddToCart
        product={product}
        cardRef={cardRef}
        className="absolute bottom-3 right-3 z-20 flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed sm:bottom-6 sm:right-6"
      />
      </div>

      <div className="flex items-start justify-between gap-3 pt-3 text-left tracking-[-0.07em]">
        <h3
          className="min-w-0 flex-1 pt-1 text-base leading-tight text-black sm:text-xl lg:text-2xl"
        >
          {displayName}
        </h3>
        {hasDiscount ? (
          <div className="shrink-0 pt-1 leading-none text-right">
            <p
              className="text-sm font-medium text-[#818181] line-through sm:text-xl"
            >
              {formatPrice(basePrice)}
            </p>
            <p
              className="mt-1 text-lg font-semibold text-black tabular-nums sm:text-2xl"
            >
              {formatPrice(finalPrice)}
            </p>
          </div>
        ) : (
          <p
            className="shrink-0 pt-1 text-lg font-semibold leading-none text-black tabular-nums sm:text-2xl"
          >
            {formatPrice(basePrice)}
          </p>
        )}
      </div>
    </article>
  );
}

const TempProducts = () => {
  const { result, loading }: ResponseType = useGetTempProducts("halloween");
  const { navigateWithTransition } = useNavigationTransition();
  const tempProducts = Array.isArray(result)
    ? result.map(buildTempProductCardData).slice(0, 2)
    : [];
  const expiryDates = tempProducts
    .map((product) => product.appliedPromo?.endAt)
    .filter((date): date is string => Boolean(date) && !Number.isNaN(new Date(date as string).getTime()))
    .sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
  const formattedExpiryDates = [...new Set(expiryDates.map((date) =>
    new Intl.DateTimeFormat("es-CL", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Santiago" }).format(new Date(date))
  ))];

  // Keep navigation logic in one place instead of repeating it in the JSX.
  const handleOpenProduct = (slug: string) => {
    if (!slug) return;
    navigateWithTransition(`/product/${slug}`);
  };

  // RITMO VERTICAL DE INICIO: coincide con los demas bloques de productos.
  return (
    <section className="mx-auto max-w-[1350px] px-5 py-10 sm:px-6 sm:py-14 lg:px-8 2xl:px-0">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-3 sm:mb-9">
        <motion.h3
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          custom={0}
          className="text-left text-2xl font-semibold tracking-[-0.07em] text-[#030616] sm:text-5xl sm:leading-[40px]"
        >
          Promociones
        </motion.h3>
        {formattedExpiryDates.length === 1 && <p className="text-sm tracking-[-0.07em] text-[#818181] sm:text-xl">Expira el {formattedExpiryDates[0]}</p>}
        {formattedExpiryDates.length > 1 && <p className="text-sm tracking-[-0.07em] text-black sm:text-xl">Las ofertas expiran en fechas distintas</p>}
      </div>

      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        custom={0.2}
      >
        <BoneyardSkeleton
          name="home-promotions"
          loading={loading}
          className={
            loading ? "min-h-[866px] md:min-h-[427px] lg:min-h-[602px]" : undefined
          }
          select="viewport"
          color="rgba(0,0,0,0.08)"
          fixture={
            <div className="grid gap-8 lg:gap-3 md:grid-cols-2">
              {promotionCaptureProducts.map((product) => (
                <TempProductCard
                  key={product.id}
                  product={product}
                  onOpenProduct={() => {}}
                />
              ))}
            </div>
          }
          fallback={<SkeletonSchema grid={2} />}
        >
          <div className="grid gap-8 lg:gap-3 md:grid-cols-2">
            {tempProducts.map((product) => (
              <TempProductCard
                key={product.id}
                product={product}
                onOpenProduct={handleOpenProduct}
              />
            ))}
          </div>
        </BoneyardSkeleton>
      </motion.div>
    </section>
  );
};

export default TempProducts;
