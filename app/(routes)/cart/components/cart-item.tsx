"use client";

import Image from "next/image";
import { Minus, Plus, X } from "lucide-react";
import { RollingNumber } from "@/components/ui/microkit-rolling-number-stepper";
import { useCart } from "@/hooks/use-cart";
import type { CartLine } from "@/types/cart";
import { formatPrice } from "@/lib/formatPrice";
import { useNavigationTransition } from "@/components/navigation-transition-provider";
import { useState } from "react";
import { SummarySkeleton } from "./summary-skeleton";
import { useCartProductDetails } from "@/hooks/use-cart-product-details";

interface CartItemProps {
  item: CartLine;
}

function formatCm(mm: number) {
  return (mm / 10).toFixed(1);
}

function getPrintQuoteDimensionsLabel(item: CartLine) {
  if (item.kind !== "print-quote" || !item.printQuote.dimensions) {
    return "Medidas pendientes";
  }

  const { x, y, z } = item.printQuote.dimensions;

  return `${formatCm(x)} x ${formatCm(y)} x ${formatCm(z)} cm`;
}

const CartItem = ({ item }: CartItemProps) => {
  const { navigateWithTransition } = useNavigationTransition();
  const { removeItem, incQty, decQty } = useCart();
  const isPrintQuote = item.kind === "print-quote";
  const productDetails = useCartProductDetails([item]);
  const details = item.kind === "product" ? productDetails[item.productSlug] : null;
  const title = item.kind === "product" ? item.productName ?? details?.productName ?? item.variantName : item.variantName;
  const subtitle = item.kind === "product" ? item.productSubtitle ?? details?.productSubtitle : null;
  const category = item.kind === "product" ? details?.categoryName ?? item.categoryName : null;
  const [loadedImage, setLoadedImage] = useState<string | null>(null);
  const destination = isPrintQuote ? "/cotiza" : `/product/${item.productSlug}`;

  return (
    <li className="flex items-start gap-3 py-5 sm:gap-5 sm:py-6">
      {/* La cotización 3D navega de vuelta a /cotiza; los productos normales conservan su detalle. */}
      <button
        type="button"
        onClick={() => navigateWithTransition(destination)}
        aria-label={`Ver ${item.variantName}`}
        className="relative shrink-0 cursor-pointer overflow-hidden rounded-[5px] bg-[#ededed] focus-visible:outline-2 focus-visible:outline-black"
      >
        <Image
          src={item.imageUrl}
          alt={item.variantName}
          width={112}
          height={112}
          unoptimized
          onLoad={() => setLoadedImage(item.imageUrl)}
          onError={() => setLoadedImage(item.imageUrl)}
          className="h-20 w-20 object-contain sm:h-28 sm:w-28"
        />
        {loadedImage !== item.imageUrl && <SummarySkeleton aria-hidden="true" className="absolute inset-0 rounded-[5px] bg-gradient-to-r from-[#c5c5c5] to-[#dedede] motion-reduce:!animate-none" />}
      </button>

      <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row 
      sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2
            className="break-words text-sm leading-snug text-black sm:text-lg"
          >
            {title}
          </h2>
          {subtitle && <p className="mt-1 break-words text-sm text-black/60">{subtitle}</p>}
          {item.kind === "product" && item.variantName && <p className="mt-1 break-words text-sm text-black/60">Opción: {item.variantName}</p>}
          {category && <p className="mt-1 break-words text-sm text-black/60">Categoría: {category}</p>}

          {isPrintQuote ? (
            <div className="mt-2 space-y-1">
              <p
                  className="text-sm text-black/60"
              >
                {getPrintQuoteDimensionsLabel(item)}
              </p>
              <p
                  className="text-sm text-black/60"
              >
                {item.printQuote.selectedColor} · {item.printQuote.postProcessLabel}
              </p>
            </div>
          ) : (
            <div className="mt-2 flex items-center gap-2">
              <button
                onClick={() => decQty(item.id)}
                disabled={item.qty <= 1}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#eee] transition-colors hover:bg-[#ddd] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Disminuir cantidad"
                type="button"
              >
                <Minus size={14} />
              </button>

              <RollingNumber value={item.qty} className="w-6 text-center text-sm" />

              <button
                onClick={() => incQty(item.id)}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#eee] transition-colors hover:bg-[#ddd]"
                aria-label="Aumentar cantidad"
                type="button"
              >
                <Plus size={14} />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 
        sm:justify-end">
          <p
            className="whitespace-nowrap text-sm font-semibold text-black sm:text-base"
          >
            {formatPrice(item.unitPrice * item.qty)}
          </p>

          <button
            onClick={() => removeItem(item.id)}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-black/60 transition-colors hover:bg-[#eee] hover:text-black"
            aria-label="Eliminar producto"
            type="button"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </li>
  );
};

export default CartItem;
