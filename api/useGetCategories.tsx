"use client";

import { useEffect, useState } from "react";
import type { CategoryType } from "@/types/category";

type HookReturn = {
  categories: CategoryType[];
  loading: boolean;
  error: boolean;
};

type CategoryImage = {
  url: string;
  alternativeText?: string | null;
};

type RawMedia = {
  url?: string;
  alternativeText?: string | null;
  attributes?: RawMedia;
  data?: RawMedia | RawMedia[] | null;
};
type RawSubcategory = {
  id: number;
  categoryName?: string;
  slug?: string;
  attributes?: RawSubcategory;
};
type RawSubcategoryRelation = RawSubcategory[] | { data?: RawSubcategory[] } | null;
type RawCategory = {
  id: number;
  attributes?: RawCategory;
  categoryName?: string;
  slug?: string;
  description?: string | null;
  isFeatured?: boolean | null;
  mainImage?: RawMedia | RawMedia[] | null;
  sub_categories?: RawSubcategoryRelation;
};

function normalizeMediaImage(media: RawMedia | null | undefined): CategoryImage | null {
  const candidate = media?.attributes ?? media;

  if (!candidate?.url) {
    return null;
  }

  return {
    url: candidate.url,
    alternativeText: candidate.alternativeText ?? null,
  };
}

function normalizeMediaList(media: RawMedia | RawMedia[] | null | undefined): CategoryImage[] {
  if (!media) return [];

  if (Array.isArray(media)) {
    return media
      .map((item) => normalizeMediaImage(item))
      .filter(Boolean) as CategoryImage[];
  }

  if (Array.isArray(media.data)) {
    return media.data
      .map((item: RawMedia) => normalizeMediaImage(item))
      .filter(Boolean) as CategoryImage[];
  }

  const single = normalizeMediaImage(media.data ?? media);
  return single ? [single] : [];
}

function normalizeSubcategories(raw: RawSubcategoryRelation | undefined): CategoryType["subcategories"] {
  if (Array.isArray(raw)) {
    return raw.map((sub: RawSubcategory) => ({
      id: sub.id,
      categoryName: sub.categoryName ?? "",
      slug: sub.slug ?? String(sub.id),
    }));
  }

  if (Array.isArray(raw?.data)) {
    return raw.data.map((subWrap: RawSubcategory) => {
      const sub = subWrap.attributes ?? subWrap;

      return {
        id: subWrap.id,
        categoryName: sub.categoryName ?? "",
        slug: sub.slug ?? String(subWrap.id),
      };
    });
  }

  return [];
}

// La lista se comparte entre montajes en el navegador y se actualiza periódicamente.
const CATEGORIES_CACHE_MS = 5 * 60 * 1000;
let cachedCategories: CategoryType[] | null = null;
let cachedAt = 0;
let pendingCategories: Promise<CategoryType[]> | null = null;

function fetchCategories(): Promise<CategoryType[]> {
  if (pendingCategories) return pendingCategories;

  pendingCategories = (async () => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/categories?populate[mainImage]=true&populate[sub_categories]=true`,
      { method: "GET", headers: { "Content-Type": "application/json" } }
    );

    if (!res.ok) throw new Error("Bad response from categories");

    const json = await res.json();
    const mapped: CategoryType[] =
      json?.data?.map((rawItem: RawCategory) => {
        const item = rawItem.attributes ?? rawItem;
        const mainImages = normalizeMediaList(item.mainImage);
        return {
          id: rawItem.id,
          categoryName: item.categoryName ?? "",
          slug: item.slug ?? String(rawItem.id),
          description: item.description ?? null,
          isFeatured: item.isFeatured ?? null,
          mainImage: mainImages[0] ?? null,
          mainImages,
          subcategories: normalizeSubcategories(item.sub_categories),
        };
      }) ?? [];

    cachedCategories = mapped;
    cachedAt = Date.now();
    return mapped;
  })().finally(() => {
    pendingCategories = null;
  });
  return pendingCategories;
}

export const useGetCategories = (): HookReturn => {
  const [categories, setCategories] = useState<CategoryType[]>(() => cachedCategories ?? []);
  const [loading, setLoading] = useState<boolean>(() => cachedCategories === null);
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const loadCategories = async () => {
      if (cachedCategories !== null && Date.now() - cachedAt < CATEGORIES_CACHE_MS) {
        setCategories(cachedCategories);
        setLoading(false);
        return;
      }

      try {
        const mapped = await fetchCategories();
        if (!active) return;
        setCategories(mapped);
        setError(false);
      } catch (err) {
        console.error("[useGetCategories] ERROR ===>", err);
        if (active && cachedCategories === null) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadCategories();
    return () => { active = false; };
  }, []);

  return { categories, loading, error };
};
