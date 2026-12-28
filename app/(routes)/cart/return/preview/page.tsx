import { notFound } from "next/navigation";
import PaymentReceipt from "../payment-receipt";

export default function ReceiptPreview() {
  if (process.env.NODE_ENV !== "development") notFound();

  return <PaymentReceipt preview={{
    order: "EDEN-123456",
    date: "2026-12-20T15:00:00Z",
    address: "Calle de ejemplo 123, Santiago",
    paymentProvider: "Flow",
    subtotal: 25000,
    shipping: 3990,
    total: 28990,
    items: [
      { name: "Soporte de libros", subtitle: "Negro", quantity: 1, total: 15000 },
      { name: "Figura decorativa", subtitle: "Blanco", quantity: 1, total: 10000 },
    ],
  }} />;
}
