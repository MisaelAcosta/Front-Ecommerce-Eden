"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import type { CartLine } from "@/types/cart";
import type { ProductType } from "@/types/product";
import { toAbsUrl } from "@/lib/media";

type RawProduct = ProductType & {
  attributes?: ProductType;
};

function productData(product: RawProduct) {
  return product.attributes ?? product;
}

export function CartRecommendations({ items, onOpenProduct }: {
  items: CartLine[];
  onOpenProduct: (slug: string) => void;
}) {
  const [products, setProducts] = useState<RawProduct[]>([]);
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
          getProducts("filters[isFeatured][$eq]=true"),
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
        if (!controller.signal.aborted) setProducts([...related, ...featured]);
      } catch {
        if (!controller.signal.aborted) setProducts([]);
      }
    };
    void load();
    return () => controller.abort();
  }, [sourceSlug]);

  const recommendations = useMemo(() => {
    const seen = new Set<number>();
    return products.filter((product) => {
      const data = productData(product);
      if (!data.slug || excludedIds.has(product.id) || excludedSlugs.has(data.slug) || seen.has(product.id)) return false;
      seen.add(product.id);
      return true;
    }).slice(0, 4);
  }, [products, excludedIds, excludedSlugs]);

  if (!sourceSlug || recommendations.length === 0) return null;

  return (
    <section aria-label="Recomendado para ti" className="mt-8">
      <h4 className="mb-4 text-[13px] text-[#818181]">Recomendado para ti</h4>
      <div className="group relative">
        <div className="grid grid-cols-4 gap-3 pb-2">
          {recommendations.map((product) => {
            const data = productData(product);
            const image = Array.isArray(data.images) ? data.images[0] : null;
            const src = toAbsUrl(image?.url);
            return (
              <button key={product.id} type="button" onClick={() => onOpenProduct(data.slug)} className="min-w-0 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
                <span className="relative block h-[78px] w-full overflow-hidden bg-[#eee]">
                  {src && <Image src={src} alt="" fill unoptimized sizes="72px" className="object-cover" />}
                </span>
                <span className="mt-2 line-clamp-2 block text-[10px] leading-tight">{data.productName || "Producto"}</span>
              </button>
            );
          })}
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden bg-gradient-to-b from-white/0 via-white/40 to-white transition-opacity duration-500 group-hover:opacity-0 group-focus-within:opacity-0 motion-reduce:transition-none lg:block" />
      </div>
    </section>
  );
}
