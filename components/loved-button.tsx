"use client";

import { Bookmark, Heart } from "lucide-react";
import { useLoved, LovedProduct } from "@/hooks/use-loved";
import clsx from "clsx";

type LovedButtonProps = {
  product: LovedProduct;
  variant?: "heart" | "bookmark";
};

export const LovedButton = ({ product, variant = "heart" }: LovedButtonProps) => {
  const toggleLoved = useLoved((s) => s.toggleLoved);
  const isLoved = useLoved((s) => s.isLoved(product.id));

  return (
    <button
      type="button"
      aria-label={isLoved ? `Quitar ${product.title} de favoritos` : `Guardar ${product.title} en favoritos`}
      aria-pressed={isLoved}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleLoved(product);
      }}
      className={clsx("ml-auto flex items-center justify-end", variant === "bookmark" && "h-11 w-11 justify-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black")}
    >
      {variant === "bookmark" ? (
        <Bookmark
          size={20}
          strokeWidth={1.5}
          aria-hidden="true"
          className={isLoved ? "fill-black text-black" : "text-[#818181]"}
        />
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
