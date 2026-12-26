"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function ScrollTextReveal({ text }: { text: string }) {
  const container = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const element = container.current;
    if (!element) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        Array.from(element.querySelectorAll("[data-reveal-character]")).slice(1),
        { opacity: 0.3 },
        {
          opacity: 1,
          ease: "none",
          duration: 0.3,
          stagger: 1,
          scrollTrigger: {
            trigger: element,
            start: "top 95%",
            end: "top 35%",
            scrub: true,
          },
        },
      );
    });

    return () => media.revert();
  }, { scope: container, dependencies: [text], revertOnUpdate: true });

  return (
    <span ref={container}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, wordIndex, words) => (
          <span key={`${word}-${wordIndex}`} className="inline-block whitespace-nowrap">
            {Array.from(word).map((character, index) => (
              <span key={index} data-reveal-character>{character}</span>
            ))}
            {wordIndex < words.length - 1 && "\u00a0"}
          </span>
        ))}
      </span>
    </span>
  );
}
