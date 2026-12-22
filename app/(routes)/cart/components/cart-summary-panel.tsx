"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { CartRecommendations } from "./cart-recommendations";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/formatPrice";
import { useNavigationTransition } from "@/components/navigation-transition-provider";
import { SummarySkeleton } from "./summary-skeleton";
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
}: {
  mode: "desktop" | "mobile";
  onContinue: () => void;
}) {
  const { items, removeItem, incQty, decQty } = useCart();
  const [productNames, setProductNames] = useState<Record<string, string | null>>({});
  const productSlugs = useMemo(() => [...new Set(items.filter((item) => item.kind === "product").map((item) => item.productSlug))].join("|"), [items]);
  useEffect(() => {
    if (!productSlugs) return;
    const controller = new AbortController();
    const slugs = productSlugs.split("|");
    void Promise.all(slugs.map(async (slug) => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/products?filters[slug][$eq]=${encodeURIComponent(slug)}`, { signal: controller.signal });
        if (!response.ok) return [slug, null] as const;
        const json = await response.json();
        const product = json.data?.[0];
        const name = product?.attributes?.productName ?? product?.productName;
        return [slug, typeof name === "string" ? name : null] as const;
      } catch {
        return [slug, null] as const;
      }
    })).then((entries) => {
      if (!controller.signal.aborted) setProductNames((previous) => ({ ...previous, ...Object.fromEntries(entries) }));
    });
    return () => controller.abort();
  }, [mode, productSlugs]);
  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.unitPrice * item.qty, 0),
    [items]
  );

  if (mode === "mobile") {
    return (
      <div className="flex min-h-0 flex-col bg-white px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-6 text-black tracking-[-0.07em] sm:px-8">
        <DrawerTitle className="pr-10 text-xl font-medium text-black">Resumen</DrawerTitle>
        <div className="mt-5 max-h-[min(32vh,260px)] overflow-y-auto">
          {items.length === 0 ? (
            <p className="py-4 text-sm text-black/55">No hay productos en el carrito.</p>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 border-t border-black/10 py-4 first:border-t-0 first:pt-0">
                <Image src={item.imageUrl} alt="" width={72} height={72} unoptimized className="h-16 w-16 shrink-0 rounded-[5px] bg-[#eee] object-cover min-[400px]:h-[72px] min-[400px]:w-[72px]" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 pt-1 text-sm leading-snug">
                      {item.kind === "product" && productNames[item.productSlug] === undefined ? <ProductNameSkeleton /> : (
                        <p className="break-words text-[#7d7d7d]">{item.kind === "product" ? productNames[item.productSlug] ?? item.variantName : item.variantName}</p>
                      )}
                      {item.kind === "product" && productNames[item.productSlug] && item.variantName.toLocaleLowerCase("es") !== productNames[item.productSlug]?.toLocaleLowerCase("es") && (
                        <p className="break-words text-[#7d7d7d]">{item.variantName}</p>
                      )}
                      <p className="mt-1 font-medium text-black tabular-nums">{formatSummaryPrice(item.unitPrice * item.qty)}</p>
                    </div>
                    <button type="button" onClick={() => removeItem(item.id)} aria-label={`Eliminar ${item.variantName}`} className="-mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-black/60 focus-visible:outline-2 focus-visible:outline-black"><X size={15} /></button>
                  </div>
                  {item.kind === "product" && <div className="mt-3 flex items-center justify-end gap-1">
                    <button type="button" onClick={() => decQty(item.id)} disabled={item.qty <= 1} aria-label={`Reducir cantidad de ${item.variantName}`} className="flex h-11 w-11 items-center justify-center rounded-full disabled:opacity-40"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e9e9e9]"><Minus size={14} /></span></button>
                    <span className="min-w-5 text-center text-sm tabular-nums">{item.qty}</span>
                    <button type="button" onClick={() => incQty(item.id)} aria-label={`Aumentar cantidad de ${item.variantName}`} className="flex h-11 w-11 items-center justify-center rounded-full"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e9e9e9]"><Plus size={14} /></span></button>
                  </div>}
                </div>
              </div>
            ))
          )}
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-black/25 pt-3 text-sm font-medium">
          <p>Subtotal</p>
          <p className="tabular-nums">{formatSummaryPrice(subtotal)}</p>
        </div>
        <button type="button" onClick={onContinue} disabled={items.length === 0} className="mt-5 min-h-14 w-full cursor-pointer rounded-[5px] bg-black px-4 text-base font-medium text-white disabled:cursor-not-allowed disabled:opacity-45">
          Continuar
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-white px-[22px] pb-7 pt-14 text-black tracking-[-0.07em]">
      <SheetTitle className="text-[40px] font-medium leading-none text-black">Resumen</SheetTitle>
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
                  unoptimized
                  className="h-20 w-20 shrink-0 bg-[#eee] object-cover"
                />
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 text-[15px] leading-snug">
                      {item.kind === "product" && productNames[item.productSlug] === undefined ? <ProductNameSkeleton /> : (
                        <p className="break-words">{item.kind === "product" ? productNames[item.productSlug] ?? item.variantName : "Impresión 3D"}</p>
                      )}
                      {(item.kind !== "product" || (productNames[item.productSlug] && item.variantName.toLocaleLowerCase("es") !== productNames[item.productSlug]?.toLocaleLowerCase("es"))) && (
                        <p className="break-words text-[#878787]">{item.variantName}</p>
                      )}
                    </div>
                    <button type="button" onClick={() => removeItem(item.id)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-black/5" aria-label={`Eliminar ${item.variantName}`}>
                      <X size={15} />
                    </button>
                  </div>
                  <div className="flex items-end justify-between gap-2">
                    <p className="text-[15px] tabular-nums">{formatSummaryPrice(item.unitPrice * item.qty)}</p>
                    {item.kind === "product" && <div className="flex items-center gap-2">
                      <button type="button" onClick={() => decQty(item.id)} disabled={item.qty <= 1} aria-label={`Reducir cantidad de ${item.variantName}`} className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eaeaea] disabled:opacity-40"><Minus size={14} /></button>
                      <span className="min-w-4 text-center text-sm tabular-nums">{item.qty}</span>
                      <button type="button" onClick={() => incQty(item.id)} aria-label={`Aumentar cantidad de ${item.variantName}`} className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eaeaea]"><Plus size={14} /></button>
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
          disabled={items.length === 0}
          className="mt-7 block min-h-14 w-full cursor-pointer rounded-[5px] bg-black px-4 text-base font-medium text-white transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Continuar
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
      className="group w-full  border bg-white p-5 text-left transition-colors hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-white disabled:hover:text-black"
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
  const { navigateWithTransition } = useNavigationTransition();
  const trigger = children ?? <SummaryTriggerCard />;

  const handleContinue = () => {
    setDesktopOpen(false);
    setMobileOpen(false);
    window.setTimeout(() => navigateWithTransition("/cart"), 120);
  };

  return (
    <>
      <div className="hidden lg:block">
        <Sheet open={desktopOpen} onOpenChange={setDesktopOpen}>
          <SheetTrigger asChild>{trigger}</SheetTrigger>
          <SheetContent
            side="right"
            aria-describedby={undefined}
            className="w-full overflow-hidden border-l-0 bg-white p-0 text-black [&>button]:right-5 [&>button]:top-6 [&>button]:z-10 [&>button]:rounded-full [&>button]:bg-[#eeeeee] [&>button]:p-2 [&>button]:text-black sm:w-[375px] sm:max-w-[375px]"
          >
            <CartSummaryContent mode="desktop" onContinue={handleContinue} />
          </SheetContent>
        </Sheet>
      </div>

      <div className="lg:hidden">
        <Drawer open={mobileOpen} onOpenChange={setMobileOpen} direction="bottom">
          <DrawerTrigger asChild>{trigger}</DrawerTrigger>
          <DrawerContent aria-describedby={undefined} className="max-h-[86vh] overflow-y-auto rounded-t-[10px] border-t-0 bg-white p-0 text-black [&>div:first-child]:hidden">
            <DrawerClose className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#eeeeee] text-black transition-colors hover:bg-[#dddddd]">
              <X size={22} />
              <span className="sr-only">Cerrar resumen</span>
            </DrawerClose>
            <CartSummaryContent mode="mobile" onContinue={handleContinue} />
          </DrawerContent>
        </Drawer>
      </div>
    </>
  );
}
