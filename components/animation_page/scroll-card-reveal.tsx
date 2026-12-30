"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function ScrollCardReveal({ children, staggered = false, grid = false, promotions = false }: { children: ReactNode; staggered?: boolean; grid?: boolean; promotions?: boolean }) {
  const container = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const element = container.current;
    if (!element) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    if (grid || promotions) {
      media.add(promotions ? {
        singleColumn: "(prefers-reduced-motion: no-preference) and (max-width: 767px)",
        twoColumns: "(prefers-reduced-motion: no-preference) and (min-width: 768px)",
      } : {
        twoColumns: "(prefers-reduced-motion: no-preference) and (max-width: 1279px)",
        threeColumns: "(prefers-reduced-motion: no-preference) and (min-width: 1280px)",
      }, (context) => {
        const columns = context.conditions?.singleColumn ? 1 : context.conditions?.threeColumns ? 3 : 2;
        const cards = Array.from(element.querySelectorAll(promotions
          ? '[data-reveal-promotion] > article'
          : '[data-reveal-grid-card] > [data-slot="card"]'));
        for (let index = 0; index < cards.length; index += columns) {
          const row = cards.slice(index, index + columns);
          const images = row.flatMap((card) => Array.from(card.querySelectorAll("[data-reveal-card-image]")));
          if (!images.length) continue;
          gsap.fromTo(images, { opacity: 0.3, x: -18, filter: "blur(3px) brightness(1.08)" }, {
            opacity: 1,
            x: 0,
            filter: "blur(0px) brightness(1)",
            duration: 1,
            ease: "none",
            stagger: { each: 0.65, ease: "power1.out" },
            scrollTrigger: {
              trigger: row[0].parentElement,
              start: "top 100%",
              end: "top 55%",
              scrub: true,
            },
          });
        }
      });
    } else if (staggered) {
      media.add({
        mobile: "(prefers-reduced-motion: no-preference) and (max-width: 639px)",
        tablet: "(prefers-reduced-motion: no-preference) and (min-width: 640px) and (max-width: 1023px)",
        desktop: "(prefers-reduced-motion: no-preference) and (min-width: 1024px)",
      }, (context) => {
        const count = context.conditions?.mobile ? 2 : context.conditions?.tablet ? 3 : 4;
        const cards = Array.from(element.querySelectorAll('[data-slot="carousel-item"] > [data-slot="card"]')).slice(0, count);
        if (!cards.length) return;
        const images = cards.flatMap((card) => Array.from(card.querySelectorAll("[data-reveal-card-image]")));
        if (!images.length) return;
        gsap.fromTo(images, { opacity: 0.3, x: -18, filter: "blur(3px) brightness(1.08)" }, {
          opacity: 1,
          x: 0,
          filter: "blur(0px) brightness(1)",
          duration: 1,
          ease: "none",
          stagger: { each: 0.65, ease: "power1.out" },
          scrollTrigger: {
            trigger: element,
            start: "top 100%",
            end: "top 55%",
            scrub: true,
          },
        });
      });
    } else media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(element, { opacity: 0.45 }, {
        opacity: 1,
        ease: "none",
        scrollTrigger: {
          trigger: element,
          start: "top 100%",
          end: "top 60%",
          scrub: true,
        },
      });
    });
    return () => media.revert();
  }, { scope: container, dependencies: [staggered, grid, promotions], revertOnUpdate: true });

  return <div ref={container}>{children}</div>;
}
