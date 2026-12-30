type Promotion = {
  active?: boolean;
  value?: number;
  startAt?: string | null;
  endAt?: string | null;
};

export function promotionalPrice(basePrice: number, variantPromotions?: Promotion[] | null, productPromotions?: Promotion[] | null, now = new Date()): number {
  const discounted = (promotions?: Promotion[] | null) => {
    const prices = (Array.isArray(promotions) ? promotions : []).filter((promotion) => {
      if (!promotion.active) return false;
      const start = promotion.startAt ? Date.parse(promotion.startAt) : null;
      const end = promotion.endAt ? Date.parse(promotion.endAt) : null;
      return (start === null || (Number.isFinite(start) && start <= now.getTime())) &&
        (end === null || (Number.isFinite(end) && end >= now.getTime())) &&
        Number.isFinite(Number(promotion.value)) && Number(promotion.value) >= 0;
    }).map((promotion) => {
      const value = Number(promotion.value);
      const discount = value <= 1 ? basePrice * value : value <= 100 ? basePrice * value / 100 : value;
      return Math.max(0, Math.round(basePrice - discount));
    });
    return prices.length ? Math.min(...prices) : null;
  };
  return discounted(variantPromotions) ?? discounted(productPromotions) ?? Math.round(basePrice);
}
