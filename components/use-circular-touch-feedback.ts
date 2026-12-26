"use client";

import { useEffect, useRef, type MouseEvent, type PointerEvent } from "react";
import { setCircularHoverOrigin } from "./circular-hover-origin";

export function useCircularTouchFeedback(enabled: boolean) {
  const touched = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const button = useRef<HTMLButtonElement | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
    button.current?.removeAttribute("data-touch-active");
  }, []);

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    touched.current = enabled && event.pointerType === "touch";
    if (touched.current) setCircularHoverOrigin(event);
  };

  const onPointerCancel = () => {
    touched.current = false;
  };

  const onClick = (event: MouseEvent<HTMLButtonElement>) => {
    const isTouch = touched.current && event.detail > 0;
    touched.current = false;
    if (!isTouch) return false;

    if (timer.current) clearTimeout(timer.current);
    button.current = event.currentTarget;
    button.current.setAttribute("data-touch-active", "true");
    timer.current = setTimeout(() => {
      button.current?.removeAttribute("data-touch-active");
      timer.current = null;
    }, 300);
    return true;
  };

  return { onPointerDown, onPointerCancel, onClick };
}
