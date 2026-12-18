"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type AuthCardProps = {
  title?: string;
  children: ReactNode;
  className?: string;
};

export function AuthCard({
  title,
  children,
  className,
}: AuthCardProps) {
  return (
    <section
      className={cn(
        "relative mx-auto w-full text-black tracking-[-0.07em]",
        className
      )}
    >
      {title ? (
        <h1 className="text-[32px] font-semibold leading-tight sm:text-[40px]">
          {title}
        </h1>
      ) : null}

      {children}
    </section>
  );
}

export const authPrimaryButtonClassName =
  "h-[50px] cursor-pointer rounded-[5px] bg-black text-base font-medium text-white hover:bg-black/85 disabled:opacity-50";

export const authLinkClassName =
  "min-h-11 cursor-pointer text-sm text-black underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-black";
