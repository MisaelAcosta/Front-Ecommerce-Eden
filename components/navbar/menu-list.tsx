"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import localFont from "next/font/local";
import TransitionLink from "@/components/transition-link";
import ScrambleHover from "@/components/fancy/text/scramble-hover";
import { useGetCategories } from "@/api/useGetCategories";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  PRIMARY_NAV_ITEMS,
  isNavItemCurrent,
} from "@/components/navbar/navbar-config";
import { toAbsUrl } from "@/lib/media";
import { cn } from "@/lib/utils";

const desktopNavFont = localFont({
  src: "../fonts/KHInterferenceTRIAL-Light.otf",
  display: "swap",
});

type MenuListProps = {
  pathname: string;
};

// Los enlaces secundarios mantienen el efecto de texto existente. Catálogo usa
// un trigger de shadcn porque necesita abrir su panel al pasar el cursor.
const animatedDesktopLinks = new Set(["/servicio", "/cotiza"]);

const CatalogMenu = ({ pathname }: { pathname: string }) => {
  // Fuente única de categorías para el desplegable. Se limita a cinco para
  // conservar la altura y el ritmo visual del panel de escritorio.
  const { categories, loading } = useGetCategories();
  const catalogCategories = categories.slice(0, 5);

  // La categoría activa cambia al recorrer la lista con mouse o teclado; su
  // imagen se muestra en el panel derecho sin necesidad de recargar datos.
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const activeCategory =
    catalogCategories.find((category) => category.slug === activeSlug) ??
    catalogCategories[0];
  const activeImage = toAbsUrl(activeCategory?.mainImage?.url) ?? "/frog.png";
  const catalogIsCurrent =
    pathname.startsWith("/category/") || pathname.startsWith("/product");

  return (
    <NavigationMenuItem value="catalog">
      {/* Trigger nativo de NavigationMenu: Radix abre este contenido con hover,
          foco de teclado y toque, sin afectar el menú móvil. */}
      <NavigationMenuTrigger
        className={cn(
          desktopNavFont.className,
          "h-auto bg-transparent px-3 py-2 text-[12px] font-normal tracking-[0.24em] text-white/80 hover:bg-transparent hover:text-[#C0FF01] focus:bg-transparent xl:text-[13px]",
          catalogIsCurrent && "text-[#C0FF01]"
        )}
      >
        CATALOGO
      </NavigationMenuTrigger>

      {/* PANEL BAJO NAVBAR: se alinea horizontalmente con el trigger Catálogo.
          El offset de 24 px lo inicia después de la barra, evitando superponerla. */}
      <NavigationMenuContent className={cn(
        desktopNavFont.className,
        "!left-0 !top-[calc(100%+24px)] !mt-0 w-[650px] rounded-[10px] border border-white/10 !bg-[rgba(34,34,34,0.76)] p-0 !text-white shadow-2xl backdrop-blur-xs"
      )}>
        <div className="grid grid-cols-[1fr_260px]">
          <div className="p-3">
            

            <div className="space-y-1">
              {loading && (
                <div className="space-y-2 px-3 py-2" aria-label="Cargando categorías">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="h-9 animate-pulse bg-white/10" />
                  ))}
                </div>
              )}

              {!loading &&
                catalogCategories.map((category, index) => (
                  <TransitionLink
                    key={category.id}
                    href={`/category/${category.slug}`}
                    onMouseEnter={() => setActiveSlug(category.slug)}
                    onFocus={() => setActiveSlug(category.slug)}
                    className={cn(
                      "group flex items-center justify-between gap-4 px-3 py-3 transition-colors  hover:text-[#C0FF01] focus:bg-white/10 focus:text-[#C0FF01] focus:outline-none",
                      // SEPARADOR DE CATEGORÍAS: no se dibuja bajo la última fila.
                      index < catalogCategories.length - 1 && "border-b border-white/15"
                    )}
                  >
                    <span className="block text-[13px] font-semibold uppercase 
                    tracking-[0.08em]">
                      {category.categoryName}
                    </span>
                    <span aria-hidden="true" className="text-base leading-none">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </TransitionLink>
                ))}

              {!loading && catalogCategories.length === 0 && (
                <p className="px-3 py-4 text-xs text-white/60">
                  Las categorías estarán disponibles pronto.
                </p>
              )}
            </div>

            <TransitionLink
              href="/category/todos-los-productos"
              className="mt-3 inline-flex px-3 py-2 text-[11px] font-semibold 
              uppercase tracking-[0.14em] text-white/70 transition-colors
               hover:text-[#C0FF01]"
            >
              Ver todo el catálogo 
            </TransitionLink>
          </div>

          <TransitionLink
            href={
              activeCategory
                ? `/category/${activeCategory.slug}`
                : "/category/todos-los-productos"
            }
            className="group relative m-3 ml-0 block min-h-[242px] overflow-hidden bg-[#dfdfdc]"
          >
            <Image
              src={activeImage}
              alt={
                activeCategory?.mainImage?.alternativeText ??
                activeCategory?.categoryName ??
                "Categorías de Eden"
              }
              fill
              sizes="260px"
              unoptimized
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-4 pt-12 text-white">
              <p className="text-[10px] tracking-[0.2em] text-white/65">CATEGORÍA</p>
              <p className="mt-1 text-lg font-semibold uppercase leading-none">
                {activeCategory?.categoryName ?? "Catálogo"}
              </p>
            </div>
          </TransitionLink>
        </div>
      </NavigationMenuContent>
    </NavigationMenuItem>
  );
};

