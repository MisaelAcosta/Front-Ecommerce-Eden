"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Gamepad2, PanelsTopLeft } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useGetCategories } from "@/api/useGetCategories";
import type { CategoryType } from "@/types/category";
import { canOptimizeCloudinaryImage, cloudinaryImageLoader, toAbsUrl } from "@/lib/media";
import { HomeCategoriesSkeleton } from "@/components/home-skeleton";
import { ScrollTextReveal } from "@/components/animation_page/scroll-text-reveal";
import entrance from "@/components/animation_page/content-entrance.module.css";

const categoryVisuals = [
  { key: "libros", label: "Libros", matches: ["libros", "libro"], image: "/category/figma-libros.png", icon: BookOpen },
  { key: "soporte", label: "Soportes", matches: ["soporte", "soportes"], image: "/category/figma-soportes.png", icon: PanelsTopLeft },
  { key: "geek", label: "Geek", matches: ["geek"], image: "/category/figma-geek.png", icon: Gamepad2 },
] as const;

type CategoryKey = (typeof categoryVisuals)[number]["key"];

function normalizeText(value: string | null | undefined) {
  return (value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
}

function buildCategoryCards(categories: CategoryType[]) {
  return categoryVisuals.map((visual) => {
    const category = categories.find((item) =>
      visual.matches.some((match) =>
        normalizeText(item.slug).includes(match) || normalizeText(item.categoryName).includes(match)
      )
    );
    const image = category?.mainImages?.[0] ?? category?.mainImage;
    return {
      ...visual,
      label: category?.categoryName || visual.label,
      description: category?.description?.trim() || "",
      href: category?.slug ? `/category/${category.slug}` : null,
      image: toAbsUrl(image?.url) || visual.image,
    };
  });
}

export default function ChooseCategory() {
  const { categories, loading, error } = useGetCategories();
  const cards = useMemo(() => buildCategoryCards(categories), [categories]);
  const [activeKey, setActiveKey] = useState<CategoryKey>("libros");
  const reducedMotion = useReducedMotion();

  return (
    <section className="mx-auto max-w-[1350px] bg-white px-4 py-10 sm:px-6 sm:py-14 lg:px-8 2xl:px-0">
      <h3
        className="mb-7 text-2xl font-semibold tracking-[-0.07em] text-[#030616] sm:mb-9 sm:text-5xl sm:leading-[40px]"
      >
        <ScrollTextReveal text="Categorías" />
      </h3>

      {error && <p role="status" className="mb-4 text-sm text-red-600">No se pudieron cargar las categorías.</p>}
      {loading ? (
        <HomeCategoriesSkeleton />
      ) : (
        <div className="flex flex-col gap-[10px] md:h-[495px] md:flex-row">
          {cards.map((category) => {
            const active = category.key === activeKey;
            const Icon = category.icon;
            return (
              <motion.article
                key={category.key}
                layout={!reducedMotion}
                transition={{ duration: reducedMotion ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
                className={`relative min-w-0 overflow-hidden rounded-[10px] bg-zinc-200 ${active ? "h-[360px] md:h-full md:flex-[2.4]" : "h-24 md:h-full md:flex-1"}`}
              >
                <Image
                  src={category.image}
                  alt=""
                  fill
                  loader={canOptimizeCloudinaryImage(category.image) ? cloudinaryImageLoader : undefined}
                  unoptimized={!canOptimizeCloudinaryImage(category.image)}
                  sizes="(max-width: 767px) 100vw, (max-width: 1200px) 60vw, 724px"
                  className={`${entrance.image} object-cover transition-[filter,transform] duration-500 motion-reduce:transition-none ${active ? "" : "scale-105 blur-[4px]"}`}
                />
                <div aria-hidden="true" className={`absolute inset-0 transition-colors duration-500 motion-reduce:transition-none ${active ? "bg-gradient-to-tr from-black/65 via-black/35 to-transparent" : "bg-black/40"}`} />
                {!active && (
                  <button
                    type="button"
                    onClick={() => setActiveKey(category.key)}
                    aria-label={`Abrir categoría ${category.label}`}
                    aria-expanded={false}
                    className="absolute inset-0 z-10 w-full cursor-pointer rounded-[10px] text-left focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
                  />
                )}
                <div className="pointer-events-none absolute left-4 right-4 top-4 flex items-center gap-3 text-white sm:left-6 sm:top-6 lg:left-[34px] lg:top-[33px]">
                  {active && (
                    <span className="flex h-10 w-12 shrink-0 items-center justify-center rounded-[10px] bg-white text-black">
                      <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                    </span>
                  )}
                  <h4 className={`${entrance.text} truncate text-2xl font-semibold leading-tight tracking-[-0.07em] lg:text-4xl`}>{category.label}</h4>
                </div>

                {active ? (
                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3 text-white sm:bottom-6 sm:left-6 sm:right-6 lg:bottom-[29px] lg:left-[34px] lg:right-[34px]">
                    {category.description && <p className={`${entrance.text} max-w-[323px] text-sm leading-snug tracking-[-0.07em] sm:text-base lg:text-xl`}>{category.description}</p>}
                    {category.href && (
                      <Link href={category.href} className="group/category-link ml-auto flex shrink-0 items-center gap-3 text-base font-medium tracking-[-0.07em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-xl">
                        <span className={entrance.text}>Ver más</span>
                        <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-white text-black"><ArrowUpRight size={20} aria-hidden="true" className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover/category-link:translate-x-0.5 motion-safe:group-hover/category-link:-translate-y-0.5" /></span>
                      </Link>
                    )}
                  </div>
                ) : (
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-[10px] bg-white text-black sm:bottom-6 sm:right-6">
                    <ArrowRight size={20} />
                  </span>
                )}
              </motion.article>
            );
          })}
        </div>
      )}
    </section>
  );
}
