"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import type { CartLine } from "@/types/cart";
import type { ProductType } from "@/types/product";
import type { VariantType } from "@/types/variant";
import type { PromotionType } from "@/types/promotion";
import { canOptimizeCloudinaryImage, cloudinaryImageLoader, toAbsUrl } from "@/lib/media";
import { formatPrice } from "@/lib/formatPrice";
import { useCart } from "@/hooks/use-cart";
import { Plus } from "lucide-react";
import { SummarySkeleton } from "./summary-skeleton";

type RawProduct = ProductType & {
  attributes?: ProductType;
};

function productData(product: RawProduct) {
  return product.attributes ?? product;
}

type Recommendation = { product: RawProduct; variant: VariantType };

function RecommendationSkeleton() {
  const placeholder = "bg-gradient-to-r from-[#bdbdbd] to-[#d3d3d3] motion-reduce:!animate-none";
  return (
    <section className="mt-8" role="status" aria-label="Cargando recomendación">
      <h4 className="mb-4 text-[13px] text-[#818181]">Recomendado para ti</h4>
      <div aria-hidden="true" className="flex items-center gap-3 rounded-[5px] bg-[#ededed] p-2">
        <SummarySkeleton className={`h-[57px] w-[57px] shrink-0 rounded-[3px] ${placeholder}`} />
        <div className="min-w-0 flex-1 space-y-2">
          <SummarySkeleton className={`h-3 w-4/5 rounded-[2px] ${placeholder}`} />
          <SummarySkeleton className={`h-3 w-1/2 rounded-[2px] ${placeholder}`} />
        </div>
        <SummarySkeleton className={`h-[35px] w-[85px] shrink-0 rounded-[3px] ${placeholder}`} />
      </div>
    </section>
  );
}

function finalPrice(variant: VariantType, product: ProductType) {
  const basePrice = Number(variant.price ?? product.price);
  const discounted = (promotions?: PromotionType[] | null) => {
    const now = new Date();
    const active = (Array.isArray(promotions) ? promotions : []).filter((promo) =>
      promo.active && (!promo.startAt || new Date(promo.startAt) <= now) &&
      (!promo.endAt || new Date(promo.endAt) >= now)
    );
    if (!active.length) return null;
    return Math.min(...active.map((promo) => {
      const value = Number(promo.value || 0);
      const discount = value <= 1 ? basePrice * value : value <= 100 ? basePrice * value / 100 : value;
      return Math.max(0, Math.round(basePrice - discount));
    }));
  };
  return discounted(variant.promotions) ?? discounted(product.promotions) ?? basePrice;
}

