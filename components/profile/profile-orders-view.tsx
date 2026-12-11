"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ChevronDown, Loader2, Package } from "lucide-react";
import { formatPrice } from "@/lib/formatPrice";

type ProfileOrder = {
  id: string;
  date: string | null;
  total: number;
  items: { name: string; qty: number }[];
  trackingNumber: string | null;
};

function formatOrderDate(value: string | null) {
  if (!value || Number.isNaN(new Date(value).getTime())) return "No disponible";
  return new Intl.DateTimeFormat("es-CL", { dateStyle: "short", timeStyle: "short" }).format(new Date(value));
}

export function ProfileOrdersView({ onBack }: { onBack: () => void }) {
  const [orders, setOrders] = useState<ProfileOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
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

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white">
      <header className="flex items-center gap-3 border-b border-black/10 px-5 py-5 pr-16">
        <button type="button" onClick={onBack} aria-label="Volver al perfil" className="grid size-10 place-items-center rounded-full bg-[#f2f2f2]"><ArrowLeft size={20} /></button>
        <h2 className="text-xl font-medium">Pedidos</h2>
      </header>
      <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
        {loading ? <p role="status" className="flex items-center gap-2 text-sm text-[#666]"><Loader2 className="size-4 animate-spin motion-reduce:animate-none" /> Cargando pedidos...</p>
          : error ? <p role="alert" className="text-sm text-red-700">{error}</p>
          : orders.length === 0 ? <div className="rounded-[5px] bg-[#f4f4f4] p-6"><Package size={24} strokeWidth={1.5} /><h3 className="mt-4 text-lg font-medium">Aún no tienes pedidos</h3><p className="mt-2 text-sm text-[#666]">Cuando realices una compra, podrás consultarla aquí.</p></div>
          : <div className="space-y-3">
            <p className="mb-5 text-sm text-[#666]">{orders.length} {orders.length === 1 ? "pedido" : "pedidos"} disponibles</p>
            {orders.map((order) => <details key={order.id} className="group rounded-[5px] bg-[#f4f4f4] p-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0"><span className="block break-all text-base font-medium">#{order.id}</span><span className="mt-2 block text-sm text-[#666]">Fecha: {formatOrderDate(order.date)}</span><span className="mt-1 block text-sm text-[#666]">Total: <span className="text-black">{formatPrice(order.total)}</span></span></span>
                <span className="flex shrink-0 items-center gap-1 rounded-[5px] bg-black px-3 py-2 text-sm text-white">Detalles <ChevronDown size={16} className="group-open:rotate-180" /></span>
              </summary>
              <div className="mt-5 space-y-3 border-t border-black/15 pt-4 text-sm">
                <div className="flex justify-between gap-4"><span className="text-[#666]">Seguimiento</span><span className="break-all text-right">{order.trackingNumber || "No disponible"}</span></div>
                <div className="flex justify-between gap-4"><span className="text-[#666]">Productos</span><span className="text-right">{order.items.length ? order.items.map((item) => `${item.name}${item.qty > 1 ? ` ×${item.qty}` : ""}`).join(", ") : "No disponibles"}</span></div>
              </div>
            </details>)}
          </div>}
      </div>
    </div>
  );
}
