import { randomUUID } from "node:crypto";
import { guard, jsonBody, failure, HttpError, signReceipt, verifyReceipt, text, email } from "@/lib/security";
import { getShippingCost } from "@/lib/shipping";
// app/api/orders/create/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { strapiAdminFetch } from "@/lib/strapi-admin";
import type { PrintQuoteSnapshot } from "@/types/print-quote";
import { cartProductTitle } from "@/lib/cart-product-details";
import { promotionalPrice } from "@/lib/promotion-price";

type CreateOrderBody = {
  items: Array<{
    variantId: number;
    qty: number;
    unitPrice: number;
    sku?: string | null;
    variantName?: string | null;
    productName?: string | null;
    productSubtitle?: string | null;
    categoryName?: string | null;
    imageUrl?: string | null;
    printQuote?: PrintQuoteSnapshot | null;
  }>;
  step02: {
    name: string;
    email: string;
    phoneRest: string;
  };
  step03: {
    region: string | null;
    comuna: string | null;
    calle: string;
    numero: string;
    depto?: string;
    nota?: string;
    shippingCost?: number;
  };
  subtotal: number;
  shippingCost: number;
  total: number;
};

type StrapiSingleResponse<T> = {
  data?: T;
  error?: {
    message?: string;
    [key: string]: unknown;
  };
};

type CreatedOrderData = {
  id: number;
  documentId: string;
};

type CreatedOrderItemData = {
  id: number;
  documentId?: string;
};

type CreatedOrderImprimeData = {
  id: number;
  documentId?: string;
};

type OrderPayload = {
  data: {
    orderName: string;
    orderNumber: string;
    commerceOrder: string;
    statusOrder: string;
    subtotal: number;
    shippingCost: number;
    total: number;
    customerName: string;
    customerEmail: string;
    phone: string;
    region: string | null;
    comuna: string | null;
    calle: string;
    numero: string;
    depto: string;
    nota: string;
    paymentProvider: string;
    customer?: number;
  };
};

type OrderItemPayload = {
  data: {
    orderItemName: string;
    order: string;
    variant?: number;
    qty: number;
    unitPrice: number;
    lineTotal: number;
    skuSnapshot: string;
    variantNameSnapshot: string;
    productNameSnapshot: string;
    productSubtitleSnapshot: string;
    categoryNameSnapshot: string;
    imageUrlSnapshot: string;
  };
};

type OrderImprimePayload = {
  data: {
    orderImprimeNumber: string;
    order: string;
    order_item: string | number;
    fileName: string;
    fileId: string;
    quoteId: string;
    printerId: string;
    filamentId: string;
    material: string;
    color: string;
    colorMode: string;
    quality: string;
    scalePercent: number;
    widthCm: number | null;
    heightCm: number | null;
    depthCm: number | null;
    printTimeSeconds: number | null;
    weightGrams: number | null;
    rawPrintCost: number;
    filamentCost: number | null;
    electricityCost: number | null;
    markupMultiplier: number;
    modelPrice: number;
    postProcess: string;
    postProcessLabel: string;
    postProcessPrice: number;
    postProcessReferenceLink: string;
    amsReferenceLink: string;
    total: number;
    fitsPrinter: boolean | null;
    notes: string[];
    status: string;
  };
};

function nowCommerceOrder() {
  return `EDEN-${randomUUID()}`;
}

function getMarkupMultiplier(rawPrintCost: number) {
  if (rawPrintCost <= 3000) {
    return 4;
  }

  return 3;
}

function cmFromMm(value: number | null | undefined) {
  if (!Number.isFinite(value)) {
    return null;
  }

  return Number((Number(value) / 10).toFixed(2));
}

async function getCustomerIdFromJwtCookie(): Promise<number | null> {
  const cookieStore = await cookies();
  const jwt =
    cookieStore.get("eden_jwt")?.value ||
    cookieStore.get("jwt")?.value ||
    cookieStore.get("token")?.value ||
    null;

  if (!jwt) return null;

  const STRAPI_URL = process.env.STRAPI_URL ?? process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:1338";
  const res = await fetch(`${STRAPI_URL}/api/users/me?fields[0]=id`, {
    headers: { Authorization: `Bearer ${jwt}` },
    cache: "no-store",
  });

  if (!res.ok) return null;

  const me = (await res.json()) as { id?: unknown };
  return typeof me.id === "number" ? me.id : null;
}

