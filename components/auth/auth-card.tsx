"use client";

import type { ReactNode } from "react";
import { DialogClose, DialogTitle } from "@/components/ui/dialog";
import { X } from "lucide-react";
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
        "relative mx-auto w-full max-w-[527px] bg-white px-6 pb-10 pt-16 text-black shadow-2xl tracking-[-0.07em] sm:px-16 sm:pb-14 sm:pt-20",
        className
      )}
    >
      <DialogClose asChild>
        <button type="button" className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-[#f2f2f2] text-black transition-colors hover:bg-[#e5e5e5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
          <X className="size-4" />
          <span className="sr-only">Cerrar</span>
        </button>
      </DialogClose>

      {title ? (
        <DialogTitle className="text-[32px] font-semibold leading-tight">
          {title}
        </DialogTitle>
      ) : null}

      {children}
    </section>
  );
}

export const authInputClassName =
  "h-[50px] rounded-[5px] border border-[#bababa] bg-white pl-12 text-base text-black shadow-none placeholder:text-[#818181] focus-visible:border-black focus-visible:ring-1 focus-visible:ring-black";

export const authPrimaryButtonClassName =
  "h-[50px] cursor-pointer rounded-[5px] bg-black text-base font-medium text-white hover:bg-black/85 disabled:opacity-50";

export const authLinkClassName =
  "min-h-11 cursor-pointer text-sm text-black underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-black";
