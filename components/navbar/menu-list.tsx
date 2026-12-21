"use client";

import TransitionLink from "@/components/transition-link";
import { PRIMARY_NAV_ITEMS, isNavItemCurrent } from "@/components/navbar/navbar-config";
import { cn } from "@/lib/utils";

type MenuListProps = {
  pathname: string;
};

const MenuList = ({ pathname }: MenuListProps) => (
  <nav aria-label="Navegacion principal del escritorio">
    <ul className="flex flex-wrap justify-start gap-2 xl:gap-3">
      {PRIMARY_NAV_ITEMS.filter((item) => item.href !== "/" && !item.hidden).map((item) => (
        <li key={item.href}>
          <TransitionLink
            href={item.href}
            className={cn(
              "group relative inline-flex items-center px-3 py-2 text-[12px] tracking-[-0.07em] transition-colors duration-300 lg:text-[16px]",
              isNavItemCurrent(pathname, item)
                ? "text-[#C0FF01]"
                : "text-white/80 hover:text-[#C0FF01]"
            )}
          >
            {item.label}
          </TransitionLink>
        </li>
      ))}
    </ul>
  </nav>
);

export default MenuList;
