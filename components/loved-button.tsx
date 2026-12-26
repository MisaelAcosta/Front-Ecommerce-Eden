"use client";

import { Bookmark, Heart } from "lucide-react";
import { useLoved, LovedProduct } from "@/hooks/use-loved";
import clsx from "clsx";
import hoverStyles from "./product-card-hover.module.css";
import { setCircularHoverOrigin } from "./circular-hover-origin";
import { useCircularTouchFeedback } from "./use-circular-touch-feedback";

type LovedButtonProps = {
  product: LovedProduct;
  variant?: "heart" | "bookmark";
  circularHover?: boolean;
};

export const LovedButton = ({ product, variant = "heart", circularHover = false }: LovedButtonProps) => {
  const toggleLoved = useLoved((s) => s.toggleLoved);
  const isLoved = useLoved((s) => s.isLoved(product.id));
  const touchFeedback = useCircularTouchFeedback(circularHover && variant === "bookmark");

  return (
    <button
      type="button"
      aria-label={isLoved ? `Quitar ${product.title} de favoritos` : `Guardar ${product.title} en favoritos`}
      aria-pressed={isLoved}
      onPointerEnter={circularHover ? (event) => { if (event.pointerType === "mouse") setCircularHoverOrigin(event); } : undefined}
      onPointerDown={touchFeedback.onPointerDown}
      onPointerCancel={touchFeedback.onPointerCancel}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        touchFeedback.onClick(e);
        toggleLoved(product);
      }}
      className={clsx("ml-auto flex items-center justify-end", variant === "bookmark" && "h-11 w-11 justify-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black", circularHover && hoverStyles.trigger)}
    >
      {variant === "bookmark" ? (
        <span data-circular-surface={circularHover ? "" : undefined} className={clsx(circularHover && `flex h-9 w-9 items-center justify-center rounded-full ${hoverStyles.surface}`)}>
        <Bookmark
          size={20}
          strokeWidth={1.5}
          aria-hidden="true"
          className={clsx(isLoved ? "fill-black text-black" : "text-[#818181]", circularHover && hoverStyles.icon, circularHover && isLoved && hoverStyles.selected)}
        />
        </span>
      ) : (
      <Heart
        width={20}
        strokeWidth={1.5}
        className={clsx(
          "transition-colors items-right  ht justify-right",
          isLoved ? "fill-black text-black" : "text-black/40 hover:fill-black"
        )}
      />
      )}
    </button>
  );
};
