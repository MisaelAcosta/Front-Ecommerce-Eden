"use client";

import * as Slider from "@radix-ui/react-slider";

type PriceRangeSliderProps = {
  maximum: number;
  value: [number, number];
  disabled?: boolean;
  onChange: (value: [number, number]) => void;
};

export function PriceRangeSlider({ maximum, value, disabled, onChange }: PriceRangeSliderProps) {
  const formatPrice = (price: number) => `$${price.toLocaleString("es-CL")}`;

  return (
    <Slider.Root
      className="relative flex h-11 w-full touch-none select-none items-center data-[disabled]:opacity-40"
      min={0}
      max={maximum}
      step={100}
      value={value}
      disabled={disabled}
      onValueChange={(next) => onChange([next[0], next[1]])}
    >
      <Slider.Track className="relative h-1.5 grow rounded-full bg-black/15">
        <Slider.Range className="absolute h-full rounded-full bg-black" />
      </Slider.Track>
      <Slider.Thumb aria-label="Precio mínimo" aria-valuetext={formatPrice(value[0])} className="block size-4 cursor-grab rounded-full border border-black bg-white shadow-sm outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-black active:cursor-grabbing" />
      <Slider.Thumb aria-label="Precio máximo" aria-valuetext={value[1] === maximum ? "Sin límite" : formatPrice(value[1])} className="block size-4 cursor-grab rounded-full border border-black bg-white shadow-sm outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-black active:cursor-grabbing" />
    </Slider.Root>
  );
}
