"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";

type TurnstileApi = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window { turnstile?: TurnstileApi }
}

export function Turnstile({ pending, onReadyChange }: { pending: boolean; onReadyChange: (ready: boolean) => void }) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const submitted = useRef(false);
  const [token, setToken] = useState("");
  const [error, setError] = useState(false);

  const renderWidget = useCallback(() => {
    if (!container.current || !window.turnstile || !siteKey || widget.current) return;
    widget.current = window.turnstile.render(container.current, {
      sitekey: siteKey,
      action: "register",
      size: "flexible",
      "response-field": false,
      callback: (value: string) => { setToken(value); setError(false); onReadyChange(true); },
      "expired-callback": () => { setToken(""); onReadyChange(false); },
      "error-callback": () => { setToken(""); setError(true); onReadyChange(false); },
    });
  }, [onReadyChange, siteKey]);

  useEffect(() => {
    renderWidget();
    return () => {
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, [renderWidget]);

  useEffect(() => {
    if (pending) submitted.current = true;
    else if (submitted.current && widget.current && window.turnstile) {
      submitted.current = false;
      setToken("");
      onReadyChange(false);
      window.turnstile.reset(widget.current);
    }
  }, [pending, onReadyChange]);

  if (!siteKey) return <p role="alert" className="mt-5 text-sm text-red-700">La verificación de seguridad no está disponible. Inténtalo más tarde.</p>;
  return (
    <div className="mt-6">
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={renderWidget} onError={() => setError(true)} />
      <div ref={container} />
      <input type="hidden" name="cf-turnstile-response" value={token} />
      {error && <p role="alert" className="mt-2 text-sm text-red-700">No se pudo cargar la verificación de seguridad. Recarga e inténtalo de nuevo.</p>}
    </div>
  );
}
