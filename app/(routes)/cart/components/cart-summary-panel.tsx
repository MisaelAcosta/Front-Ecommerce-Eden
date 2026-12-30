"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { CartRecommendations } from "./cart-recommendations";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/formatPrice";
import { useNavigationTransition } from "@/components/navigation-transition-provider";
import { SummarySkeleton } from "./summary-skeleton";
import { useCartProductDetails } from "@/hooks/use-cart-product-details";
import { canOptimizeCloudinaryImage, cloudinaryImageLoader } from "@/lib/media";
import { SymmetricWave } from "@/components/symmetric-wave";
import { ScrollTextReveal } from "@/components/animation_page/scroll-text-reveal";
import { RollingNumber } from "@/components/ui/microkit-rolling-number-stepper";
import { onOpenCartSummary } from "@/lib/cart-summary-events";
import summaryStyles from "./cart-summary-panel.module.css";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  khInterferenceLightFont,
  khInterferenceRegularFont,
} from "./cart-fonts";

type CartSummaryPanelProps = {
  children?: ReactNode;
};

function formatSummaryPrice(value: number) {
  return formatPrice(value).replace("$", "").trim();
}

function ProductNameSkeleton() {
  return (
    <span role="status" aria-label="Cargando nombre del producto" className="block py-1">
      <SummarySkeleton aria-hidden="true" className="h-3 w-28 rounded-[2px] bg-gradient-to-r from-[#bdbdbd] to-[#d3d3d3] motion-reduce:!animate-none" />
    </span>
  );
}

