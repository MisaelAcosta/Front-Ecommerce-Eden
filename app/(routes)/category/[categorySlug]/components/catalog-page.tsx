"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ChevronDown, ChevronLeft, ChevronRight, CreditCard, MapPin, PackageCheck, Search, SlidersHorizontal, Truck } from "lucide-react";
import { useGetCategories } from "@/api/useGetCategories";
import { useGetCategoryProduct } from "@/api/useGetCategoryProducts";
import SmoothScroll from "@/components/animation_page/smooth-scroll";
import { buildFeaturedProductCardData, FeaturedProductCard } from "@/components/featured-products";
import { ProductCardSkeleton } from "@/components/skeleton-product";
import { PriceRangeSlider } from "@/components/ui/price-range-slider";
import { CatalogCategoriesSkeleton, CatalogPaginationSkeleton, CatalogTitleSkeleton, CatalogToolbarSkeleton } from "./catalog-skeleton";

type Sort = "default" | "price-asc" | "price-desc" | "recent";
const sorts: { value: Sort; label: string }[] = [
  { value: "default", label: "Relevancia" },
  { value: "price-asc", label: "Menor precio" },
  { value: "price-desc", label: "Mayor precio" },
  { value: "recent", label: "Más reciente" },
];

export default function CatalogPage() {
  const { categorySlug } = useParams<{ categorySlug: string }>();
  const router = useRouter();
  const [sub, setSub] = useState<{ category: string; slug: string } | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState<Sort>("default");
  const [page, setPage] = useState(1);
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [priceLimit, setPriceLimit] = useState<number | null>(null);
  const [debouncedPrice, setDebouncedPrice] = useState({ min: "", max: "" });
  const [newest, setNewest] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(categorySlug);
  const [hasLoadedProducts, setHasLoadedProducts] = useState(false);
  const { categories, loading: categoriesLoading, error: categoriesError } = useGetCategories();

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 350);
    return () => window.clearTimeout(timer);
  }, [search]);

  // Se consulta el precio más alto de todo el catálogo, no solo de la página visible.
  useEffect(() => {
    const controller = new AbortController();
    const base = process.env.NEXT_PUBLIC_BACKEND_URL;
    if (!base) return () => controller.abort();
    const params = new URLSearchParams({ "sort[0]": "price:desc", "pagination[pageSize]": "1", "fields[0]": "price" });
    fetch(`${base}/api/products?${params}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("No se pudo obtener el rango de precios.");
        return response.json();
      })
      .then((result) => {
        const product = result.data?.[0];
        const price = Number(product?.attributes?.price ?? product?.price);
        if (Number.isFinite(price) && price > 0) setPriceLimit(Math.ceil(price / 1000) * 1000);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) console.error("[price range]", error);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedPrice({ min, max }), 350);
    return () => window.clearTimeout(timer);
  }, [min, max]);

  const minPrice = debouncedPrice.min === "" ? undefined : Number(debouncedPrice.min);
  const maxPrice = debouncedPrice.max === "" ? undefined : Number(debouncedPrice.max);
  const invalidPrice = min !== "" && max !== "" && Number(min) > Number(max);
  const invalidDebouncedPrice = minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice;
  const sliderMaximum = priceLimit === null ? null : Math.max(priceLimit, Math.ceil(Math.max(Number(min) || 0, Number(max) || 0) / 1000) * 1000);
  const { products, loading, error, total, totalPages } = useGetCategoryProduct({
    categorySlug,
    subSlug: sub?.category === categorySlug ? sub.slug : null,
    searchTerm: debouncedSearch,
    page,
    pageSize: 9,
    sortBy: sort,
    minPrice: invalidDebouncedPrice ? undefined : minPrice,
    maxPrice: invalidDebouncedPrice ? undefined : maxPrice,
    newestOnly: newest,
  });
  useEffect(() => {
    if (!loading) setHasLoadedProducts(true);
  }, [loading]);
  const initialLoading = loading && !hasLoadedProducts;

  const chooseCategory = (slug: string, onlyNew = false) => {
    setSub(null);
    setNewest(onlyNew);
    setPage(1);
    setExpanded(slug);
    if (categorySlug !== slug) router.push(`/category/${slug}`);
  };

  const filters = (
    <div className="space-y-8">
      <label className="flex min-h-11 items-center gap-2 border-b border-black/15">
        <Search size={18} aria-hidden="true" />
        <span className="sr-only">Buscar productos</span>
        <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Buscar..." className="w-full bg-transparent py-2 text-base outline-none placeholder:text-[#818181]" />
      </label>
      <nav aria-label="Categorías de productos" className="flex flex-col text-lg">
        {categoriesLoading ? <CatalogCategoriesSkeleton /> : <>
        <button type="button" onClick={() => chooseCategory("todos-los-productos")} aria-pressed={categorySlug === "todos-los-productos" && !newest} className={`min-h-12 text-left ${categorySlug === "todos-los-productos" && !newest ? "text-black" : "text-[#818181]"}`}>{categorySlug === "todos-los-productos" && !newest && <span aria-hidden="true" className="mr-2 inline-block size-1.5 rounded-full bg-black align-middle" />}Todos los productos</button>
        <button type="button" onClick={() => chooseCategory("todos-los-productos", true)} aria-pressed={newest} className={`min-h-12 text-left ${newest ? "text-black" : "text-[#818181]"}`}>{newest && <span aria-hidden="true" className="mr-2 inline-block size-1.5 rounded-full bg-black align-middle" />}Novedades</button>
        {categoriesError && <p className="py-3 text-sm">No se pudieron cargar las categorías.</p>}
        {categories.map((category) => {
          const open = expanded === category.slug;
          const active = categorySlug === category.slug && !newest;
          return (
            <div key={category.id} className="border-b border-black/10">
              <div className="flex items-center">
                <button type="button" onClick={() => chooseCategory(category.slug)} aria-pressed={active} className={`min-h-12 flex-1 text-left ${active ? "text-black" : "text-[#818181]"}`}>{active && <span aria-hidden="true" className="mr-2 inline-block size-1.5 rounded-full bg-black align-middle" />}{category.categoryName}</button>
                {!!category.subcategories?.length && <button type="button" aria-label={`${open ? "Ocultar" : "Mostrar"} subcategorías de ${category.categoryName}`} aria-expanded={open} onClick={() => setExpanded(open ? null : category.slug)} className="flex h-11 w-11 items-center justify-center"><ChevronDown size={16} className={open ? "rotate-180" : ""} /></button>}
              </div>
              {open && active && !!category.subcategories?.length && <div className="flex flex-col border-l border-black/15 pl-4 pb-3">
                {category.subcategories.map((item) => <button key={item.id} type="button" onClick={() => { setSub({ category: category.slug, slug: item.slug }); setPage(1); }} className={`min-h-10 text-left text-base ${sub?.category === category.slug && sub.slug === item.slug ? "text-black" : "text-[#818181]"}`}>{item.categoryName}</button>)}
              </div>}
            </div>
          );
        })}
        </>}
      </nav>
      <fieldset>
        <legend className="mb-4 text-lg">Precio</legend>
        {sliderMaximum !== null && (
          <PriceRangeSlider
            maximum={sliderMaximum}
            value={[Math.min(Number(min) || 0, sliderMaximum), max === "" ? sliderMaximum : Math.min(Number(max) || 0, sliderMaximum)]}
            disabled={invalidPrice}
            onChange={([lower, upper]) => {
              setMin(lower === 0 ? "" : String(lower));
              setMax(upper === sliderMaximum ? "" : String(upper));
              setPage(1);
            }}
          />
        )}
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm text-[#666]">Desde
            <input type="number" min="0" inputMode="numeric" value={min} onChange={(event) => { setMin(event.target.value); setPage(1); }} placeholder="$ 0" className="mt-1 h-11 w-full rounded-[5px] border border-black/20 px-2 text-base text-black outline-none focus:border-black" />
          </label>
          <label className="text-sm text-[#666]">Hasta
            <input type="number" min="0" inputMode="numeric" value={max} onChange={(event) => { setMax(event.target.value); setPage(1); }} placeholder="Sin límite" className="mt-1 h-11 w-full rounded-[5px] border border-black/20 px-2 text-base text-black outline-none focus:border-black" />
          </label>
        </div>
        {invalidPrice && <p role="alert" className="mt-2 text-sm text-red-700">El precio mínimo no puede superar el máximo.</p>}
      </fieldset>
    </div>
  );

  return (
    <SmoothScroll>
      <main className="bg-white pt-32 text-black tracking-[-0.07em] lg:pt-40">
        <div className="mx-auto max-w-[1600px] px-4 pb-24 sm:px-6 lg:px-10 lg:pb-32">
          {initialLoading ? <CatalogTitleSkeleton /> : <h1 className="mb-12 text-center text-5xl font-medium leading-none sm:text-6xl lg:mb-20 lg:text-[96px]">Catálogo</h1>}
          <div className="grid gap-8 lg:grid-cols-[224px_minmax(0,1fr)] lg:gap-16">
            <aside className="hidden lg:block">{filters}</aside>
            <div className="min-w-0">
              <details className="mb-5 lg:hidden">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 border-b border-black/15 text-lg [&::-webkit-details-marker]:hidden"><SlidersHorizontal size={18} /> Buscar y filtrar <ChevronDown size={16} className="ml-auto" /></summary>
                <div className="py-5">{filters}</div>
              </details>
              {initialLoading ? <CatalogToolbarSkeleton /> : <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <p aria-live="polite" className="text-base text-[#818181]">{loading ? "Cargando productos..." : `${products.length} de ${total} ${total === 1 ? "producto" : "productos"}`}</p>
                <label className="flex min-h-11 items-center gap-2 text-base">
                  <span>Ordenar por:</span>
                  <select aria-label="Ordenar productos" value={sort} onChange={(event) => { setSort(event.target.value as Sort); setPage(1); }} className="max-w-[150px] cursor-pointer bg-transparent py-2 text-[#666] outline-none focus-visible:ring-2 focus-visible:ring-black">
                    {sorts.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </label>
              </div>}
              {error ? <p role="alert" className="py-12">No se pudieron cargar los productos. Inténtalo nuevamente más tarde.</p> : loading ? (
                <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">{Array.from({ length: 9 }, (_, index) => <ProductCardSkeleton key={index} className="!aspect-[5/6] sm:!aspect-square" />)}</div>
              ) : products.length === 0 ? (
                <p className="py-12 text-[#666]">No encontramos productos con estos filtros.</p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                  {products.map((product) => <FeaturedProductCard key={product.id} grid product={buildFeaturedProductCardData(product)} onOpenProduct={(slug) => { if (slug) router.push(`/product/${slug}`); }} />)}
                </div>
              )}
              {initialLoading && <CatalogPaginationSkeleton />}
              {!loading && !error && totalPages > 1 && <nav aria-label="Paginación del catálogo" className="mt-7 flex flex-wrap items-center justify-between gap-4">
                <span className="text-[#818181]">Página {page} de {totalPages}</span>
                <div className="flex items-center gap-1">
                  <button type="button" aria-label="Página anterior" disabled={page <= 1} onClick={() => setPage(page - 1)} className="flex h-11 w-11 items-center justify-center rounded-[5px] border border-black/20 disabled:opacity-25"><ChevronLeft size={18} /></button>
                  {Array.from({ length: totalPages }, (_, index) => index + 1).filter((number) => number === 1 || number === totalPages || Math.abs(number - page) <= 1).map((number, index, pages) => <span key={number} className="flex items-center">{index > 0 && number - pages[index - 1] > 1 && <span className="px-1">…</span>}<button type="button" aria-label={`Página ${number}`} aria-current={page === number ? "page" : undefined} onClick={() => setPage(number)} className={`h-11 w-11 rounded-[5px] ${page === number ? "bg-black text-white" : "text-black/70"}`}>{number}</button></span>)}
                  <button type="button" aria-label="Página siguiente" disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="flex h-11 w-11 items-center justify-center rounded-[5px] border border-black/20 disabled:opacity-25"><ChevronRight size={18} /></button>
                </div>
              </nav>}
            </div>
          </div>
        </div>
        <section aria-labelledby="catalog-benefits-title" className="bg-[#ededed] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
          <div className="mx-auto max-w-[1350px]">
            <h2 id="catalog-benefits-title" className="text-center text-3xl font-medium leading-tight text-[#454545] sm:text-4xl lg:text-5xl">¿Por qué comprar en eden.cl?</h2>
            <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:mt-16 lg:grid-cols-4">
              {[
                { icon: CreditCard, label: "Pago seguro" },
                { icon: MapPin, label: "Productos hechos en Chile" },
                { icon: Truck, label: "Envíos a todo Chile" },
                { icon: PackageCheck, label: "Despacho en 1–3 días hábiles" },
              ].map(({ icon: Icon, label }) => (
                <li key={label} className="flex flex-col items-center gap-5 text-center text-base sm:text-lg lg:text-xl">
                  <Icon aria-hidden="true" size={32} strokeWidth={1.5} />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </SmoothScroll>
  );
}
