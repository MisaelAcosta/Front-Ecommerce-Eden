"use client";

import { useEffect, useRef, useState, type PointerEvent, type TouchEvent } from "react";
import { getImageProps } from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { HomeHeroSkeleton } from "@/components/home-skeleton";
import { useGetFeaturedBlock1 } from "@/api/useGetFeaturedBlock1";
import { useNavigationTransition } from "@/components/navigation-transition-provider";
import { canOptimizeCloudinaryImage, cloudinaryImageLoader } from "@/lib/media";
import cursorStyles from "./hero-cursor.module.css";
import entrance from "./animation_page/content-entrance.module.css";
import { ScrollTextReveal } from "./animation_page/scroll-text-reveal";

type MediaItem = {
  url?: string | null;
  alternativeText?: string | null;
};

type RelatedEntity = {
  slug?: string | null;
};

type Block1Item = {
  id?: number | string;
  documentId?: string;
  tituloBlock1?: string | null;
  description?: string | null;
  slug?: string | null;
  category?: RelatedEntity | null;
  product?: RelatedEntity | null;
  imageBlock1?: MediaItem | MediaItem[] | null;
  imageBlock1Movile?: MediaItem | MediaItem[] | null;
};

const SLIDE_DURATION_MS = 8000;
type SlideDirection = 1 | -1;