const MenuList = ({ pathname }: MenuListProps) => {
  // Radix expone el item abierto por `value`; solo Catálogo activa el velo
  // desenfocado que mantiene el foco visual sobre su mega menú.
  const [openMenuValue, setOpenMenuValue] = useState("");
  const isCatalogMenuOpen = openMenuValue === "catalog";

  return (
    <nav className="relative" aria-label="Navegacion principal del escritorio">
      {/* VELO GLOBAL: se monta en `document.body` para cubrir y desenfocar toda
          la página. `z-40` lo deja bajo el navbar (z-50) y bajo este panel. */}
      {isCatalogMenuOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-40 bg-black/15 backdrop-blur-sm"
          />,
          document.body
        )}

      <NavigationMenu
        viewport={false}
        value={openMenuValue}
        onValueChange={setOpenMenuValue}
        className="relative z-10"
      >
        <NavigationMenuList className="flex-wrap justify-start gap-2 xl:gap-3">
          {/* Catálogo es el único enlace con mega menú; los demás conservan
              la navegación simple para no cambiar su comportamiento. */}
          <CatalogMenu pathname={pathname} />

          {PRIMARY_NAV_ITEMS.filter(
            (item) =>
              item.href !== "/" && item.href !== "/category/todos-los-productos"
          ).map((item) => {
            const isCurrent = isNavItemCurrent(pathname, item);

            return (
              <NavigationMenuItem key={item.href}>
                <TransitionLink
                  href={item.href}
                  className={cn(
                    desktopNavFont.className,
                    "group relative inline-flex items-center px-3 py-2 text-[12px] tracking-[0.24em] transition-colors duration-300 xl:text-[13px]",
                    isCurrent
                      ? "text-[#C0FF01]"
                      : "text-white/80 hover:text-[#C0FF01]"
                  )}
                >
                  {animatedDesktopLinks.has(item.href) ? (
                    <ScrambleHover
                      text={item.label}
                      className="leading-none"
                      scrambledClassName="opacity-70"
                      scrambleSpeed={32}
                      maxIterations={15}
                    />
                  ) : (
                    item.label
                  )}
                </TransitionLink>
              </NavigationMenuItem>
            );
          })}
        </NavigationMenuList>
      </NavigationMenu>
    </nav>
  );
};

export default MenuList;
