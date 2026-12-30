"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Confetti, type ConfettiRef } from "@/components/ui/confetti";
import styles from "./receipt.module.css";

const celebrationOptions = {
  particleCount: 160,
  spread: 115,
  startVelocity: 42,
  origin: { x: 0.5, y: 0.48 },
  colors: ["#ff6b6b", "#ffca57", "#4ecdc4", "#5b8def", "#c084fc", "#ff8ab8", "#ffffff"],
  disableForReducedMotion: true,
};

type Receipt = {
  order: string;
  date: string | null;
  address: string | null;
  paymentProvider: string | null;
  subtotal: number | null;
  shipping: number | null;
  total: number | null;
  items: { name: string; subtitle: string; variant?: string; category?: string; quantity: number | null; total: number | null }[];
};

const money = (value: number | null) =>
  value == null || !Number.isFinite(Number(value)) ? "No disponible" : new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 }).format(Number(value));

export default function PaymentReceipt({ preview }: { preview?: Receipt }) {
  const [receipt, setReceipt] = useState<Receipt | null>(preview ?? null);
  const [loading, setLoading] = useState(!preview);
  const [printVersion, setPrintVersion] = useState(0);
  const confettiRef = useRef<ConfettiRef>(null);
  const replayPrint = () => {
    setPrintVersion((version) => version + 1);
    confettiRef.current?.fire();
  };

  useEffect(() => {
    if (preview) return;
    const controller = new AbortController();
    fetch("/api/orders/receipt", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("No disponible");
        const data = await response.json();
        setReceipt(data.receipt);
      })
      .catch(() => {})
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [preview]);

  const date = receipt?.date ? new Date(receipt.date) : null;
  const formattedDate = date && !Number.isNaN(date.getTime())
    ? new Intl.DateTimeFormat("es-CL", { dateStyle: "long", timeZone: "America/Santiago" }).format(date)
    : "No disponible";

  return (
    <div className="relative min-h-[80vh] bg-[#f6f6f4] px-4 pb-24 pt-32 sm:px-8 sm:pt-36">
      <Confetti
        ref={confettiRef}
        options={celebrationOptions}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 h-full w-full"
      />
      {preview && (
        <button
          type="button"
          onClick={replayPrint}
          className="absolute right-8 top-36 hidden min-h-10 items-center justify-center rounded-[5px] border border-black/25 px-4 text-sm font-medium text-black transition-colors hover:border-black hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black lg:inline-flex"
        >
          Repetir impresión
        </button>
      )}
      <section className={`mx-auto max-w-[610px] ${styles.receiptScale}`} aria-labelledby="payment-success">
        <div className="relative z-10 rounded-[16px] border border-white/15 bg-[#252525] px-5 pb-5 pt-5 text-white shadow-[0_12px_30px_rgba(0,0,0,0.18)] sm:px-7 sm:pt-6">
          <div className="flex items-center justify-center gap-4 rounded-[10px] bg-black px-5 py-4">
            <div>
              <h1 id="payment-success" className="flex items-center gap-2 text-lg font-medium sm:text-xl">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-green-700 text-white">
                  <Check key={printVersion} className={styles.successCheck} size={19} strokeWidth={2.5} aria-hidden="true" />
                </span>
                Pago completado
              </h1>
            </div>
          </div>
          <div aria-hidden="true" className="mt-5 h-3 rounded-full bg-black" />
        </div>

        <div className="relative z-20 mx-auto -mt-[25px] w-[calc(100%-2.5rem)] drop-shadow-[0_5px_8px_rgba(0,0,0,0.12)] sm:w-[calc(100%-4rem)]">
          <div className="overflow-hidden">
          <article key={printVersion} className={`${styles.paper} bg-[#fffefa] px-6 pb-12 pt-12 text-[#181818] shadow-[0_12px_26px_rgba(0,0,0,0.13)] sm:px-10`}>
            <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">¡Gracias por tu compra!</h2>
            {loading ? (
              <p role="status" className="mt-8 border-t border-dashed border-neutral-400 pt-6 text-center text-sm text-neutral-600">Cargando los detalles de tu pedido…</p>
            ) : !receipt ? (
              <p role="status" className="mt-8 border-t border-dashed border-neutral-400 pt-6 text-center text-sm leading-6 text-neutral-600">Tu pago fue confirmado, pero no pudimos cargar el detalle del pedido. Si necesitas ayuda, escríbenos a <a href="mailto:eden.estudio1@gmail.com" className="text-black underline underline-offset-4">eden.estudio1@gmail.com</a>.</p>
            ) : (
              <>
                <div className="mt-8 border-y border-dashed border-neutral-400 py-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">Tu pedido</h3>
                  {receipt.items.length ? (
                    <ul className="mt-4 divide-y divide-dashed divide-neutral-300">
                      {receipt.items.map((item, index) => (
                        <li key={index} className="flex justify-between gap-4 py-4 first:pt-0 last:pb-0">
                          <div className="min-w-0"><p className="break-words font-semibold">{item.name}</p><div className="mt-1 space-y-1 text-sm text-neutral-600">{item.subtitle && <p>{item.subtitle}</p>}{item.variant && <p>Opción: {item.variant}</p>}{item.category && <p>Categoría: {item.category}</p>}{item.quantity != null && <p>Cantidad: {item.quantity}</p>}</div></div>
                          {item.total != null && <span className="shrink-0 text-sm font-medium">{money(item.total)}</span>}
                        </li>
                      ))}
                    </ul>
                  ) : <p className="mt-4 text-sm text-neutral-600">El detalle de los productos no está disponible en este momento.</p>}
                </div>
                <dl className="space-y-3 border-b border-dashed border-neutral-400 py-6 text-sm">
                  {([["Fecha", formattedDate], ["Orden", receipt.order || "No disponible"], ["Domicilio", receipt.address || "No disponible"], ["Pago", receipt.paymentProvider ? `A través de ${receipt.paymentProvider}` : "No disponible"]] as const).map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-6"><dt className="shrink-0 text-neutral-500">{label}</dt><dd className="break-words text-right">{value}</dd></div>
                  ))}
                </dl>
                <dl className="space-y-3 py-6 text-sm">
                  {receipt.subtotal != null && <div className="flex justify-between gap-4"><dt className="text-neutral-500">Subtotal</dt><dd>{money(receipt.subtotal)}</dd></div>}
                  {receipt.shipping != null && <div className="flex justify-between gap-4"><dt className="text-neutral-500">Envío</dt><dd>{money(receipt.shipping)}</dd></div>}
                  <div className="flex justify-between gap-4 border-t border-dashed border-neutral-400 pt-5 text-xl font-bold"><dt>Total</dt><dd>{money(receipt.total)}</dd></div>
                </dl>
                <p className="text-center text-sm text-neutral-600">Gracias por elegir Eden.</p>
              </>
            )}
          </article>
          </div>
        </div>
      </section>
        <div className="mx-auto mt-8 w-full max-w-[488px]">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/" className="inline-flex min-h-12 flex-1 items-center justify-center rounded-[5px] border border-black/25 px-5 text-sm font-medium text-black transition-colors hover:border-black hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black">
              Volver al inicio
            </Link>
          </div>
        </div>
      {preview && (
        <div className="mt-8 text-center lg:hidden">
          <button
            type="button"
            onClick={replayPrint}
            className="inline-flex min-h-10 items-center justify-center rounded-[5px] border border-black/25 px-4 text-sm font-medium text-black transition-colors hover:border-black hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
          >
            Repetir impresión
          </button>
        </div>
      )}
    </div>
  );
}
