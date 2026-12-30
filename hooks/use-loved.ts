"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type LovedProduct = {
  id: number;
  title: string;
  secondaryName: string | null;
  price: number;
  imageUrl?: string | null;
  slug: string;
};

type LovedState = {
  items: LovedProduct[];
  toggleLoved: (product: LovedProduct) => "added" | "removed";
  isLoved: (id: number) => boolean;
  removeLoved: (id: number) => void;
};

export const useLoved = create<LovedState>()(
  persist(
    (set, get) => ({
      items: [],

      toggleLoved: (product) => {
        const exists = get().items.some((p) => p.id === product.id);
        const status = exists ? "removed" : "added";

        set({
          items: exists
            ? get().items.filter((p) => p.id !== product.id)
            : [...get().items, product],
        });

        return status;
      },

      removeLoved: (id) => {
        set({
          items: get().items.filter((p) => p.id !== id),
        });

      },

      isLoved: (id) => {
        return get().items.some((p) => p.id === id);
      },
    }),
    {
      name: "loved-products", // localStorage
    }
  )
);
