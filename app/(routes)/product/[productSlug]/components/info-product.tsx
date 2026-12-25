"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/formatPrice";
import { ProductType } from "@/types/product";
import { VariantType } from "@/types/variant";
import { PromotionType } from "@/types/promotion";
import { ArrowLeft, Bookmark, ChevronLeft, ChevronRight, Minus, Plus, Search, X } from "lucide-react";
import { useLoved } from "@/hooks/use-loved";
import { useNavigationTransition } from "@/components/navigation-transition-provider";
import { toast } from "sonner";

import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  type CarouselApi,
} from "@/components/ui/carousel";

export type InfoProductProps = {
  // Producto que se muestra en la ficha.
  product: ProductType;
  // Variantes consultadas desde Strapi para seleccionar color, modelo o material.
  variantsData?: VariantType[] | null;
};

type ProductWithOptionalAttributes = ProductType & {
  id?: number;
  attributes?: {
    id?: number;
  };
};

type ImageLike = {
  id?: number | string;
  url?: string | null;
  width?: number | null;
  height?: number | null;
};

type ImageInput = ImageLike | ImageLike[] | null | undefined;

/* ----------------------- helpers de promociones ----------------------- */

function isPromoActive(p: PromotionType, now = new Date()) {
  if (!p.active) return false;
  const start = p.startAt ? new Date(p.startAt) : null;
  const end = p.endAt ? new Date(p.endAt) : null;
  if (start && now < start) return false;
  if (end && now > end) return false;
  return true;
}

function applyPromo(basePrice: number, promo: PromotionType | null) {
  if (!promo) return basePrice;

  const val = Number(promo.value || 0);
  let discount = 0;

  if (val <= 1) {
    discount = basePrice * val;
  } else if (val <= 100) {
    discount = basePrice * (val / 100);
  } else {
    discount = val;
  }

  const finalPrice = Math.max(0, Math.round(basePrice - discount));
  return finalPrice;
}

function pickBestPromo(basePrice: number, promos?: PromotionType[] | null) {
  if (!promos || promos.length === 0) return null;

  const actives = promos.filter((p) => isPromoActive(p));
  if (actives.length === 0) return null;

  let best: { promo: PromotionType; finalPrice: number } | null = null;

  for (const p of actives) {
    const fp = applyPromo(basePrice, p);
    if (!best || fp < best.finalPrice) {
      best = { promo: p, finalPrice: fp };
    }
  }

  return best ? best.promo : null;
}

