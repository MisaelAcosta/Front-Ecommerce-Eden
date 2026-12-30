"use client";

import { useEffect, useRef } from "react";

const REVEAL_EVENT = "eden:page-revealed";

export function ScrollTextReveal({ text }: { text: string }) {
  const container = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = container.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let inView = false;
    const reveal = () => {
      if (!inView || !element.isConnected) return;
      const words = Array.from(element.querySelectorAll<HTMLElement>("[data-reveal-word]"));
      words.forEach((word) => word.getAnimations().forEach((animation) => animation.cancel()));
      let line = -1;
      let previousTop = Number.NEGATIVE_INFINITY;
      words.forEach((word) => {
        const top = Math.round(word.getBoundingClientRect().top);
        if (Math.abs(top - previousTop) > 2) {
          line += 1;
          previousTop = top;
        }
        word.animate(
          [
            { transform: "translateY(65%)", opacity: 0.3, filter: "blur(8px)" },
            { transform: "translateY(0)", opacity: 1, filter: "blur(0px)" },
          ],
          { duration: 1100, delay: Math.min(line, 4) * 120, easing: "cubic-bezier(0.32, 0.72, 0, 1)" },
        );
      });
    };

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) reveal();
    }, { threshold: 0 });
    observer.observe(element);
    window.addEventListener(REVEAL_EVENT, reveal);
    return () => {
      observer.disconnect();
      window.removeEventListener(REVEAL_EVENT, reveal);
      element.querySelectorAll<HTMLElement>("[data-reveal-word]").forEach((word) => {
        word.getAnimations().forEach((animation) => animation.cancel());
      });
    };
  }, [text]);

  return (
    <span ref={container}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, index, words) => (
          <span key={`${word}-${index}`}>
            <span className="inline-block overflow-hidden align-bottom pb-[0.15em] -mb-[0.15em]">
              <span data-reveal-word className="inline-block">{word}</span>
            </span>
            {index < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </span>
  );
}
