import type { PointerEvent } from "react";

export function setCircularHoverOrigin(event: PointerEvent<HTMLButtonElement>) {
  const surface = event.currentTarget.querySelector<HTMLElement>("[data-circular-surface]");
  if (!surface) return;

  const rect = surface.getBoundingClientRect();
  const x = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
  const y = Math.max(0, Math.min(rect.height, event.clientY - rect.top));
  surface.style.setProperty("--fill-x", `${x}px`);
  surface.style.setProperty("--fill-y", `${y}px`);
}