export function CartRecommendations({ items }: {
  items: CartLine[];
}) {
  const [result, setResult] = useState<{ sourceSlug: string; products: Recommendation[] } | null>(null);
  const addItem = useCart((state) => state.addItem);
  const cartProducts = items.filter((item) => item.kind === "product");
  const sourceSlug = cartProducts.at(-1)?.productSlug ?? "";
  const excludedIds = useMemo(() => new Set(items.filter((item) => item.kind === "product").map((item) => item.productId)), [items]);
  const excludedSlugs = useMemo(() => new Set(items.filter((item) => item.kind === "product").map((item) => item.productSlug)), [items]);

  useEffect(() => {
    if (!sourceSlug) return;
    const controller = new AbortController();
    const base = process.env.NEXT_PUBLIC_BACKEND_URL;
    const load = async () => {
      const getProducts = async (query: string): Promise<RawProduct[]> => {
        const response = await fetch(`${base}/api/products?${query}&populate=*`, { signal: controller.signal });
        if (!response.ok) throw new Error("No se pudieron cargar las recomendaciones");
        const data = await response.json();
        return Array.isArray(data.data) ? data.data : [];
      };
      try {
        const [source, featured] = await Promise.all([
          getProducts(`filters[slug][$eq]=${encodeURIComponent(sourceSlug)}`),
          getProducts("filters[isFeatured][$eq]=true&filters[active][$eq]=true"),
        ]);
        const rawCategory = source[0] ? productData(source[0]).category : null;
        const category = rawCategory as (NonNullable<ProductType["category"]> & { data?: { attributes?: { slug?: string }; slug?: string } }) | null;
        const categorySlug = category?.slug ?? category?.data?.attributes?.slug ?? category?.data?.slug;
        let related: RawProduct[] = [];
        if (categorySlug) {
          try {
            related = await getProducts(`filters[category][slug][$eq]=${encodeURIComponent(categorySlug)}&filters[active][$eq]=true`);
          } catch {
            if (controller.signal.aborted) return;
          }
        }
        const candidates = [...related, ...featured].filter((product, index, all) =>
          all.findIndex((candidate) => candidate.id === product.id) === index
        );
        const recommendations = await Promise.all(candidates.map(async (product): Promise<Recommendation | null> => {
          const data = productData(product);
          if (!data.slug || !data.active) return null;
          try {
            const query = `filters[product][slug][$eq]=${encodeURIComponent(data.slug)}&populate[0]=image&populate[1]=promotions&pagination[pageSize]=2`;
            const response = await fetch(`${base}/api/variants?${query}`, { signal: controller.signal });
            if (!response.ok) return null;
            const json = await response.json();
            if (!Array.isArray(json.data) || json.data.length !== 1 || (json.meta?.pagination?.total ?? 1) !== 1) return null;
            const raw = json.data[0];
            const variant = raw.attributes ? { ...raw.attributes, id: raw.id } : raw;
            if (!variant.active || !Number.isFinite(Number(variant.price ?? data.price))) return null;
            return { product, variant };
          } catch {
            return null;
          }
        }));
        if (!controller.signal.aborted) setResult({ sourceSlug, products: recommendations.filter((item): item is Recommendation => item !== null) });
      } catch {
        if (!controller.signal.aborted) setResult({ sourceSlug, products: [] });
      }
    };
    void load();
    return () => controller.abort();
  }, [sourceSlug]);

  const recommendations = useMemo(() => {
    const seen = new Set<number>();
    return (result?.sourceSlug === sourceSlug ? result.products : []).filter(({ product }) => {
      const data = productData(product);
      if (!data.slug || excludedIds.has(product.id) || excludedSlugs.has(data.slug) || seen.has(product.id)) return false;
      seen.add(product.id);
      return true;
    }).slice(0, 1);
  }, [result, sourceSlug, excludedIds, excludedSlugs]);

  if (!sourceSlug) return null;
  if (result?.sourceSlug !== sourceSlug) return <RecommendationSkeleton />;
  if (recommendations.length === 0) return null;

  return (
    <section aria-label="Recomendado para ti" className="mt-8">
      <h4 className="mb-4 text-[13px] text-[#818181]">Recomendado para ti</h4>
      <div>
          {recommendations.map(({ product, variant }) => {
            const data = productData(product);
            const variantImage = Array.isArray(variant.image) ? variant.image[0] : variant.image;
            const image = variantImage ?? (Array.isArray(data.images) ? data.images[0] : null);
            const src = toAbsUrl(image?.url) ?? "/no-image.png";
            const price = finalPrice(variant, data);
            return (
              <div key={product.id} className="flex min-w-0 items-center gap-3 rounded-[5px] bg-[#eaeaea] p-2">
                <span className="relative block h-[57px] w-[57px] shrink-0 overflow-hidden">
                  <Image src={src} alt="" width={57} height={57} loader={canOptimizeCloudinaryImage(src) ? cloudinaryImageLoader : undefined} unoptimized={!canOptimizeCloudinaryImage(src)} className="h-full w-full object-cover" />
                </span>
                <span className="min-w-0 flex-1 text-[12px] leading-tight">
                  <span className="line-clamp-2 block">{data.productName || "Producto"}</span>
                  <span className="mt-1 block tabular-nums">{formatPrice(price).replace("$", "").trim()}</span>
                </span>
                <button type="button" onClick={() => addItem({
                  kind: "product", productId: product.id, productSlug: data.slug,
                  variantId: variant.id, variantName: variant.variantName,
                  productName: data.productName, productSubtitle: data.productName2, categoryName: data.sub_category?.categoryName ?? data.category?.categoryName ?? null,
                  imageUrl: src, sku: variant.sku ?? null, unitPrice: price, qty: 1,
                })} className="flex h-[35px] shrink-0 cursor-pointer items-center gap-1 rounded-[3px] border border-black bg-transparent px-3 text-[12px] hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
                  <Plus size={12} /> Agregar
                </button>
              </div>
            );
          })}
      </div>
    </section>
  );
}