function CartSummaryContent({
  mode,
  onContinue,
  continuing,
}: {
  mode: "desktop" | "mobile";
  onContinue: () => void;
  continuing: boolean;
}) {
  const { items, removeItem, incQty, decQty } = useCart();
  const productDetails = useCartProductDetails(items);
  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.unitPrice * item.qty, 0),
    [items]
  );

  if (mode === "mobile") {
    return (
      <div className="flex min-h-0 flex-col bg-white px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-6 text-black tracking-[-0.07em] sm:px-8">
        <DrawerTitle className="shrink-0 pr-10 text-xl font-medium text-black"><ScrollTextReveal text="Resumen" /></DrawerTitle>
        <div data-lenis-prevent className="mt-5 min-h-0 max-h-[min(32vh,260px)] overflow-y-auto overscroll-contain">
          {items.length === 0 ? (
            <p className="py-4 text-sm text-black/55">No hay productos en el carrito.</p>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 border-t border-black/10 py-4 first:border-t-0 first:pt-0">
                <Image src={item.imageUrl} alt="" width={72} height={72} loader={canOptimizeCloudinaryImage(item.imageUrl) ? cloudinaryImageLoader : undefined} unoptimized={!canOptimizeCloudinaryImage(item.imageUrl)} className="h-16 w-16 shrink-0 rounded-[5px] bg-[#eee] object-cover min-[400px]:h-[72px] min-[400px]:w-[72px]" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 pt-1 text-sm leading-snug">
                      {item.kind === "product" && !item.productName && productDetails[item.productSlug] === undefined ? <ProductNameSkeleton /> : (
                        <p className="break-words text-[#7d7d7d]">{item.kind === "product" ? item.productName ?? productDetails[item.productSlug]?.productName ?? item.variantName : item.variantName}</p>
                      )}
                      {item.kind === "product" && (item.productSubtitle ?? productDetails[item.productSlug]?.productSubtitle) && <p className="break-words text-[#7d7d7d]">{item.productSubtitle ?? productDetails[item.productSlug]?.productSubtitle}</p>}
                      {item.kind === "product" && item.variantName && <p className="break-words text-[#7d7d7d]">Opción: {item.variantName}</p>}
                      {item.kind === "product" && (productDetails[item.productSlug]?.categoryName ?? item.categoryName) && <p className="break-words text-[#7d7d7d]">Categoría: {productDetails[item.productSlug]?.categoryName ?? item.categoryName}</p>}
                      <p className="mt-1 font-medium text-black tabular-nums">{formatSummaryPrice(item.unitPrice * item.qty)}</p>
                    </div>
                    <button type="button" onClick={() => removeItem(item.id)} aria-label={`Eliminar ${item.variantName}`} className="-mt-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-black/60 transition-colors hover:bg-[#f1f1f1] focus-visible:outline-2 focus-visible:outline-black"><X size={15} /></button>
                  </div>
                  {item.kind === "product" && <div className="mt-3 flex items-center justify-end gap-1">
                    <button type="button" onClick={() => decQty(item.id)} disabled={item.qty <= 1} aria-label={`Reducir cantidad de ${item.variantName}`} className="group flex h-11 w-11 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-black disabled:cursor-not-allowed disabled:opacity-40"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e9e9e9] transition-colors group-enabled:group-hover:bg-[#d9d9d9]"><Minus size={14} /></span></button>
                    <RollingNumber value={item.qty} className="min-w-5 text-center text-sm" />
                    <button type="button" onClick={() => incQty(item.id)} aria-label={`Aumentar cantidad de ${item.variantName}`} className="group flex h-11 w-11 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-black"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e9e9e9] transition-colors group-hover:bg-[#d9d9d9]"><Plus size={14} /></span></button>
                  </div>}
                </div>
              </div>
            ))
          )}
        </div>
        <div className="mt-5 flex shrink-0 items-center justify-between border-t border-black/25 pt-3 text-sm font-medium">
          <p>Subtotal</p>
          <p className="tabular-nums">{formatSummaryPrice(subtotal)}</p>
        </div>
        <button type="button" onClick={onContinue} disabled={items.length === 0 || continuing} aria-busy={continuing} className={`mt-5 flex min-h-14 w-full shrink-0 cursor-pointer items-center justify-center rounded-[5px] bg-black px-4 text-base font-medium text-white disabled:cursor-not-allowed ${items.length === 0 ? "opacity-45" : ""}`}>
          {continuing ? <span className={summaryStyles.loader}><SymmetricWave className="text-sm" aria-label="Abriendo carrito" /></span> : "Continuar"}
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-white px-[22px] pb-7 pt-14 text-black tracking-[-0.07em]">
      <SheetTitle className="text-[40px] font-medium leading-none text-black"><ScrollTextReveal text="Resumen" /></SheetTitle>
      <div className="mt-12 min-h-0 flex-1 overflow-y-auto">
        <div className="divide-y divide-black/10">
          {items.length === 0 ? (
            <p className="text-sm text-black/55">
              No hay productos en el carrito.
            </p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 py-5 first:pt-0"
              >
                <Image
                  src={item.imageUrl}
                  alt={item.variantName}
                  width={80}
                  height={80}
                  loader={canOptimizeCloudinaryImage(item.imageUrl) ? cloudinaryImageLoader : undefined}
                  unoptimized={!canOptimizeCloudinaryImage(item.imageUrl)}
                  className="h-20 w-20 shrink-0 bg-[#eee] object-cover"
                />
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 text-[15px] leading-snug">
                      {item.kind === "product" && !item.productName && productDetails[item.productSlug] === undefined ? <ProductNameSkeleton /> : (
                        <p className="break-words">{item.kind === "product" ? item.productName ?? productDetails[item.productSlug]?.productName ?? item.variantName : "Impresión 3D"}</p>
                      )}
                      {item.kind !== "product" && (
                        <p className="break-words text-[#878787]">{item.variantName}</p>
                      )}
                      {item.kind === "product" && (item.productSubtitle ?? productDetails[item.productSlug]?.productSubtitle) && <p className="break-words text-[#878787]">{item.productSubtitle ?? productDetails[item.productSlug]?.productSubtitle}</p>}
                      {item.kind === "product" && item.variantName && <p className="break-words text-[#878787]">Opción: {item.variantName}</p>}
                      {item.kind === "product" && (productDetails[item.productSlug]?.categoryName ?? item.categoryName) && <p className="break-words text-[#878787]">Categoría: {productDetails[item.productSlug]?.categoryName ?? item.categoryName}</p>}
                    </div>
                    <button type="button" onClick={() => removeItem(item.id)} className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-[#f1f1f1] focus-visible:outline-2 focus-visible:outline-black" aria-label={`Eliminar ${item.variantName}`}>
                      <X size={15} />
                    </button>
                  </div>
                  <div className="flex items-end justify-between gap-2">
                    <p className="text-[15px] tabular-nums">{formatSummaryPrice(item.unitPrice * item.qty)}</p>
                    {item.kind === "product" && <div className="flex items-center gap-2">
                      <button type="button" onClick={() => decQty(item.id)} disabled={item.qty <= 1} aria-label={`Reducir cantidad de ${item.variantName}`} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#eaeaea] transition-colors enabled:hover:bg-[#d9d9d9] focus-visible:outline-2 focus-visible:outline-black disabled:cursor-not-allowed disabled:opacity-40"><Minus size={14} /></button>
                      <RollingNumber value={item.qty} className="min-w-4 text-center text-sm" />
                      <button type="button" onClick={() => incQty(item.id)} aria-label={`Aumentar cantidad de ${item.variantName}`} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#eaeaea] transition-colors hover:bg-[#d9d9d9] focus-visible:outline-2 focus-visible:outline-black"><Plus size={14} /></button>
                    </div>}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-black/20 pt-4 text-[15px]">
          <p>Subtotal</p>
          <p className="tabular-nums">{formatSummaryPrice(subtotal)}</p>
        </div>
      </div>
      <div className="mt-auto">
        <CartRecommendations items={items} />
        <button
          type="button"
          onClick={onContinue}
          disabled={items.length === 0 || continuing}
          aria-busy={continuing}
          className={`mt-7 block min-h-14 w-full cursor-pointer rounded-[5px] bg-black px-4 text-base font-medium text-white transition-opacity enabled:hover:opacity-85 disabled:cursor-not-allowed ${items.length === 0 ? "opacity-45" : ""}`}
        >
          {continuing ? <span className={summaryStyles.loader}><SymmetricWave className="text-sm" aria-label="Abriendo carrito" /></span> : "Continuar"}
        </button>
      </div>
    </div>
  );
}

function SummaryTriggerCard() {
  const { items } = useCart();
  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.unitPrice * item.qty, 0),
    [items]
  );
  const itemCount = items.reduce((acc, item) => acc + item.qty, 0);

  return (
    <button
      type="button"
      disabled={items.length === 0}
      className="group w-full cursor-pointer border bg-white p-5 text-left transition-colors hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-white disabled:hover:text-black"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p
            className={`${khInterferenceRegularFont.className} text-sm uppercase tracking-wide`}
          >
            Resumen de pedido
          </p>
          <p
            className={`${khInterferenceLightFont.className} mt-1 text-xs text-muted-foreground group-hover:text-white/60`}
          >
            {itemCount} {itemCount === 1 ? "item" : "items"} en el carrito
          </p>
        </div>
        <ShoppingBag size={20} />
      </div>

      <div className="mt-5 flex items-end justify-between gap-4">
        <p
          className={`${khInterferenceRegularFont.className} text-xs uppercase leading-4`}
        >
          Total
        </p>
        <p className={`${khInterferenceLightFont.className} text-sm`}>
          {formatPrice(subtotal)}
        </p>
      </div>

      <p
        className={`${khInterferenceRegularFont.className} mt-4  bg-black px-4 py-3 text-center text-xs uppercase tracking-[0.18em] text-white transition-colors group-hover:bg-white group-hover:text-black`}
      >
        Ver resumen
      </p>
    </button>
  );
}

