"use client";

import * as React from "react";
import confetti from "canvas-confetti";
import type {
  CreateTypes,
  GlobalOptions,
  Options,
} from "canvas-confetti";
import { Button } from "@/components/ui/button";

type ConfettiApi = { fire: (options?: Options) => void };
export type ConfettiRef = ConfettiApi | null;

type ConfettiProps = React.ComponentPropsWithRef<"canvas"> & {
  options?: Options;
  globalOptions?: GlobalOptions;
  manualstart?: boolean;
  children?: React.ReactNode;
};

const defaultGlobalOptions: GlobalOptions = {
  resize: true,
  useWorker: true,
  disableForReducedMotion: true,
};

const Confetti = React.forwardRef<ConfettiRef, ConfettiProps>(
  ({ options, globalOptions = defaultGlobalOptions, manualstart = false, children, ...props }, ref) => {
    const instanceRef = React.useRef<CreateTypes | null>(null);
    const canvasRef = React.useCallback((node: HTMLCanvasElement | null) => {
      if (node) {
        if (!instanceRef.current) {
          instanceRef.current = confetti.create(node, {
            ...globalOptions,
            resize: true,
            disableForReducedMotion: true,
          });
        }
      } else {
        instanceRef.current?.reset();
        instanceRef.current = null;
      }
    }, [globalOptions]);
    const fire = React.useCallback((extra: Options = {}) => {
      void instanceRef.current?.({ ...options, ...extra, disableForReducedMotion: true });
    }, [options]);
    const api = React.useMemo(() => ({ fire }), [fire]);
    React.useImperativeHandle(ref, () => api, [api]);

    React.useEffect(() => {
      if (!manualstart) fire();
    }, [manualstart, fire]);

    return <><canvas ref={canvasRef} {...props} />{children}</>;
  },
);
Confetti.displayName = "Confetti";

type ConfettiButtonProps = React.ComponentProps<typeof Button> & {
  options?: Options;
};

function ConfettiButton({ options, onClick, ...props }: ConfettiButtonProps) {
  return (
    <Button
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const rect = event.currentTarget.getBoundingClientRect();
        void confetti({
          ...options,
          disableForReducedMotion: true,
          origin: {
            x: (rect.left + rect.width / 2) / window.innerWidth,
            y: (rect.top + rect.height / 2) / window.innerHeight,
          },
        });
      }}
    />
  );
}

export { Confetti, ConfettiButton };
