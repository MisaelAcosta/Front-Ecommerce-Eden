const OPEN_CART_SUMMARY_EVENT = "eden:open-cart-summary";

export function openCartSummary() {
  window.dispatchEvent(new Event(OPEN_CART_SUMMARY_EVENT));
}

export function onOpenCartSummary(handler: () => void) {
  window.addEventListener(OPEN_CART_SUMMARY_EVENT, handler);
  return () => window.removeEventListener(OPEN_CART_SUMMARY_EVENT, handler);
}