export async function POST(req: Request) {
  try {
    await guard(req, "create-order", 10);
    const body = await jsonBody<CreateOrderBody>(req);
    if (!body || !Array.isArray(body.items) || body.items.length > 30 || !body.step02 || !body.step03) throw new HttpError(400, "Pedido invalido.");
    body.step02.name = text(body.step02.name, 120);
    body.step02.email = email(body.step02.email);
    body.step02.phoneRest = text(body.step02.phoneRest, 9);
    body.step03.region = text(body.step03.region, 100);
    body.step03.comuna = text(body.step03.comuna, 100);
    body.step03.calle = text(body.step03.calle, 200);
    body.step03.numero = text(body.step03.numero, 30);
    body.step03.depto = text(body.step03.depto ?? "", 50, false);
    body.step03.nota = text(body.step03.nota ?? "", 500, false);


    if (!body?.items?.length) {
      return NextResponse.json(
        { ok: false, error: "Carrito vacío" },
        { status: 400 }
      );
    }

    const commerceOrder = nowCommerceOrder();
    const customerId = await getCustomerIdFromJwtCookie();
    let trustedSubtotal = 0;
    const quantities = new Map<number, number>();
    for (const item of body.items) {
      if (!item || !Number.isInteger(item.qty) || item.qty < 1 || item.qty > 50) throw new HttpError(400, "Cantidad invalida.");
      const displayedPrice = item.unitPrice;
      if (item.printQuote) {
        const incoming = item.printQuote;
        const signed = verifyReceipt("quote", incoming.quoteToken || "");
        if (!customerId || signed.customerId !== customerId || signed.fileId !== incoming.fileId || signed.fitsPrinter !== true) throw new HttpError(403, "Cotizacion invalida. Vuelve a cotizar.");
        const base = Number(signed.basePrice);
        if (!Number.isSafeInteger(base) || base <= 0) throw new HttpError(400, "Cotizacion invalida.");
        const prices = {none: 0, basic: 5000, advanced: 15000};
        if (!Object.prototype.hasOwnProperty.call(prices, incoming.postProcess)) throw new HttpError(400, "Postprocesado invalido.");
        const postProcessPrice = prices[incoming.postProcess];
        const modelPrice = base * (base <= 3000 ? 4 : 3);
        const safeLink = (value: string | null) => {
          if (!value) return null;
          const url = new URL(text(value, 1000));
          if (!["https:", "http:"].includes(url.protocol)) throw new HttpError(400, "Enlace invalido.");
          return url.toString();
        };
        item.printQuote = {
          ...incoming, ...signed,
          fileName: text(signed.fileName, 200), basePrice: base,
          modelPrice, postProcessPrice, totalPrice: modelPrice + postProcessPrice,
          postProcess: incoming.postProcess, postProcessLabel: {none:"Sin post procesado",basic:"Basico",advanced:"Avanzado"}[incoming.postProcess],
          selectedColor: text(incoming.selectedColor, 40),
          quality: "standard", qualityLabel: "Calidad estandar",
          referenceLink: safeLink(incoming.referenceLink),
          postProcessReferenceLink: safeLink(incoming.postProcessReferenceLink),
          scalePercent: 100,
        } as PrintQuoteSnapshot;
        item.unitPrice = modelPrice + postProcessPrice;
        item.variantId = -1; item.variantName = "Imprime";
        item.productName = "Impresion personalizada"; item.productSubtitle = ""; item.categoryName = ""; item.imageUrl = "/cotiza/miniatura.png"; item.sku = null;
      } else {
        if (!Number.isSafeInteger(item.variantId) || item.variantId <= 0) throw new HttpError(400, "Variante invalida.");
        const quantity = (quantities.get(item.variantId) || 0) + item.qty;
        quantities.set(item.variantId, quantity);
        const params = new URLSearchParams({
          "filters[id][$eq]": String(item.variantId), status: "published",
          "fields[0]": "price", "fields[1]": "active", "fields[2]": "stock",
          "fields[3]": "sku", "fields[4]": "variantName",
          "populate[product][fields][0]": "productName",
          "populate[product][fields][1]": "productName2",
          "populate[product][populate][category][fields][0]": "categoryName",
          "populate[product][populate][sub_category][fields][0]": "categoryName",
          "populate[promotions]": "*",
          "populate[product][populate][promotions]": "*",
        });
        const result = await strapiAdminFetch<{data:Array<{id:number;price:number;active:boolean;stock:number|null;sku:string;variantName:string;promotions?: Parameters<typeof promotionalPrice>[1];product?:{productName:string;productName2?:string|null;promotions?: Parameters<typeof promotionalPrice>[2];category?:{categoryName?:string|null}|null;sub_category?:{categoryName?:string|null}|null}|null} >}>(`/api/variants?${params}`);
        const variant = result.data?.[0];
        if (!variant || !variant.active || !Number.isFinite(Number(variant.price)) || Number(variant.price) <= 0 || (variant.stock !== null && Number(variant.stock) < quantity)) throw new HttpError(409, "Producto no disponible.");
        item.unitPrice = promotionalPrice(Number(variant.price), variant.promotions, variant.product?.promotions);
        item.variantName = variant.variantName; item.productName = variant.product?.productName || variant.variantName;
        item.productSubtitle = variant.product?.productName2 ?? ""; item.categoryName = variant.product?.sub_category?.categoryName ?? variant.product?.category?.categoryName ?? "";
        item.sku = variant.sku; item.imageUrl = "";
      }
      if (!Number.isSafeInteger(displayedPrice) || displayedPrice !== item.unitPrice) throw new HttpError(409, "El precio de un producto cambió. Elimínalo del carrito y agrégalo nuevamente antes de pagar.");
      trustedSubtotal += item.unitPrice * item.qty;
    }
    body.subtotal = trustedSubtotal;
    body.shippingCost = getShippingCost(body.step03.region, body.step03.comuna).cost;
    body.total = body.subtotal + body.shippingCost;
    if (!Number.isSafeInteger(body.total) || body.total <= 0 || body.total > 10000000) throw new HttpError(400, "Total invalido.");


    const phone = `+569${String(body.step02.phoneRest || "")
      .replace(/\D/g, "")
      .slice(0, 8)}`;

    const region = body.step03.region ?? null;
    const comuna = body.step03.comuna ?? null;

    const orderPayload: OrderPayload = {
      data: {
        orderName: `Pedido ${commerceOrder}`,
        orderNumber: commerceOrder,
        commerceOrder,
        statusOrder: "PENDING_PAYMENT",
        subtotal: Math.round(body.subtotal),
        shippingCost: Math.round(body.shippingCost),
        total: Math.round(body.total),
        customerName: body.step02.name?.trim() ?? "",
        customerEmail: body.step02.email,
        phone,
        region,
        comuna,
        calle: body.step03.calle?.trim() ?? "",
        numero: body.step03.numero?.trim() ?? "",
        depto: body.step03.depto?.trim() ?? "",
        nota: body.step03.nota?.trim() ?? "",
        paymentProvider: "FLOW",
      },
    };

    if (customerId) {
      orderPayload.data.customer = customerId;
    }



    const createdOrder = await strapiAdminFetch<
      StrapiSingleResponse<CreatedOrderData>
    >("/api/orders", {
      method: "POST",
      body: JSON.stringify(orderPayload),
    });



    const orderId = createdOrder?.data?.id;
    const orderDocumentId = createdOrder?.data?.documentId;



    if (!orderId || !orderDocumentId) {
      return NextResponse.json(
        { ok: false, error: "No se pudo crear Order correctamente" },
        { status: 500 }
      );
    }

    const createdItemIds: number[] = [];

    for (let i = 0; i < body.items.length; i++) {
      const it = body.items[i];

      const qty = Math.max(1, Number(it.qty || 1));
      const unitPrice = Math.round(Number(it.unitPrice || 0));
      const lineTotal = Math.round(unitPrice * qty);

      const variantName = (it.variantName ?? "").trim();
      const variantId = Number(it.variantId);

      const itemName = it.printQuote ? variantName : cartProductTitle(it.productName, variantName);
      const friendlyOrderItemName = itemName
        ? `${itemName} x${qty}`
        : `Item ${commerceOrder}-${i + 1} x${qty}`;

      const itemPayload: OrderItemPayload = {
        data: {
          orderItemName: friendlyOrderItemName,
          order: orderDocumentId,
          qty,
          unitPrice,
          lineTotal,
          skuSnapshot: it.sku ?? "",
          variantNameSnapshot: variantName,
          productNameSnapshot: it.productName ?? "",
          productSubtitleSnapshot: it.productSubtitle ?? "",
          categoryNameSnapshot: it.categoryName ?? "",
          imageUrlSnapshot: it.imageUrl ?? "",
        },
      };

      if (Number.isFinite(variantId) && variantId > 0) {
        itemPayload.data.variant = variantId;
      }



      const createdItem = await strapiAdminFetch<
        StrapiSingleResponse<CreatedOrderItemData>
      >("/api/order-items", {
        method: "POST",
        body: JSON.stringify(itemPayload),
      });



      const createdItemId = createdItem?.data?.id;

      if (!createdItemId) {
        throw new Error(`No se pudo crear OrderItem en índice ${i}`);
      }

      createdItemIds.push(createdItemId);

      if (it.printQuote) {
        const printQuote = it.printQuote;
        const orderItemRelation = createdItem?.data?.documentId ?? createdItemId;
        const rawPrintCost = Math.round(Number(printQuote.basePrice || 0));
        const modelPrice = Math.round(Number(printQuote.modelPrice || 0));
        const total = Math.round(Number(printQuote.totalPrice || unitPrice));
        const markupMultiplier = getMarkupMultiplier(rawPrintCost);

        const orderImprimePayload: OrderImprimePayload = {
          data: {
            orderImprimeNumber: `${commerceOrder}-IMP-${i + 1}`,
            order: orderDocumentId,
            order_item: orderItemRelation,
            fileName: printQuote.fileName,
            fileId: printQuote.fileId,
            quoteId: printQuote.quoteId ?? "",
            printerId: printQuote.printerId ?? "",
            filamentId: printQuote.filamentId ?? "",
            material: printQuote.materialLabel,
            color: printQuote.selectedColor,
            colorMode: printQuote.colorMode,
            quality: printQuote.quality,
            scalePercent: printQuote.scalePercent,
            widthCm: cmFromMm(printQuote.dimensions?.x),
            heightCm: cmFromMm(printQuote.dimensions?.y),
            depthCm: cmFromMm(printQuote.dimensions?.z),
            printTimeSeconds: printQuote.printTimeSeconds,
            weightGrams: printQuote.estimatedWeightGrams,
            rawPrintCost,
            filamentCost: printQuote.filamentCost,
            electricityCost: printQuote.electricityCost,
            markupMultiplier,
            modelPrice,
            postProcess: printQuote.postProcess,
            postProcessLabel: printQuote.postProcessLabel,
            postProcessPrice: printQuote.postProcessPrice,
            postProcessReferenceLink:
              printQuote.postProcessReferenceLink ?? "",
            amsReferenceLink: printQuote.referenceLink ?? "",
            total,
            fitsPrinter: printQuote.fitsPrinter,
            notes: printQuote.notes,
            status: "quoted",
          },
        };



        const createdOrderImprime = await strapiAdminFetch<
          StrapiSingleResponse<CreatedOrderImprimeData>
        >("/api/order-imprimes", {
          method: "POST",
          body: JSON.stringify(orderImprimePayload),
        });



        if (!createdOrderImprime?.data?.id) {
          throw new Error(`No se pudo crear OrderImprime en indice ${i}`);
        }
      }
    }




    (await cookies()).set("eden_checkout", signReceipt("checkout", {documentId:orderDocumentId,commerceOrder,email:body.step02.email}), {httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:86400});
    return NextResponse.json(
      {
        ok: true,
        orderId,
        orderDocumentId,
        commerceOrder,
        createdItemIds,
      },
      { status: 200 }
    );
  } catch(error) { return failure(error); }
}
