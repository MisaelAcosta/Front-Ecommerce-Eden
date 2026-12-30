"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import TransitionLink from "@/components/transition-link";
import { PRIMARY_NAV_ITEMS, isNavItemCurrent } from "@/components/navbar/navbar-config";
import { cn } from "@/lib/utils";

type MenuListProps = {
  pathname: string;
};

export default function MenuList({ pathname }: MenuListProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();
  const items = PRIMARY_NAV_ITEMS.filter((item) => !item.hidden);
  const current = items.find((item) => isNavItemCurrent(pathname, item))?.href;
  const highlighted = hovered ?? current;

  return (
    <nav aria-label="Navegación principal de escritorio" onMouseLeave={() => setHovered(null)}>
      <ul className="flex flex-wrap justify-start gap-1">
        {items.map((item) => {
          const active = isNavItemCurrent(pathname, item);
          const selected = highlighted === item.href;
          return (
            <li key={item.href} onMouseEnter={() => setHovered(item.href)}>
              <TransitionLink
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex min-h-11 items-center rounded-[5px] px-4 text-[16px] font-medium tracking-[-0.07em] text-white transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
                )}
              >
                {selected && (reducedMotion ? (
                  <span aria-hidden="true" className="absolute inset-0 rounded-[5px] bg-black" />
                ) : (
                  <motion.span
                    aria-hidden="true"
                    layoutId="desktop-navbar-pill"
                    transition={{ type: "spring", duration: 0.3, bounce: 0 }}
                    className="absolute inset-0 rounded-[5px] bg-black"
                  />
                ))}
                <span className="relative">{item.label}</span>
              </TransitionLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