// TRANSICION LATERAL: mantiene una direccion clara al avanzar o retroceder en el reel.
const slideVariants = {
  enter: (direction: SlideDirection) => ({
    opacity: 0,
    x: direction * 56,
    scale: 1.01,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: (direction: SlideDirection) => ({
    opacity: 0,
    x: direction * -40,
    scale: 1,
  }),
};

function toAbsUrl(url?: string | null) {
  if (!url) return null;
  if (url.startsWith("http")) return url;

  const base = (process.env.NEXT_PUBLIC_BACKEND_URL || "").replace(/\/+$/, "");
  const path = url.startsWith("/") ? url : `/${url}`;
  return `${base}${path}`;
}

function getMediaUrl(item: Block1Item, key: keyof Block1Item): string | null {
  const media = item[key];
  if (!media) return null;

  if (Array.isArray(media)) {
    return typeof media[0]?.url === "string" ? media[0].url : null;
  }

  return typeof media === "object" && "url" in media && typeof media.url === "string"
    ? media.url
    : null;
}

function getMediaAlt(item: Block1Item, key: keyof Block1Item): string | null {
  const media = item[key];
  if (!media) return null;

  if (Array.isArray(media)) {
    return typeof media[0]?.alternativeText === "string"
      ? media[0].alternativeText
      : null;
  }

  return typeof media === "object" && "alternativeText" in media && typeof media.alternativeText === "string"
    ? media.alternativeText
    : null;
}

function HeroSlideVisual({
  mobileUrl,
  desktopUrl,
  mobileAlt,
  desktopAlt,
  title,
  description,
  priority = false,
}: {
  mobileUrl: string | null;
  desktopUrl: string | null;
  mobileAlt: string;
  desktopAlt: string;
  title: string;
  description: string;
  priority?: boolean;
}) {
  const mobileSrc = mobileUrl || desktopUrl;
  const desktopSrc = desktopUrl || mobileUrl;
  const imageProps = (src: string, alt: string) => getImageProps({
    src,
    alt,
    fill: true,
    priority,
    sizes: "100vw",
    loader: canOptimizeCloudinaryImage(src) ? cloudinaryImageLoader : undefined,
    unoptimized: !canOptimizeCloudinaryImage(src),
    className: `${entrance.image} object-cover object-center`,
  }).props;
  const mobileImage = mobileSrc ? imageProps(mobileSrc, mobileAlt || desktopAlt) : null;
  const desktopImage = desktopSrc ? imageProps(desktopSrc, desktopAlt || mobileAlt) : null;

  return (
    <>
      {mobileImage && desktopImage && (
        <picture>
          <source media="(min-width: 640px)" srcSet={desktopImage.srcSet || desktopImage.src} sizes="100vw" />
          {/* The picture selects the correct banner before downloading either image. */}
          <img {...mobileImage} alt={mobileImage.alt} />
        </picture>
      )}

      <div className="absolute inset-0 bg-black/5" />

      <div className="absolute bottom-20 left-5 right-4 md:bottom-20 md:px-15">
        <h2 className="text-3xl font-black leading-none text-white md:text-5xl">
          <ScrollTextReveal text={title.toUpperCase()} />
        </h2>
        {description && (
          <p className="mt-2 max-w-2xl text-white/90 leading-none md:text-lg lg:text-xl">
            <ScrollTextReveal text={description} />
          </p>
        )}
      </div>
    </>
  );
}

const Block1 = () => {
  const { result, loading, error } = useGetFeaturedBlock1();
  const { navigateWithTransition } = useNavigationTransition();
  const [activeIndex, setActiveIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<SlideDirection>(1);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const didSwipe = useRef(false);
  const carouselRef = useRef<HTMLElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  const items = (result ?? []) as Block1Item[];
  const hasMultipleSlides = items.length > 1;

  useEffect(() => {
    setActiveIndex((current) => (items.length ? Math.min(current, items.length - 1) : 0));
  }, [items.length]);

  useEffect(() => {
    if (!hasMultipleSlides) return;

    const timer = window.setInterval(() => {
      setSlideDirection(1);
      setActiveIndex((current) => (current + 1) % items.length);
    }, SLIDE_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [hasMultipleSlides, items.length]);

  const renderReady = () => {
  if (error) return <p className="text-red-500">{String(error)}</p>;
  if (!items.length) return null;

  const item = items[activeIndex];
  const title = item.tituloBlock1 ?? "";
  const description = item.description ?? "";
  const productSlug = item.product?.slug ?? null;
  const categorySlug = item.category?.slug ?? null;
  const blockSlug = item.slug ?? "";

  const mobileUrl = toAbsUrl(getMediaUrl(item, "imageBlock1Movile"));
  const desktopUrl = toAbsUrl(getMediaUrl(item, "imageBlock1"));
  const mobileAlt = getMediaAlt(item, "imageBlock1Movile") || title || "Banner principal";
  const desktopAlt = getMediaAlt(item, "imageBlock1") || title || "Banner principal";
  const finalMobileUrl = mobileUrl || desktopUrl;
  const finalDesktopUrl = desktopUrl || mobileUrl;
  const hasLink = Boolean(productSlug || categorySlug || blockSlug);

  const goToSlide = (index: number, direction: SlideDirection) => {
    setSlideDirection(direction);
    setActiveIndex((index + items.length) % items.length);
  };

  const handleClick = () => {
    if (productSlug) {
      navigateWithTransition(`/product/${productSlug}`);
    } else if (categorySlug) {
      navigateWithTransition(`/category/${categorySlug}`);
    } else if (blockSlug) {
      navigateWithTransition(`/${blockSlug}`);
    }
  };

  // GESTO MOVIL: permite avanzar o retroceder entre banners sin bloquear el scroll vertical.
  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (!touch) return;

    didSwipe.current = false;
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    const touch = event.changedTouches[0];
    touchStart.current = null;

    if (!start || !touch || !hasMultipleSlides) return;

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    const isHorizontalSwipe =
      Math.abs(deltaX) >= 44 && Math.abs(deltaX) > Math.abs(deltaY);

    if (!isHorizontalSwipe) return;

    didSwipe.current = true;
    goToSlide(activeIndex + (deltaX < 0 ? 1 : -1), deltaX < 0 ? 1 : -1);

    // El click sintetico posterior al touch no debe abrir el enlace del banner.
    window.setTimeout(() => {
      didSwipe.current = false;
    }, 0);
  };

  const handleSlideClick = () => {
    if (!didSwipe.current) handleClick();
  };

  const updateCursor = (event: PointerEvent<HTMLButtonElement>, direction: "previous" | "next") => {
    if (event.pointerType === "touch" || !carouselRef.current || !cursorRef.current) return;
    const bounds = carouselRef.current.getBoundingClientRect();
    cursorRef.current.style.transform = `translate3d(${event.clientX - bounds.left - 40}px, ${event.clientY - bounds.top - 40}px, 0)`;
    cursorRef.current.dataset.direction = direction;
    cursorRef.current.dataset.visible = "true";
  };

  const hideCursor = () => {
    if (cursorRef.current) cursorRef.current.dataset.visible = "false";
  };

  return (
    <section
      ref={carouselRef}
      className="relative h-full w-full overflow-hidden bg-black"
      aria-roledescription="carousel"
      aria-label="Destacados"
    >
      <AnimatePresence initial={false} mode="sync" custom={slideDirection}>
        <motion.div
          key={String(item.id ?? item.documentId ?? activeIndex)}
          custom={slideDirection}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className={`absolute inset-0 touch-pan-y ${hasLink ? "cursor-pointer" : ""}`}
          role={hasLink ? "link" : undefined}
          tabIndex={hasLink ? 0 : -1}
          aria-label={hasLink ? title || "Ver mas" : undefined}
          onClick={hasLink ? handleSlideClick : undefined}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onKeyDown={
            hasLink
              ? (event) => {
                  if (event.key === "Enter" || event.key === " ") handleClick();
                }
              : undefined
          }
        >
          <HeroSlideVisual
            mobileUrl={finalMobileUrl}
            desktopUrl={finalDesktopUrl}
            mobileAlt={mobileUrl ? mobileAlt : desktopAlt}
            desktopAlt={desktopUrl ? desktopAlt : mobileAlt}
            title={title}
            description={description}
            priority={activeIndex === 0}
          />
        </motion.div>
      </AnimatePresence>

      {hasMultipleSlides && (
        <>
          <button
            type="button"
            aria-label="Slide anterior"
            onClick={() => goToSlide(activeIndex - 1, -1)}
            onPointerEnter={(event) => updateCursor(event, "previous")}
            onPointerMove={(event) => updateCursor(event, "previous")}
            onPointerLeave={hideCursor}
            className={`${cursorStyles.navigationArea} ${cursorStyles.previous}`}
          />
          <button
            type="button"
            aria-label="Siguiente slide"
            onClick={() => goToSlide(activeIndex + 1, 1)}
            onPointerEnter={(event) => updateCursor(event, "next")}
            onPointerMove={(event) => updateCursor(event, "next")}
            onPointerLeave={hideCursor}
            className={`${cursorStyles.navigationArea} ${cursorStyles.next}`}
          />
          <div ref={cursorRef} aria-hidden="true" className={cursorStyles.cursor}>
            <ArrowLeft className={cursorStyles.leftArrow} size={36} strokeWidth={2.5} />
            <ArrowRight className={cursorStyles.rightArrow} size={36} strokeWidth={2.5} />
          </div>
          {hasLink && (
            <button type="button" onClick={handleClick} className={cursorStyles.detailsLink}>
              Ver más <ArrowRight size={16} aria-hidden="true" />
            </button>
          )}

          <div className="absolute bottom-5 left-5 right-5 z-20 flex gap-2 md:bottom-7 md:left-15 md:right-15">
            {items.map((slide, index) => (
              <button
                key={String(slide.id ?? slide.documentId ?? index)}
                type="button"
                aria-label={`Ir al slide ${index + 1}`}
                aria-current={index === activeIndex}
                onClick={() =>
                  goToSlide(index, index < activeIndex ? -1 : 1)
                }
                className="group relative h-[2px] flex-1 overflow-hidden bg-white/35"
              >
                {index === activeIndex && (
                  <motion.span
                    key={activeIndex}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: SLIDE_DURATION_MS / 1000, ease: "linear" }}
                    className="absolute inset-0 origin-left bg-white"
                  />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
  };

  return loading ? <HomeHeroSkeleton /> : renderReady();
};

export default Block1;
