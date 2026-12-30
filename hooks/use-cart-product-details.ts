"use client";

import { useEffect, useState } from "react";
import type { CartLine } from "@/types/cart";
import { productCategoryName, type CartProductDetails } from "@/lib/cart-product-details";

export function useCartProductDetails(items: CartLine[]) {
  const [details, setDetails] = useState<Record<string, CartProductDetails | null>>({});
  const slugs = [...new Set(items.filter((item) => item.kind === "product").map((item) => item.productSlug).filter(Boolean))].sort().join("|");

  useEffect(() => {
    if (!slugs) return;
    const controller = new AbortController();
    void Promise.all(slugs.split("|").map(async (slug) => {
      try {
        const params = new URLSearchParams({ "filters[slug][$eq]": slug, "populate[0]": "category", "populate[1]": "sub_category" });
        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/products?${params}`, { signal: controller.signal });
        if (!response.ok) return [slug, null] as const;
        const json = await response.json();
        const raw = json.data?.[0];
        const product = raw?.attributes ?? raw;
        if (!product) return [slug, null] as const;
        return [slug, {
          productName: typeof product.productName === "string" ? product.productName : null,
          productSubtitle: typeof product.productName2 === "string" ? product.productName2 : null,
          categoryName: productCategoryName(product.sub_category) ?? productCategoryName(product.category),
        }] as const;
      } catch {
        return [slug, null] as const;
      }
    })).then((entries) => {
      if (!controller.signal.aborted) setDetails((current) => ({ ...current, ...Object.fromEntries(entries) }));
    });
    return () => controller.abort();
  }, [slugs]);
  return details;
}