export function CartSummaryPanel({ children }: CartSummaryPanelProps) {
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [continuing, setContinuing] = useState(false);
  const continuingRef = useRef(false);
  const continueTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const desktopTriggerRef = useRef<HTMLDivElement>(null);
  const mobileTriggerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { navigateWithTransition } = useNavigationTransition();
  const trigger = children ?? <SummaryTriggerCard />;

  useEffect(() => {
    if (continueTimerRef.current) clearTimeout(continueTimerRef.current);
    setDesktopOpen(false);
    setMobileOpen(false);
    setContinuing(false);
    continuingRef.current = false;
  }, [pathname]);

  useEffect(() => {
    const unsubscribe = onOpenCartSummary(() => {
      if (desktopTriggerRef.current?.getClientRects().length) setDesktopOpen(true);
      else if (mobileTriggerRef.current?.getClientRects().length) setMobileOpen(true);
    });
    return () => {
      unsubscribe();
      if (continueTimerRef.current) clearTimeout(continueTimerRef.current);
    };
  }, []);

  const handleContinue = () => {
    if (continuingRef.current) return;
    continuingRef.current = true;
    setContinuing(true);
    continueTimerRef.current = setTimeout(() => {
      continueTimerRef.current = null;
      if (pathname === "/cart") {
        setDesktopOpen(false);
        setMobileOpen(false);
        setContinuing(false);
        continuingRef.current = false;
      } else {
        navigateWithTransition("/cart");
      }
    }, 450);
  };

  return (
    <>
      <div ref={desktopTriggerRef} className="hidden lg:block">
        <Sheet open={desktopOpen} onOpenChange={(open) => { setDesktopOpen(open); if (!open) { if (continueTimerRef.current) clearTimeout(continueTimerRef.current); setContinuing(false); continuingRef.current = false; } }}>
          <SheetTrigger asChild>{trigger}</SheetTrigger>
          <SheetContent
            side="right"
            aria-describedby={undefined}
            className="w-full overflow-hidden border-l-0 bg-white p-0 text-black [&>button]:right-5 [&>button]:top-6 [&>button]:z-10 [&>button]:cursor-pointer [&>button]:rounded-full [&>button]:bg-[#eeeeee] [&>button]:p-2 [&>button]:text-black [&>button:hover]:bg-[#dddddd] sm:w-[375px] sm:max-w-[375px]"
          >
            <CartSummaryContent mode="desktop" onContinue={handleContinue} continuing={continuing} />
          </SheetContent>
        </Sheet>
      </div>

      <div ref={mobileTriggerRef} className="lg:hidden">
        <Drawer open={mobileOpen} onOpenChange={(open) => { setMobileOpen(open); if (!open) { if (continueTimerRef.current) clearTimeout(continueTimerRef.current); setContinuing(false); continuingRef.current = false; } }} direction="bottom">
          <DrawerTrigger asChild>{trigger}</DrawerTrigger>
          <DrawerContent aria-describedby={undefined} className="max-h-[86vh] overflow-hidden rounded-t-[10px] border-t-0 bg-white p-0 text-black [&>div:first-child]:hidden">
            <DrawerClose className="absolute right-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#eeeeee] text-black transition-colors hover:bg-[#dddddd]">
              <X size={22} />
              <span className="sr-only">Cerrar resumen</span>
            </DrawerClose>
            <CartSummaryContent mode="mobile" onContinue={handleContinue} continuing={continuing} />
          </DrawerContent>
        </Drawer>
      </div>
    </>
  );
}
