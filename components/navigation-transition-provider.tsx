"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type PropsWithChildren,
} from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { InitialLoadar } from "./initial-loadar";

type NavigationTransitionContextValue = {
  navigateWithTransition: (href: string) => void;
  shouldAnimateHref: (href: string) => boolean;
};

const NavigationTransitionContext =
  createContext<NavigationTransitionContextValue | null>(null);

function pathnameFromHref(href: string) {
  return href.split(/[?#]/, 1)[0] || "/";
}

function isInternalPath(href: string) {
  return href.startsWith("/") && !href.startsWith("//");
}

export function NavigationTransitionProvider({ children }: PropsWithChildren) {
  const router = useRouter();
  const pathname = usePathname();
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const pendingHrefRef = useRef<string | null>(null);
  const isAnimatingRef = useRef(false);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const coveredAtRef = useRef(0);
  const animationRef = useRef<Animation | null>(null);

  const revealPage = useCallback(() => {
    const overlay = overlayRef.current;
    if (!pendingHrefRef.current) return;
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    const remainingHold = Math.max(0, 400 - (performance.now() - coveredAtRef.current));
    if (remainingHold > 0) {
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      holdTimerRef.current = setTimeout(revealPage, remainingHold);
      return;
    }
    pendingHrefRef.current = null;
    if (!overlay) {
      isAnimatingRef.current = false;
      return;
    }

    animationRef.current?.cancel();
    overlay.style.transform = "translateY(0)";
    const animation = overlay.animate(
      [{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }],
      { duration: 600, easing: "cubic-bezier(0.77, 0, 0.175, 1)", fill: "forwards" },
    );
    animationRef.current = animation;
    animation.onfinish = () => {
      overlay.style.visibility = "hidden";
      overlay.style.pointerEvents = "none";
      overlay.style.transform = "translateY(100%)";
      animation.cancel();
      animationRef.current = null;
      isAnimatingRef.current = false;
      window.dispatchEvent(new Event("eden:page-revealed"));
    };
  }, []);

  const shouldAnimateHref = useCallback(
    (href: string) => isInternalPath(href) && pathnameFromHref(href) !== pathname,
    [pathname],
  );

  const navigateWithTransition = useCallback((href: string) => {
    if (!href) return;
    if (!shouldAnimateHref(href) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push(href);
      return;
    }
    if (isAnimatingRef.current) return;
    const overlay = overlayRef.current;
    if (!overlay) {
      router.push(href);
      return;
    }

    isAnimatingRef.current = true;
    pendingHrefRef.current = pathnameFromHref(href);
    router.prefetch(href);
    animationRef.current?.cancel();
    overlay.style.visibility = "visible";
    overlay.style.pointerEvents = "auto";
    overlay.style.transform = "translateY(100%)";
    const animation = overlay.animate(
      [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }],
      { duration: 600, easing: "cubic-bezier(0.77, 0, 0.175, 1)", fill: "forwards" },
    );
    animationRef.current = animation;
    animation.onfinish = () => {
      coveredAtRef.current = performance.now();
      router.push(href);
      fallbackTimerRef.current = setTimeout(revealPage, 8000);
    };
  }, [revealPage, router, shouldAnimateHref]);

  useEffect(() => {
    if (pendingHrefRef.current && pathname === pendingHrefRef.current) {
      revealPage();
    }
  }, [pathname, revealPage]);

  useEffect(() => () => {
    if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    animationRef.current?.cancel();
  }, []);

  const value = useMemo(
    () => ({ navigateWithTransition, shouldAnimateHref }),
    [navigateWithTransition, shouldAnimateHref],
  );

  return (
    <NavigationTransitionContext.Provider value={value}>
      {children}
      <InitialLoadar />
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="pointer-events-none invisible fixed inset-0 z-[120] flex items-center justify-center bg-[#111111]"
        style={{ transform: "translateY(100%)" }}
      >
        <div className="relative size-20 sm:size-24">
          <Image src="/eden-loader-fragments.png" alt="" fill sizes="96px" className="object-contain" />
        </div>
      </div>
    </NavigationTransitionContext.Provider>
  );
}

export function useNavigationTransition() {
  const context = useContext(NavigationTransitionContext);
  if (!context) {
    throw new Error("useNavigationTransition must be used inside NavigationTransitionProvider");
  }
  return context;
}
