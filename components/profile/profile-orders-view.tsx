"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronDown, Package } from "lucide-react";
import { formatPrice } from "@/lib/formatPrice";
import { Skeleton } from "@/components/skeleton";
import styles from "./profile-orders.module.css";

type ProfileOrder = {
  id: string;
  date: string | null;
  total: number;
  subtotal?: number | null;
  shippingCost?: number | null;
  paymentProvider?: string | null;
  items: { name: string; qty: number; unitPrice?: number | null; subtitle?: string; category?: string; variant?: string }[];
  trackingNumber: string | null;
  deliveryStatus?: "pending" | "delivered" | null;
};

function formatOrderDate(value: string | null) {
  if (!value || Number.isNaN(new Date(value).getTime())) return "No disponible";
  return new Intl.DateTimeFormat("es-CL", { dateStyle: "short", timeStyle: "short" }).format(new Date(value));
}

const previewItems: ProfileOrder["items"] = [
  { name: "Counter-strike Audifonos", subtitle: "Soporte de Audifonos", category: "Soportes", variant: "Anti-Terrorista", qty: 1, unitPrice: 18990 },
  { name: "Soporte para audífonos", category: "Soportes", variant: "Blanco", qty: 1, unitPrice: 14990 },
];

function OrderStatus({ order }: { order: ProfileOrder }) {
  const current = order.deliveryStatus === "delivered" ? 2 : order.trackingNumber?.trim() ? 1 : 0;
  const steps = [
    { label: "Preparación", gradient: "linear-gradient(90deg, #f8df75, #ce9c00)", text: "text-[#765900]" },
    { label: "En camino", gradient: "linear-gradient(90deg, #a5d8f5, #2878c8)", text: "text-[#175a9d]" },
    { label: "Entregado", gradient: "linear-gradient(90deg, #a4db9b, #228451)", text: "text-[#17633c]" },
  ];
  if (!order.deliveryStatus) return (
    <span className="mt-5 flex justify-between gap-3 border-t border-black/10 pt-4 text-sm">
      <span className="text-[#555]">Estado</span>
      <span className="text-right text-[#555]">Entrega sin confirmar</span>
    </span>
  );
  const activeBlocks = (current + 1) * 16;
  return (
    <span className="mt-5 block border-t border-black/10 pt-4">
      <span className="flex items-center justify-between gap-3 text-sm">
        <span className="text-[#555]">Estado</span>
        <span className={`font-medium ${steps[current].text}`}>{steps[current].label}</span>
      </span>
      <span aria-hidden="true" className={`mt-3 grid grid-cols-[repeat(48,minmax(0,1fr))] gap-[2px] ${styles.statusEntrance}`}>
        {Array.from({ length: 144 }, (_, index) => {
          const column = index % 48;
          return <span key={index} className={`h-1 ${column < activeBlocks ? "" : "bg-black/15"}`} style={column < activeBlocks ? {
            backgroundImage: steps[current].gradient,
            backgroundSize: `${activeBlocks * 100}% 100%`,
            backgroundPosition: `${column / (activeBlocks - 1) * 100}% 0`,
          } : undefined} />;
        })}
      </span>
    </span>
  );
}

function OrdersSkeleton() {
  return (
    <div role="status" aria-label="Cargando pedidos" className="space-y-3">
      <span className="sr-only">Cargando pedidos...</span>
      <Skeleton aria-hidden="true" className="mb-5 h-4 w-32 bg-[#e5e5e5] motion-reduce:!animate-none" />
      {[0, 1].map((item) => <div key={item} aria-hidden="true" className="rounded-[5px] bg-[#f4f4f4] p-4">
        <div className="flex justify-between gap-4">
          <div className="flex-1 space-y-3">
            <Skeleton className="h-4 w-3/5 bg-[#dedede] motion-reduce:!animate-none" />
            <Skeleton className="h-3 w-2/5 bg-[#dedede] motion-reduce:!animate-none" />
            <Skeleton className="h-3 w-1/3 bg-[#dedede] motion-reduce:!animate-none" />
          </div>
          <Skeleton className="h-9 w-20 bg-[#dedede] motion-reduce:!animate-none" />
        </div>
        <Skeleton className="mt-5 h-3 w-full bg-[#dedede] motion-reduce:!animate-none" />
      </div>)}
    </div>
  );
}

