"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CircleX,
  Clock3,
  RefreshCw,
  ShoppingBag,
  TriangleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { useCartWizard } from "@/hooks/use-cart-wizard";
import { useNavigationTransition } from "@/components/navigation-transition-provider";
import PaymentReceipt from "./payment-receipt";

type UiStatus = "loading" | "paid" | "rejected" | "pending" | "error";

type FlowDetail = {
  message?: string;
  status?: string | number;
  paymentStatus?: string | number;
  state?: string | number;
  [key: string]: unknown;
};

type OrderStatusData = {
  statusOrder?: string;
  paidAt?: string | null;
  commerceOrder?: string;
  flowToken?: string | null;
};

function FlowReturnContent() {
  const searchParams = useSearchParams();
  const { navigateWithTransition } = useNavigationTransition();

  const tokenFromUrl = useMemo(() => searchParams.get("token"), [searchParams]);

  const [status, setStatus] = useState<UiStatus>("loading");
  const [, setDetail] = useState<FlowDetail | OrderStatusData | null>(null);

  const cart = useCart();
  const wizard = useCartWizard();
  const finishedRef = useRef(false);

  useEffect(() => {
    let alive = true;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let tries = 0;
    const maxTries = 15;

    const markPaid = (info?: FlowDetail | OrderStatusData | null) => {
      if (!alive || finishedRef.current) return;

      finishedRef.current = true;

      setStatus("paid");
      setDetail(info ?? null);

      cart.clear();
      wizard.resetWizard?.();

      if (typeof window !== "undefined") {
        setTimeout(() => {
          try {
            localStorage.removeItem("eden_last_flow_token");
            localStorage.removeItem("eden_last_order_id");
            localStorage.removeItem("eden_last_order_document_id");
            localStorage.removeItem("eden_last_commerce_order");
          } catch {}
        }, 5000);
      }
    };

    const markRejected = (info?: FlowDetail | OrderStatusData | null) => {
      if (!alive || finishedRef.current) return;

      finishedRef.current = true;
      setStatus("rejected");
      setDetail(info ?? null);
    };

    const markError = (
      message: string,
      info?: FlowDetail | OrderStatusData | null
    ) => {
      if (!alive || finishedRef.current) return;

      finishedRef.current = true;
      setStatus("error");
      setDetail(info ?? { message });
    };

    const checkOrderInStrapi = async (): Promise<
      "paid" | "rejected" | "pending" | "not-found" | "error"
    > => {
      let orderDocumentId = "";
      let commerceOrder = "";

      try {
        orderDocumentId =
          localStorage.getItem("eden_last_order_document_id") ?? "";
        commerceOrder =
          localStorage.getItem("eden_last_commerce_order") ?? "";
      } catch {}

      console.log("DEBUG STRAPI IDS", {
        orderDocumentId,
        commerceOrder,
      });

      if (!orderDocumentId && !commerceOrder) {
        return "not-found";
      }

      const qs = new URLSearchParams();
      if (orderDocumentId) {
        qs.set("orderDocumentId", orderDocumentId);
      } else {
        qs.set("commerceOrder", commerceOrder);
      }

      try {
        const res = await fetch(`/api/orders/get-status?${qs.toString()}`, {
          method: "GET",
          cache: "no-store",
        });

        const json = await res.json();

        console.log("GET STATUS RESPONSE", {
          status: res.status,
          ok: res.ok,
          json,
        });

        if (!alive || finishedRef.current) return "error";

        if (!res.ok || !json?.ok) {
          return "error";
        }

        const order = json?.data ?? null;
        setDetail(order);

        const statusOrder = String(order?.statusOrder ?? "").toUpperCase();

        if (statusOrder === "PAID") {
          markPaid(order);
          return "paid";
        }

        if (
          statusOrder === "REJECTED" ||
          statusOrder === "FAILED" ||
          statusOrder === "CANCELLED" ||
          statusOrder === "CANCELED"
        ) {
          markRejected(order);
          return "rejected";
        }

        if (statusOrder) {
          setStatus("pending");
          return "pending";
        }

        return "not-found";
      } catch (error) {
        console.error("ERROR GET STATUS", error);
        return "error";
      }
    };

    const checkFlowStatus = async (): Promise<
      "paid" | "rejected" | "pending" | "no-token" | "error"
    > => {
      let token = tokenFromUrl;

      if (!token) {
        try {
          token = localStorage.getItem("eden_last_flow_token") ?? "";
        } catch {}
      }

      if (!token) {
        return "no-token";
      }

      const res = await fetch(
        `/api/flow/status?token=${encodeURIComponent(token)}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const json: {
        ok?: boolean;
        data?: FlowDetail;
        message?: string;
        error?: string;
      } = await res.json();

      if (!alive || finishedRef.current) return "error";

      if (!res.ok || !json?.ok) {
        markError(
          json?.error ?? json?.message ?? "Error consultando Flow.",
          json?.data ?? null
        );
        return "error";
      }

      const data = json?.data ?? null;
      const rawStatus = data?.status ?? data?.paymentStatus ?? data?.state ?? null;
      const s = String(rawStatus ?? "").toLowerCase();

      setDetail(data);

      if (
        s === "2" ||
        s.includes("paid") ||
        s.includes("authorized") ||
        s.includes("success")
      ) {
        markPaid(data);
        return "paid";
      }

      if (
        s === "3" ||
        s.includes("rejected") ||
        s.includes("failed") ||
        s.includes("canceled")
      ) {
        markRejected(data);
        return "rejected";
      }

      setStatus("pending");
      return "pending";
    };

    const tick = async () => {
      if (!alive || finishedRef.current) return;

      tries += 1;

      try {
        const orderResult = await checkOrderInStrapi();
        if (!alive || finishedRef.current) return;

        if (orderResult === "paid" || orderResult === "rejected") {
          return;
        }

        if (orderResult === "pending") {
          if (tries < maxTries && !finishedRef.current) {
            timeoutId = setTimeout(tick, 2000);
          }
          return;
        }

        const flowResult = await checkFlowStatus();
        if (!alive || finishedRef.current) return;

        if (flowResult === "paid" || flowResult === "rejected") {
          return;
        }

        if (flowResult === "pending" && tries < maxTries && !finishedRef.current) {
          timeoutId = setTimeout(tick, 2000);
          return;
        }

        if (flowResult === "no-token") {
          markError("No encontramos datos suficientes para validar el pago.");
          return;
        }

        if (flowResult === "error") {
          return;
        }

        if (tries < maxTries && !finishedRef.current) {
          timeoutId = setTimeout(tick, 2000);
        }
      } catch (e: unknown) {
        if (!alive || finishedRef.current) return;

        const message =
          e instanceof Error ? e.message : "Error consultando el estado.";

        markError(message);
      }
    };

    tick();

    return () => {
      alive = false;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [tokenFromUrl, cart, wizard]);

  if (status !== "paid") {
    const isWaiting = status === "loading" || status === "pending";
    const Icon = isWaiting ? Clock3 : status === "rejected" ? CircleX : TriangleAlert;
    const title = status === "loading"
      ? "Estamos revisando tu pago"
      : status === "pending"
        ? "Tu pago está pendiente"
        : status === "rejected"
          ? "Pago rechazado o cancelado"
          : "No pudimos validar tu pago";
    const description = isWaiting
      ? "Estamos esperando la confirmación de tu pago. Puedes volver a consultar su estado en unos momentos."
      : status === "rejected"
        ? "Puedes volver al carrito e intentar realizar el pago nuevamente."
        : "Esto no significa necesariamente que tu pago haya fallado. Vuelve a consultar su estado antes de intentar pagar otra vez.";

    return (
      <div className="flex min-h-[min(720px,85vh)] items-center bg-[#f6f6f4] px-6 pb-20 pt-36 sm:px-8 lg:px-12">
        <section className="mx-auto w-full max-w-2xl text-center" aria-live="polite" aria-busy={status === "loading"}>
          <div className={`mx-auto flex size-14 items-center justify-center rounded-full ${isWaiting ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-700"}`}>
            <Icon size={25} strokeWidth={1.8} aria-hidden="true" />
          </div>
          <h1 className="mt-8 text-4xl font-semibold leading-[1.08] tracking-tight text-black sm:text-5xl">
            {title}
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-base leading-7 text-neutral-600">{description}</p>
          {status !== "loading" && (
            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              {status !== "rejected" && (
                <Button onClick={() => window.location.reload()} className="min-h-12 rounded-[5px] bg-black px-6 text-sm font-medium text-white hover:bg-neutral-700">
                  <RefreshCw size={16} aria-hidden="true" />
                  Consultar estado
                </Button>
              )}
              {status !== "pending" && (
                <Button
                  onClick={() => navigateWithTransition("/cart")}
                  className={status === "rejected"
                    ? "min-h-12 rounded-[5px] bg-black px-6 text-sm font-medium text-white hover:bg-neutral-700"
                    : "min-h-12 rounded-[5px] border border-black/25 bg-transparent px-6 text-sm font-medium text-black hover:border-black hover:bg-black/5"}
                >
                  <ShoppingBag size={16} aria-hidden="true" />
                  Volver al carrito
                </Button>
              )}
            </div>
          )}
          {status === "error" && (
            <p className="mx-auto mt-7 max-w-md text-sm leading-6 text-neutral-600">
              Si el problema continúa, escríbenos a{" "}
              <a href="mailto:eden.estudio1@gmail.com" className="text-black underline underline-offset-4">eden.estudio1@gmail.com</a>.
            </p>
          )}
        </section>
      </div>
    );
  }

  return <PaymentReceipt />;
}

export default function FlowReturnPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl px-4 py-16">
          <div className="rounded-md border bg-white p-6">
            <h1 className="text-xl font-black">RESULTADO DEL PAGO</h1>
            <p className="mt-2 text-sm text-muted-foreground">Cargando…</p>
          </div>
        </div>
      }
    >
      <FlowReturnContent />
    </Suspense>
  );
}