const InfoProduct = ({ product, variantsData }: InfoProductProps) => {
  // CARRITO Y NOTIFICACIONES
  // `addItem` guarda la linea de compra; las notificaciones se conservan para flujos de variantes.
  const { addItem } = useCart();
  const { navigateWithTransition } = useNavigationTransition();
  // CANTIDAD Y FAVORITOS
  // La cantidad se limita entre 1 y 99; `loved` indica si el usuario marco este producto.
  const [qty, setQty] = useState<number>(1);

  const toggleLoved = useLoved((s) => s.toggleLoved);
  const isLoved = useLoved((s) => s.isLoved);

  // ID NORMALIZADO
  // Soporta respuestas de Strapi con id plano o id anidado dentro de attributes.
  const productData = product as ProductWithOptionalAttributes;
  const productId = productData?.id ?? productData?.attributes?.id ?? 0;
  const loved = isLoved(productId);

  /* ----------------------- Carusel y variantes ----------------------- */

  const variants: VariantType[] =
    ((variantsData && variantsData.length ? variantsData : product.variants) ?? []).filter(
      (v) => v.active
    );

  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(null);

  const currentVariant =
    selectedVariantId != null
      ? variants.find((v) => v.id === selectedVariantId) ?? null
      : null;

  // CONTROLES DE CANTIDAD
  // Cambiar estos valores modifica el minimo y maximo que puede agregar el cliente.
  const dec = () => setQty((q) => Math.max(1, q - 1));
  const inc = () => setQty((q) => Math.min(99, q + 1));

  /* ---------------- precio + promo (variant > product) ---------------- */

  // PRECIO FINAL
  // Una promocion de variante tiene prioridad sobre una promocion del producto base.
  const basePrice = currentVariant?.price ?? product.price ?? 0;

  const bestVariantPromo = currentVariant
    ? pickBestPromo(basePrice, currentVariant.promotions)
    : null;

  const bestProductPromo = !bestVariantPromo
    ? pickBestPromo(basePrice, product.promotions)
    : null;

  const appliedPromo = bestVariantPromo ?? bestProductPromo ?? null;

  const finalPrice = appliedPromo ? applyPromo(basePrice, appliedPromo) : basePrice;
  const hasDiscount = appliedPromo !== null && finalPrice < basePrice;

  const specsToShow = currentVariant?.specs || product.specs || "";

  /* -------------------- imágenes para el carrusel --------------------- */

  // GALERIA DE IMAGENES
  // La imagen de variante se muestra primero; despues se agregan fotos del producto sin duplicados.
  const normalizeImages = (imgs: ImageInput): ImageLike[] =>
    Array.isArray(imgs) ? imgs : imgs ? [imgs] : [];

  const productImages = normalizeImages(product.images as ImageInput);
  const variantImages = normalizeImages(currentVariant?.image as ImageInput);

  const images = [
    ...variantImages,
    ...productImages.filter(
      (pImg) => !variantImages.some((vImg) => vImg.url === pImg.url)
    ),
  ];

  // ESTADO DEL CARRUSEL
  // `api` permite que miniaturas y flechas cambien la foto; `currentSlide` marca la miniatura activa.
  const [api, setApi] = useState<CarouselApi | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (!api) return;
    setCurrentSlide(api.selectedScrollSnap());
    const onSelect = () => setCurrentSlide(api.selectedScrollSnap());
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  useEffect(() => {
    if (!api) return;
    api.scrollTo(0);
    setCurrentSlide(0);
  }, [currentVariant?.id, api]);

  // URL DE IMAGEN
  // Convierte una ruta relativa de Strapi en URL completa usando la variable del backend.
  const srcOf = (u?: string) =>
    u?.startsWith("http")
      ? u
      : `${process.env.NEXT_PUBLIC_BACKEND_URL || ""}${u ?? ""}`;

  /* -------------------- agregar variante al carrito ------------------- */

  // AGREGAR AL CARRITO
  // Valida variante, calcula imagen/precio actual y agrega una linea de carrito con la cantidad elegida.
  const handleAddToCart = () => {
    if (variants.length > 0 && !currentVariant) {
      toast.error("Selecciona una variante primero.", {
        position: "top-center",
      });
      return;
    }

    if (!currentVariant) {
      toast.error("Este producto no tiene variantes configuradas.", {
        position: "top-center",
      });
      return;
    }

    const variantFirstImg = Array.isArray(currentVariant.image)
      ? currentVariant.image[0]
      : currentVariant.image;

    const imageUrl = variantFirstImg?.url
      ? srcOf(variantFirstImg.url)
      : product.images?.[0]?.url
      ? srcOf(product.images[0].url)
      : "/no-image.png";

    addItem({
      kind: "product",
      productId: product.id,
      productSlug: product.slug,

      variantId: currentVariant.id,
      variantName: currentVariant.variantName,
      productName: product.productName,
      productSubtitle: product.productName2,
      categoryName: product.category?.categoryName ?? null,

      imageUrl,
      sku: currentVariant.sku ?? null,

      unitPrice: finalPrice,
      qty,
    });
  };

  // DATOS PARA FAVORITOS
  // El store de favoritos usa esta version resumida del producto fuera de la ficha.
  const productFirstImg = Array.isArray(product.images)
    ? product.images?.[0]
    : product.images?.[0];

  const lovedPayload = {
    id: productId,
    title: product.productName ?? "Producto sin nombre",
    secondaryName: product.productName2 ?? null,
    price: Number(product.price ?? 0),
    imageUrl: productFirstImg?.url ? srcOf(productFirstImg.url) : null,
    slug: product.slug,
  };

  // RUTA DE LA FICHA: la categoria principal conserva el contexto del catalogo.
  // Algunos productos antiguos solo tienen subcategoria, por lo que se usa como respaldo.
  const breadcrumbCategory =
    product.category?.categoryName ?? product.sub_category?.categoryName ?? "Productos";
  const breadcrumbCategorySlug = product.category?.slug ?? "todos-los-productos";
  const handleBackToCatalog = () =>
    navigateWithTransition(`/category/${breadcrumbCategorySlug}`);

  return (
    // CONTENEDOR DE FICHA
    // `lg:max-w-none` permite ocupar todo el ancho de escritorio en vez de centrar la ficha.
    <div className="mx-auto w-full max-w-[1490px] px-4 pt-28 tracking-[-0.07em] sm:px-8 lg:pt-44">
      {/* ESTRUCTURA 50 / 50 EN ESCRITORIO
          La primera columna usa `50vw`; la segunda contiene la informacion con margen interno. */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,800px)_minmax(0,570px)] lg:gap-16 xl:gap-24">
        {/* COLUMNA IZQUIERDA: CARRUSEL */}
        <div>
          <div className="mb-3 flex items-center gap-1 lg:hidden">
            {/* FLECHA DE RETORNO MÓVIL: queda junto a la ruta para volver a la
                categoría actual. Se oculta en escritorio, donde no se necesita. */}
            <button
              type="button"
              title="Volver al catálogo"
              aria-label="Volver al catálogo"
              onClick={handleBackToCatalog}
              className="grid size-8 shrink-0 place-items-center text-black transition-colors hover:text-black/55 lg:hidden"
            >
              <ArrowLeft size={18} strokeWidth={1.8} />
            </button>

            <nav
              aria-label="Ruta del producto"
              className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm text-black/60"
            >
              <Link
                href="/category/todos-los-productos"
                className="transition-colors hover:text-black/70"
              >
                Catálogo
              </Link>
              <span aria-hidden="true">&gt;</span>
              <Link
                href={`/category/${breadcrumbCategorySlug}`}
                className="transition-colors hover:text-black/70"
              >
                {breadcrumbCategory}
              </Link>
              <span aria-hidden="true">&gt;</span>
              <span aria-current="page" className="text-black/55">
                {product.productName}
              </span>
            </nav>
          </div>

          {images.length === 0 ? (
            <div className="text-centerpy-8 text-muted-foreground">
              No hay imágenes disponibles.
            </div>
          ) : (
            <>
              {/* CARRUSEL PRINCIPAL: `setApi` conecta las miniaturas y flechas con la foto actual. */}
              <Carousel
                setApi={setApi}
                opts={{ align: "start", loop: false }}
                className="relative"
              >
                {/* `lg:-ml-0` y `lg:pl-0` eliminan el padding por defecto para tocar el borde izquierdo. */}
                <CarouselContent className="lg:-ml-0">
                  {images.map((img, index) => (
                    <CarouselItem key={img.id ?? index} className="lg:pl-0">
                      {/* MARCO DE FOTO: formato 1:1 para que todas las diapositivas
                          mantengan la misma altura, sin importar el archivo de origen. */}
                      <div
                        className="
                          flex w-full items-center justify-center
                          aspect-square overflow-hidden rounded-[15px] bg-[#ececec]
                        "
                      >
                          {/* IMAGEN PRINCIPAL
                              - `object-contain` evita que se recorte el archivo original.
                              - El marco siempre es 1:1 para no alterar la altura del carrusel.
                              - `object-center` centra el modelo; se puede cambiar por `object-bottom`
                                o `object-top` si alguna foto necesita otro encuadre. */}
                          <Image
                            src={srcOf(img.url ?? undefined) || "/no-image.png"}
                            alt={`Imagen ${index + 1} del producto`}
                            className="
                              h-full w-full object-contain object-center
                              transition-transform duration-300
                            "
                            height={800}
                            width={800}
                            draggable={false}
                            unoptimized
                          />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                {images.length > 1 && (
                  <div className="pointer-events-none absolute inset-0 z-10 hidden [@media(hover:hover)_and_(pointer:fine)]:block">
                    <button type="button" tabIndex={-1} aria-label="Imagen anterior" onClick={() => api?.scrollPrev()} className="pointer-events-auto absolute inset-y-0 left-0 w-1/2 cursor-w-resize" />
                    <button type="button" tabIndex={-1} aria-label="Imagen siguiente" onClick={() => api?.scrollNext()} className="pointer-events-auto absolute inset-y-0 right-0 w-1/2 cursor-e-resize" />
                  </div>
                )}
                {/* Los botones siguen disponibles para navegar con teclado. */}
                {images.length > 1 && <>
                  <CarouselPrevious className="left-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-none border-0 bg-transparent shadow-none hover:bg-transparent lg:flex" />
                  <CarouselNext className="right-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-none border-0 bg-transparent shadow-none hover:bg-transparent lg:flex" />
                </>}

                <Dialog>
                  <DialogTrigger asChild>
                    <button type="button" aria-label="Ampliar imagen del producto" className="absolute bottom-4 right-4 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-white text-black shadow-sm transition-colors hover:bg-white/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
                      <Search size={20} strokeWidth={1.7} aria-hidden="true" />
                    </button>
                  </DialogTrigger>
                  <DialogContent
                    showCloseButton={false}
                    aria-describedby={undefined}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowLeft") { event.preventDefault(); api?.scrollPrev(); }
                      if (event.key === "ArrowRight") { event.preventDefault(); api?.scrollNext(); }
                    }}
                    className="h-[min(90dvh,1000px)] w-[calc(100%-2rem)] max-w-[1100px] overflow-hidden rounded-[5px] border-0 bg-[#ececec] p-4 sm:max-w-[1100px] sm:p-8"
                  >
                    <DialogTitle className="sr-only">Imagen ampliada de {product.productName}</DialogTitle>
                    <DialogClose asChild>
                      <button type="button" aria-label="Cerrar imagen ampliada" className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-[5px] bg-white text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"><X size={21} /></button>
                    </DialogClose>
                    <div className="relative h-full w-full">
                      <Image src={srcOf(images[currentSlide]?.url ?? undefined) || "/no-image.png"} alt={`Imagen ${currentSlide + 1} de ${product.productName}`} fill unoptimized sizes="(max-width: 1100px) 100vw, 1100px" className="object-contain" />
                    </div>
                    {images.length > 1 && <>
                      <button type="button" aria-label="Imagen anterior" disabled={currentSlide === 0} onClick={() => api?.scrollPrev()} className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[5px] bg-white disabled:opacity-30 sm:left-5"><ChevronLeft size={22} /></button>
                      <button type="button" aria-label="Imagen siguiente" disabled={currentSlide >= images.length - 1} onClick={() => api?.scrollNext()} className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[5px] bg-white disabled:opacity-30 sm:right-5"><ChevronRight size={22} /></button>
                      <p aria-live="polite" className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-3 py-1 text-sm tabular-nums">{currentSlide + 1} / {images.length}</p>
                    </>}
                  </DialogContent>
                </Dialog>

              </Carousel>

              <div className="mt-5 flex gap-3 overflow-x-auto pb-1 sm:mt-8 sm:gap-5" aria-label="Miniaturas del producto">
                {images.map((img, i) => (
                  <button
                    key={img.id ?? i}
                    type="button"
                    aria-label={`Ir a la imagen ${i + 1}`}
                    aria-current={currentSlide === i ? "true" : undefined}
                    onClick={() => api?.scrollTo(i)}
                    className={`relative size-16 shrink-0 overflow-hidden rounded-[5px] border bg-[#ececec] sm:size-24
                      transition-colors ${
                      currentSlide === i
                        ? "border-black"
                        : "border-transparent opacity-65 hover:border-black/40 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={srcOf(img.url ?? undefined) || "/no-image.png"}
                      alt={`Miniatura ${i + 1} del producto`}
                      fill
                      className="object-cover"
                      sizes="(min-width: 640px) 96px, 64px"
                      unoptimized
                    />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="w-full min-w-0">
          <div className="flex items-start justify-between gap-4">
            <p className="pt-2 text-base text-[#818181] sm:text-xl">{breadcrumbCategory}</p>
            <button type="button" aria-label={loved ? "Quitar de favoritos" : "Agregar a favoritos"} aria-pressed={loved} onClick={() => toggleLoved(lovedPayload)} className="grid size-11 shrink-0 place-items-center rounded-[5px] focus-visible:outline-2 focus-visible:outline-black">
              <Bookmark size={22} strokeWidth={1.6} className={loved ? "fill-black" : ""} />
            </button>
          </div>
          <h1 className="mt-5 break-words text-4xl font-medium leading-[1.05] sm:text-5xl xl:text-[64px]">{product.productName}</h1>
          {product.productName2 && <p className="mt-2 text-lg text-[#818181]">{product.productName2}</p>}
          <div className="mt-3 flex flex-wrap items-baseline gap-3 text-2xl font-medium tabular-nums text-[#818181] sm:text-[32px]">
            <span>{formatPrice(finalPrice)}</span>
            {hasDiscount && <span className="text-base line-through">{formatPrice(basePrice)}</span>}
          </div>
          {!product.active && <p className="mt-3 text-sm text-black/60">No disponible</p>}

          {(product.description || specsToShow) && <section className="mt-8 space-y-3 whitespace-pre-line text-base leading-relaxed text-[#454545] sm:mt-12 sm:text-lg">
            {product.description && <p>{product.description}</p>}
            {specsToShow && <p>{specsToShow}</p>}
          </section>}

          {variants.length > 0 && (
            <section className="mt-8">
              <h2 className="text-lg font-medium sm:text-xl">Variante{currentVariant ? `: ${currentVariant.variantName}` : ""}</h2>
              <div className="mt-3 flex flex-wrap gap-3">
                {variants.map((variant) => {
                  const selected = currentVariant?.id === variant.id;
                  const thumb = normalizeImages(variant.image as ImageInput)[0];
                  return (
                    <button key={variant.id} type="button" aria-label={variant.variantName} aria-pressed={selected} onClick={() => setSelectedVariantId(variant.id)} className={`flex size-20 items-center justify-center overflow-hidden rounded-[5px] border bg-[#ececec] transition-colors ${selected ? "border-black" : "border-transparent hover:border-black/40"}`}>
                      {thumb?.url ? <Image src={srcOf(thumb.url)} alt="" className="h-full w-full object-cover" width={80} height={80} draggable={false} unoptimized /> : <span className="px-1 text-center text-xs">{variant.variantName}</span>}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          <div className="mt-12 flex flex-wrap items-center gap-5 lg:mt-24">
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Disminuir cantidad" onClick={dec} disabled={qty <= 1} className="grid size-11 place-items-center rounded-full bg-[#e9e9e9] disabled:opacity-50"><Minus size={18} strokeWidth={1.5} /></button>
              <span className="w-8 text-center text-lg tabular-nums">{qty}</span>
              <button type="button" aria-label="Aumentar cantidad" onClick={inc} disabled={qty >= 99} className="grid size-11 place-items-center rounded-full bg-[#e9e9e9] disabled:opacity-50"><Plus size={18} strokeWidth={1.5} /></button>
            </div>
            <Button disabled={!product.active} onClick={handleAddToCart} className="h-14 min-w-[200px] flex-1 rounded-[5px] bg-black px-6 text-base font-medium text-white hover:bg-black/85 sm:h-[70px] sm:text-lg">Agregar al carrito</Button>
          </div>

          <Accordion type="multiple" className="mt-16 border-t border-black/30 sm:mt-24">
            <AccordionItem value="envio" className="border-b border-black/30">
              <AccordionTrigger className="min-h-[72px] rounded-none text-lg hover:no-underline sm:text-xl">Información del envío</AccordionTrigger>
              <AccordionContent className="text-base leading-relaxed text-[#454545]">Despachamos tu pedido mediante Blue Express en 1–3 días hábiles después de tu compra. El tiempo de entrega depende de tu ubicación.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="garantia" className="border-b border-black/30">
              <AccordionTrigger className="min-h-[72px] rounded-none text-lg hover:no-underline sm:text-xl">Política de garantía</AccordionTrigger>
              <AccordionContent className="text-base leading-relaxed text-[#454545]">Consulta nuestras condiciones de cambios y devoluciones en los <Link href="/explora" className="underline underline-offset-4">términos y condiciones</Link>.</AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </div>
  );
};

export default InfoProduct;
