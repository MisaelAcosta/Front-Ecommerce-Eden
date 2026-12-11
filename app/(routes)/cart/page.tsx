"use client";

import { useCart } from "@/hooks/use-cart";
import CartItem from "./components/cart-item";
import Summary from "./components/summary";
import SmoothScroll from "@/components/animation_page/smooth-scroll";

export default function Page() {
  const { items } = useCart();

  return (
    <SmoothScroll>
      <div className="mx-auto max-w-[1500px] px-4 pb-20 pt-28 tracking-[-0.07em] sm:px-6 lg:px-8 lg:pt-36">
      {/* CONTENIDO: productos a la izquierda y pasos de pago fijos a la derecha en escritorio. */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(380px,480px)] lg:items-start lg:gap-16">
        <section>
          <header className="mb-10 pb-2 sm:mb-12">
            <h1 className="text-4xl font-bold leading-none text-black sm:text-5xl lg:text-[64px]">
              Carrito
            </h1>
          </header>
          <div className="mb-2 flex items-center justify-between border-b border-black/15 pb-3">
            <h2 className="text-lg font-medium text-black">
              Tu pedido
            </h2>
            
          </div>

          {items.length === 0 ? (
            <div className="border border-black/15 bg-[#f4f4f4] p-6">
              <p
                className="text-sm text-black/55"
              >
                No hay productos en el carrito.
              </p>
            </div>
          ) : (
            <ul className="divide-y">
              {items.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </ul>
          )}
        </section>

        {/* RESUMEN: se mantiene accesible mientras se revisan los productos. */}
        <aside className="lg:sticky lg:top-24">
          <Summary />
        </aside>
      </div>
      </div>
    </SmoothScroll>
  );
}