export function ProfileOrdersView({ onBack }: { onBack: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [orders, setOrders] = useState<ProfileOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<"pending" | "delivered">("pending");
  useEffect(() => {
    // Vista temporal local: no consulta ni modifica pedidos reales.
    if (process.env.NODE_ENV === "development" && new URLSearchParams(window.location.search).get("previewPedidos") === "1") {
      setPreview(true);
      setOrders([{
        id: "EDEN-EJEMPLO-001",
        date: "2026-12-20T15:30:00-03:00",
        total: 37580,
        subtotal: 33980,
        shippingCost: 3600,
        paymentProvider: "FLOW",
        items: previewItems,
        trackingNumber: "BLUE-EJEMPLO-123",
        deliveryStatus: "pending",
      }, {
        id: "EDEN-EJEMPLO-002",
        date: "2026-12-10T15:30:00-03:00",
        total: 37580,
        subtotal: 33980,
        shippingCost: 3600,
        paymentProvider: "FLOW",
        items: previewItems,
        trackingNumber: "BLUE-EJEMPLO-456",
        deliveryStatus: "delivered",
      }, {
        id: "EDEN-EJEMPLO-003",
        date: "2026-12-21T15:30:00-03:00",
        total: 37580,
        subtotal: 33980,
        shippingCost: 3600,
        paymentProvider: "FLOW",
        items: previewItems,
        trackingNumber: null,
        deliveryStatus: "pending",
      }]);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    fetch("/api/profile/orders", { credentials: "include", cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data.ok) throw new Error();
        setOrders(Array.isArray(data.orders) ? data.orders : []);
      })
      .catch(() => { if (!controller.signal.aborted) setError("No pudimos cargar tus pedidos. Inténtalo de nuevo."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (loading || !container || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Una sola entrada al terminar la carga; no observa ni espera el scroll.
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    const elements = new Set<HTMLElement>();
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement;
      if (!node.textContent?.trim() || !parent || parent.closest('[aria-hidden="true"], .sr-only')) continue;
      if (parent.getClientRects().length) elements.add(parent);
    }
    const ordered = [...elements].sort((a, b) => {
      const first = a.getBoundingClientRect();
      const second = b.getBoundingClientRect();
      return first.top - second.top || first.left - second.left;
    });
    const animations = ordered.map((element, index) => element.animate(
      [
        { opacity: 0, transform: "translateY(6px)", filter: "blur(3px)" },
        { opacity: 1, transform: "translateY(0)", filter: "blur(0px)" },
      ],
      { duration: 850, delay: Math.min(index * 65, 1300), easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "backwards" },
    ));
    return () => animations.forEach((animation) => animation.cancel());
  }, [loading, error]);

  const visibleOrders = orders.filter((order) =>
    selectedStatus === "delivered" ? order.deliveryStatus === "delivered" : order.deliveryStatus !== "delivered"
  );

  return (
    <div ref={containerRef} className="flex min-h-0 flex-1 flex-col bg-white">
      <header className="flex items-center gap-3 border-b border-black/10 px-5 py-5 pr-16">
        <button type="button" onClick={onBack} aria-label="Volver al perfil" className="grid size-10 cursor-pointer place-items-center rounded-full bg-[#f2f2f2]"><ArrowLeft size={20} /></button>
        <h2 className="text-xl font-medium">Pedidos</h2>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8">
        {preview && <p className="mb-5 rounded-[5px] border border-black/15 bg-[#f4f4f4] px-4 py-3 text-sm text-black">Vista previa local: los pedidos y sus datos son ficticios.</p>}
        {!loading && !error && <>
          <div role="group" aria-label="Filtrar pedidos por estado de entrega" className="mb-6 grid grid-cols-2 border-b border-black/15">
            {([["pending", "Pendientes"], ["delivered", "Entregados"]] as const).map(([status, label]) => (
              <button key={status} type="button" aria-pressed={selectedStatus === status} onClick={() => setSelectedStatus(status)} className={`-mb-px min-h-11 cursor-pointer border-b-2 px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${selectedStatus === status ? "border-black text-black" : "border-transparent text-[#666] hover:text-black"}`}>
                {label}
              </button>
            ))}
          </div>
        </>}
        {loading ? <OrdersSkeleton />
          : error ? <p role="alert" className="text-sm text-red-700">{error}</p>
          : visibleOrders.length === 0 ? <div className="rounded-[5px] bg-[#f4f4f4] p-6"><Package size={24} strokeWidth={1.5} /><h3 className="mt-4 text-lg font-medium">No tienes pedidos {selectedStatus === "pending" ? "pendientes" : "entregados"}</h3><p className="mt-2 text-sm text-[#666]">Cuando tengas pedidos disponibles, podrás consultarlos aquí.</p></div>
          : <div className="space-y-3">
            <p className="mb-5 text-sm text-[#666]">{visibleOrders.length} {visibleOrders.length === 1 ? "pedido" : "pedidos"} {selectedStatus === "pending" ? (visibleOrders.length === 1 ? "pendiente o sin confirmar" : "pendientes o sin confirmar") : (visibleOrders.length === 1 ? "entregado" : "entregados")}</p>
            {visibleOrders.map((order) => <details key={order.id} className={`group/order rounded-[5px] bg-[#f4f4f4] p-4 ${styles.orderDetails}`}>
              <summary className="block cursor-pointer list-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-4">
                  <span className="min-w-0"><span className="block break-all text-base font-medium">#{order.id}</span><span className="mt-2 block text-sm text-[#666]">Fecha: {formatOrderDate(order.date)}</span><span className="mt-1 block text-sm text-[#666]">Total: <span className="text-black">{formatPrice(order.total)}</span></span></span>
                  <span className="flex shrink-0 items-center gap-1 rounded-[5px] bg-black px-3 py-2 text-sm text-white">Detalles <ChevronDown size={16} className="group-open/order:rotate-180" /></span>
                </span>
                <OrderStatus order={order} />
              </summary>
              <div className="mt-5 space-y-3 border-t border-black/15 pt-4 text-sm">
                <div className="flex justify-between gap-4"><span className="text-[#666]">Seguimiento</span><span className="break-all text-right">{order.trackingNumber || "No disponible"}</span></div>
                <details className="group/products border-y border-black/10">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black [&::-webkit-details-marker]:hidden">
                    <span>Productos <span className="font-normal text-[#666]">({order.items.reduce((total, item) => total + item.qty, 0)})</span></span>
                    <ChevronDown size={16} className="shrink-0 group-open/products:rotate-180" aria-hidden="true" />
                  </summary>
                  <ul className="space-y-3 pb-4">
                    {order.items.map((item, index) => <li key={`${item.name}-${index}`} className="flex justify-between gap-4">
                      <span className="min-w-0">
                        <span className="block font-medium">{item.name}</span>
                        {item.subtitle && <span className="mt-1 block text-[#666]">{item.subtitle}</span>}
                        {item.variant && <span className="mt-1 block text-[#666]">Opción: {item.variant}</span>}
                        {item.category && <span className="mt-1 block text-[#666]">Categoría: {item.category}</span>}
                        <span className="mt-1 block text-[#666]">Cantidad: {item.qty}</span>
                      </span>
                      {item.unitPrice != null && <span className="shrink-0 tabular-nums">{formatPrice(item.unitPrice * item.qty)}</span>}
                    </li>)}
                  </ul>
                  {!order.items.length && <p className="pb-4 text-[#666]">No disponibles</p>}
                </details>
                <>
                  <div className="flex justify-between gap-4"><span className="text-[#666]">Pago</span><span className="text-right">Aprobado{order.paymentProvider ? ` · ${order.paymentProvider === "FLOW" ? "Flow" : order.paymentProvider}` : ""}</span></div>
                  {order.subtotal != null && <div className="flex justify-between gap-4"><span className="text-[#666]">Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>}
                  {order.shippingCost != null && <div className="flex justify-between gap-4"><span className="text-[#666]">Envío</span><span>{formatPrice(order.shippingCost)}</span></div>}
                  <div className="flex justify-between gap-4 border-t border-black/10 pt-3 font-medium"><span>Total pagado</span><span>{formatPrice(order.total)}</span></div>
                </>
              </div>
            </details>)}
          </div>}
      </div>
    </div>
  );
}
