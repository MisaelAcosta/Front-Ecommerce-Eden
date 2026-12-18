import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type FloatingInputProps = ComponentProps<"input"> & {
  id: string;
  label: string;
  endAdornment?: ReactNode;
};

// La etiqueta permanece visible al enfocar o cuando el campo tiene contenido.
export function FloatingInput({ id, label, endAdornment, className, ...props }: FloatingInputProps) {
  return (
    <div className="relative">
      <input
        {...props}
        id={id}
        placeholder=" "
        className={cn(
          "peer h-14 w-full rounded-[5px] border border-transparent bg-[#f4f4f4] px-4 pb-1 pt-5 text-base text-black outline-none transition-colors focus:border-black motion-reduce:transition-none",
          endAdornment && "pr-12",
          className
        )}
      />
      <label
        htmlFor={id}
        className="pointer-events-none absolute left-4 top-2 text-xs leading-none text-black/60 transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base peer-placeholder-shown:text-black/75 peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-xs peer-focus:text-black/60 motion-reduce:transition-none"
      >
        {label}
      </label>
      {endAdornment}
    </div>
  );
}
