import { authorizedOrder } from "@/lib/checkout";
import { failure, guard, HttpError } from "@/lib/security";
import { strapiAdminFetch } from "@/lib/strapi-admin";

type Item = {
  id?: number;
  productNameSnapshot?: string;
  productSubtitleSnapshot?: string;
  variantNameSnapshot?: string;
  categoryNameSnapshot?: string;
  orderItemName?: string;
  qty?: number;
  lineTotal?: number;
};

type ReceiptOrder = {
  commerceOrder: string;
  statusOrder: string;
  orderNumber?: string;
  paidAt?: string;
  total?: number;
  subtotal?: number;
  shippingCost?: number;
  calle?: string;
  numero?: string;
  depto?: string;
  comuna?: string;
  region?: string;
  paymentProvider?: string;
  order_items?: Array<Item & { attributes?: Item }> | { data?: Array<Item & { attributes?: Item }> };
};

export async function GET(req: Request) {
  try {
    await guard(req, "order-receipt", 120, false);
    const { order } = await authorizedOrder();
    if (order.statusOrder !== "PAID") throw new HttpError(409, "Pedido aún no confirmado.");

    const query = new URLSearchParams();
    ["commerceOrder", "statusOrder", "orderNumber", "paidAt", "total", "subtotal", "shippingCost", "calle", "numero", "depto", "comuna", "region", "paymentProvider"]
      .forEach((field, index) => query.set(`fields[${index}]`, field));
    ["productNameSnapshot", "productSubtitleSnapshot", "variantNameSnapshot", "categoryNameSnapshot", "orderItemName", "qty", "lineTotal"]
      .forEach((field, index) => query.set(`populate[order_items][fields][${index}]`, field));
    const result = await strapiAdminFetch<{ data: ReceiptOrder }>(`/api/orders/${order.documentId}?${query}`);
    const data = result.data;
    if (!data || data.commerceOrder !== order.commerceOrder || data.statusOrder !== "PAID") {
      throw new HttpError(404, "Pedido no disponible.");
    }
    const rawItems = Array.isArray(data.order_items) ? data.order_items : data.order_items?.data ?? [];
    const items = rawItems.map((entry) => {
      const item: Item = entry.attributes ?? entry;
      return {
        name: item.productNameSnapshot || item.variantNameSnapshot || item.orderItemName || "Producto",
        subtitle: item.productSubtitleSnapshot || "",
        variant: item.productNameSnapshot ? item.variantNameSnapshot || "" : "",
        category: item.categoryNameSnapshot || "",
        quantity: item.qty ?? null,
        total: item.lineTotal ?? null,
      };
    });
    const address = [
      [data.calle, data.numero].filter(Boolean).join(" "),
      data.depto,
      data.comuna,
      data.region,
    ].filter(Boolean).join(", ");

    return Response.json({
      ok: true,
      receipt: {
        order: data.orderNumber || data.commerceOrder,
        date: data.paidAt || null,
        address: address || null,
        paymentProvider: data.paymentProvider || null,
        subtotal: data.subtotal ?? null,
        shipping: data.shippingCost ?? null,
        total: data.total ?? null,
        items,
      },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return failure(error);
  }
}
