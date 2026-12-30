"use client";

import { Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";

const EASE = "cubic-bezier(.22, 1, .36, 1)";
const DURATION = 250;

type Change = { value: number; previous: number; direction: number; tick: number };

function roll(node: HTMLElement | null) {
  if (!node) return;
  node.getAnimations().forEach((animation) => animation.cancel());
  const direction = Number(node.dataset.direction);
  const leaving = node.dataset.roll === "out";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  node.animate(
    leaving
      ? [{ transform: "none", opacity: 1 }, { transform: `translateY(${direction * -100}%)`, opacity: 0 }]
      : [{ transform: `translateY(${direction * 100}%)`, opacity: 0 }, { transform: "none", opacity: 1 }],
    { duration: reduced ? 0 : DURATION, easing: EASE, fill: leaving ? "forwards" : "none" },
  );
}

function resize(node: HTMLElement | null) {
  if (!node) return;
  node.getAnimations().forEach((animation) => animation.cancel());
  const width = `${node.offsetWidth}px`;
  const leaving = node.dataset.column === "out";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  node.animate(leaving ? [{ width }, { width: "0px" }] : [{ width: "0px" }, { width }], {
    duration: reduced ? 0 : DURATION,
    easing: EASE,
    fill: leaving ? "forwards" : "none",
  });
}

function RollingDigits({ value, previous, direction, tick }: Change) {
  const now = String(value);
  const was = String(previous);
  const length = Math.max(now.length, was.length);

  return (
    <span className="pointer-events-none inline-flex select-none justify-self-center [grid-area:1/1]" aria-hidden="true">
      {Array.from({ length }, (_, index) => {
        const place = length - 1 - index;
        const digit = now[now.length - 1 - place];
        const old = was[was.length - 1 - place];
        if (digit === old) {
          return <span key={place} className="inline-grid overflow-hidden"><span className="[grid-area:1/1]">{digit}</span></span>;
        }
        const column = digit === undefined ? "out" : old === undefined ? "in" : undefined;
        return (
          <span key={`${place}-${tick}`} ref={column ? resize : undefined} className="inline-grid overflow-hidden" data-column={column}>
            {old !== undefined && <span ref={roll} className="[grid-area:1/1]" data-roll="out" data-direction={direction}>{old}</span>}
            {digit !== undefined && <span ref={roll} className="[grid-area:1/1]" data-roll="in" data-direction={direction}>{digit}</span>}
          </span>
        );
      })}
    </span>
  );
}

export function RollingNumber({ value, className }: { value: number; className?: string }) {
  const [change, setChange] = useState<Change>({ value, previous: value, direction: 1, tick: 0 });

  if (change.value !== value) {
    setChange({
      value,
      previous: change.value,
      direction: value > change.value ? 1 : -1,
      tick: change.tick + 1,
    });
  }

  return (
    <span className={`inline-grid select-none tabular-nums ${className ?? ""}`}>
      <output className="sr-only" aria-live="polite" aria-label="Cantidad seleccionada">{value}</output>
      <RollingDigits {...change} />
    </span>
  );
}

type RollingNumberStepperProps = {
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
};

export function RollingNumberStepper({ value, onValueChange, min = 1, max = 99 }: RollingNumberStepperProps) {
  const [change, setChange] = useState<Change>({ value, previous: value, direction: 1, tick: 0 });
  const valueRef = useRef(value);
  const hold = useRef<{ delay: ReturnType<typeof setTimeout> | null; repeat: ReturnType<typeof setInterval> | null }>({ delay: null, repeat: null });

  useEffect(() => {
    const timers = hold.current;
    return () => {
      if (timers.delay) clearTimeout(timers.delay);
      if (timers.repeat) clearInterval(timers.repeat);
    };
  }, []);

  useEffect(() => {
    if (value === valueRef.current) return;
    const previous = valueRef.current;
    valueRef.current = value;
    setChange((current) => ({ value, previous, direction: value > previous ? 1 : -1, tick: current.tick + 1 }));
  }, [value]);

  const release = () => {
    if (hold.current.delay) clearTimeout(hold.current.delay);
    if (hold.current.repeat) clearInterval(hold.current.repeat);
    hold.current.delay = null;
    hold.current.repeat = null;
  };

  const nudge = (direction: number) => {
    const previous = valueRef.current;
    const next = Math.min(max, Math.max(min, previous + direction));
    if (next === previous) {
      release();
      return false;
    }
    valueRef.current = next;
    setChange((current) => ({ value: next, previous, direction, tick: current.tick + 1 }));
    onValueChange(next);
    if (next === min || next === max) release();
    return next !== min && next !== max;
  };

  const press = (event: PointerEvent<HTMLButtonElement>, direction: number) => {
    if (event.button !== 0 || !event.isPrimary) return;
    release();
    if (!nudge(direction)) return;
    hold.current.delay = setTimeout(() => {
      hold.current.repeat = setInterval(() => nudge(direction), 120);
    }, 400);
  };

  const click = (event: MouseEvent<HTMLButtonElement>, direction: number) => {
    if (event.detail === 0) nudge(direction);
  };

  const buttonClass = "grid size-11 shrink-0 cursor-pointer touch-manipulation select-none place-items-center rounded-full bg-[#e9e9e9] transition-colors hover:bg-[#dedede] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="flex items-center gap-2" role="group" aria-label="Cantidad">
      <button type="button" aria-label="Disminuir cantidad" disabled={value <= min} className={buttonClass} onPointerDown={(event) => press(event, -1)} onPointerUp={release} onPointerLeave={release} onPointerCancel={release} onClick={(event) => click(event, -1)}>
        <Minus size={18} strokeWidth={1.5} aria-hidden="true" />
      </button>
      <span className="inline-grid w-8 select-none text-center text-lg tabular-nums">
        <output className="sr-only" aria-live="polite" aria-label="Cantidad seleccionada">{value}</output>
        <RollingDigits {...change} />
      </span>
      <button type="button" aria-label="Aumentar cantidad" disabled={value >= max} className={buttonClass} onPointerDown={(event) => press(event, 1)} onPointerUp={release} onPointerLeave={release} onPointerCancel={release} onClick={(event) => click(event, 1)}>
        <Plus size={18} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </div>
  );
}

export default RollingNumberStepper;
