"use client";

import { useEffect, useRef, useState } from "react";
import { ConveyorLoop } from "./conveyor-loop";
import styles from "./initial-loadar.module.css";

export function InitialLoadar() {
  const [visible, setVisible] = useState(true);
  const lineRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(false);
      return;
    }

    let frame = 0;
    const update = () => {
      const line = lineRef.current;
      if (!line) return;
      const progress = new DOMMatrixReadOnly(getComputedStyle(line).transform).a;
      if (counterRef.current) {
        counterRef.current.textContent = String(Math.round(progress * 100));
      }
      if (progress < 1) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    const timeout = window.setTimeout(() => setVisible(false), 4000);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className={styles.overlay} role="status" aria-label="Cargando la tienda" onAnimationEnd={(event) => { if (event.target === event.currentTarget) window.dispatchEvent(new Event("eden:page-revealed")); }}>
      <div className={styles.brand} aria-hidden="true">Eden</div>
      <div className={styles.line} aria-hidden="true">
        <ConveyorLoop trackLength={40} className={styles.conveyor} style={{ "--mask-color": "#fff" } as React.CSSProperties} />
      </div>
      <div ref={lineRef} className={styles.progress} aria-hidden="true" />
      <div className={styles.counter} aria-hidden="true">
        <span ref={counterRef}>0</span><span className={styles.percent}>%</span>
      </div>
    </div>
  );
}
