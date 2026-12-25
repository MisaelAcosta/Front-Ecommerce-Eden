export type CartProductDetails = {
  productName?: string | null;
  productSubtitle?: string | null;
  categoryName?: string | null;
};

export function productCategoryName(category: unknown): string | null {
  if (!category || typeof category !== "object") return null;
  const value = category as { data?: unknown; attributes?: unknown; categoryName?: unknown };
  if (value.data) return productCategoryName(value.data);
  if (value.attributes) return productCategoryName(value.attributes);
  return typeof value.categoryName === "string" ? value.categoryName : null;
}

export function cartProductTitle(productName: string | null | undefined, variantName: string): string {
  const product = productName?.trim() ?? "";
  const variant = variantName.trim();
  if (!product) return variant;
  const lowerProduct = product.toLocaleLowerCase("es");
  const lowerVariant = variant.toLocaleLowerCase("es");
  if (!variant || lowerVariant === lowerProduct) return product;
  if (lowerVariant.startsWith(lowerProduct) && /^[\s\-–—:]/u.test(variant.slice(product.length))) return variant;
  return `${product} — ${variant}`;
}
