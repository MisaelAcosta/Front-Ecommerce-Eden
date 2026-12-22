"use client";

import { useEffect, useMemo, useState, type ComponentProps, type FormEvent } from "react";
import { UserRound } from "lucide-react";
import Image from "next/image";
import { useCart } from "@/hooks/use-cart";
import { useCartWizard } from "@/hooks/use-cart-wizard";
import { getShippingCost } from "@/lib/shipping";
import { formatPrice } from "@/lib/formatPrice";
import { RegionCombobox, CommuneCombobox } from "@/components/profile/region-commune-select";
import { AddressSearchDemo } from "./address-search-demo";
import { SummarySkeleton } from "../summary-skeleton";

const inputClass = "peer h-14 w-full rounded-[5px] border border-transparent bg-[#f4f4f4] px-4 pb-1 pt-5 text-base text-black outline-none transition-colors focus:border-black motion-reduce:transition-none";
const floatingLabelClass = "pointer-events-none absolute left-4 top-2 text-xs leading-none text-black/60 transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base peer-placeholder-shown:text-black/75 peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-xs peer-focus:text-black/60 motion-reduce:transition-none";

function FloatingInput({ label, id, ...props }: ComponentProps<"input"> & { label: string; id: string }) {
  return (
    <div className="relative">
      <input {...props} id={id} placeholder=" " className={inputClass} />
      <label htmlFor={id} className={floatingLabelClass}>{label}</label>
    </div>
  );
}

function FloatingLocation({ label, selected, children }: { label: string; selected: boolean; children: React.ReactNode }) {
  return (
    <div className="group relative">
      {children}
      <span aria-hidden="true" className={`pointer-events-none absolute left-4 transition-all motion-reduce:transition-none ${selected ? "top-2 text-xs leading-none text-black/60" : "top-1/2 -translate-y-1/2 text-base text-black/75 group-focus-within:top-2 group-focus-within:translate-y-0 group-focus-within:text-xs group-focus-within:text-black/60"}`}>{label}</span>
    </div>
  );
}

export function CheckoutForm({ onPay, isPaying, error }: {
  onPay: () => void;
  isPaying: boolean;
  error: string | null;
}) {
  const { items } = useCart();
  const { step02, step03, setStep02, setStep03 } = useCartWizard();
  const [accountMessage, setAccountMessage] = useState<string | null>(null);
  const [loadingAccount, setLoadingAccount] = useState(false);
  const [session, setSession] = useState<"loading" | "guest" | "authenticated" | "error">("loading");
  const [manualAddress, setManualAddress] = useState(false);
  const shipping = useMemo(() => getShippingCost(step03.region, step03.comuna), [step03.region, step03.comuna]);
  const subtotal = items.reduce((total, item) => total + item.unitPrice * item.qty, 0);

  useEffect(() => {
    if (step03.shippingCost !== shipping.cost) setStep03({ shippingCost: shipping.cost });
  }, [shipping.cost, step03.shippingCost, setStep03]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/auth/me", { credentials: "include", cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (response.status === 401 || response.status === 403) {
          setSession("guest");
        } else if (!response.ok) {
          setSession("error");
        } else {
          const data = await response.json();
          setSession(data.user ? "authenticated" : "guest");
        }
      })
      .catch(() => { if (!controller.signal.aborted) setSession("error"); });
    return () => controller.abort();
  }, []);

  const loadAccount = async () => {
    setLoadingAccount(true);
    setAccountMessage(null);
    try {
      const session = await fetch("/api/auth/me", { credentials: "include", cache: "no-store" });
      if (!session.ok) {
        setAccountMessage("Inicia sesión para usar los datos de tu cuenta.");
        return;
      }
      const response = await fetch("/api/profile", { credentials: "include", cache: "no-store" });
      if (!response.ok) throw new Error();
      const data = await response.json();
      const profile = data.profile;
      if (!profile && !data.account?.email) {
        setAccountMessage("No encontramos datos guardados en tu cuenta.");
        return;
      }
      const phone = String(profile?.telefono ?? "").match(/^\+569(\d{8})$/)?.[1];
      setStep02({
        name: profile?.nombre ?? step02.name,
        email: data.account?.email ?? step02.email,
        phoneRest: phone ?? step02.phoneRest,
        useAccount: true,
      });
      setStep03({
        region: profile?.region ?? step03.region,
        comuna: profile?.comuna ?? step03.comuna,
        calle: profile?.calle ?? step03.calle,
        numero: profile?.numero ?? step03.numero,
        depto: profile?.depto ?? step03.depto,
        nota: profile?.nota ?? step03.nota,
        useAccount: true,
      });
      setManualAddress(true);
      setAccountMessage("Cargamos los datos disponibles de tu cuenta. Revísalos antes de pagar.");
    } catch {
      setAccountMessage("No pudimos cargar tus datos. Inténtalo nuevamente.");
    } finally {
      setLoadingAccount(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!step03.region || !step03.comuna) return;
    onPay();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-7 tracking-[-0.07em]">
      {session === "loading" && <div role="status" aria-label="Comprobando sesión" className="flex h-14 items-center rounded-[5px] bg-[#ededed] px-4"><SummarySkeleton aria-hidden="true" className="h-4 w-3/5 rounded-[3px] bg-gradient-to-r from-[#bdbdbd] to-[#d3d3d3] motion-reduce:!animate-none" /></div>}
      {session === "authenticated" && <div>
        <button type="button" onClick={loadAccount} disabled={loadingAccount} className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-[5px] bg-[#f4f4f4] px-4 text-left text-sm text-black/70 hover:bg-[#ebebeb] disabled:opacity-50">
          <UserRound size={20} aria-hidden="true" />
          {loadingAccount ? "Cargando datos..." : "Usar datos y dirección de mi cuenta"}
        </button>
        {loadingAccount && <div role="status" aria-label="Cargando datos de la cuenta" className="mt-2 space-y-2"><SummarySkeleton aria-hidden="true" className="h-4 w-3/5 rounded-[3px] bg-gradient-to-r from-[#bdbdbd] to-[#d3d3d3] motion-reduce:!animate-none" /><SummarySkeleton aria-hidden="true" className="h-4 w-2/5 rounded-[3px] bg-gradient-to-r from-[#bdbdbd] to-[#d3d3d3] motion-reduce:!animate-none" /></div>}
        {accountMessage && <p role="status" className="mt-2 text-sm text-black/70">{accountMessage}</p>}
      </div>}

      <fieldset className="space-y-2">
        <legend className="mb-3 text-xl font-semibold">Contacto</legend>
        <FloatingInput label="Nombre y apellido" id="checkout-name" autoComplete="name" required minLength={2} value={step02.name} onChange={(e) => setStep02({ name: e.target.value })} />
        <FloatingInput label="Correo electrónico" id="checkout-email" type="email" autoComplete="email" required value={step02.email} onChange={(e) => setStep02({ email: e.target.value })} />
        <FloatingInput label="Teléfono (+56 9)" id="checkout-phone" inputMode="numeric" autoComplete="tel-national" required pattern="[0-9]{8}" title="Ingresa los 8 dígitos del teléfono" value={step02.phoneRest} onChange={(e) => setStep02({ phoneRest: e.target.value.replace(/\D/g, "").slice(0, 8) })} />
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="mb-3 text-xl font-semibold">Dirección</legend>
        {process.env.NODE_ENV === "development" && (
          <AddressSearchDemo onSelect={({ calle, numero, region, comuna }) => {
            setStep03({
              calle: calle ?? "",
              numero: numero ?? "",
              region: region ?? null,
              comuna: comuna ?? null,
            });
            setManualAddress(!(calle && numero && region && comuna));
          }} onEdit={() => {
            setStep03({ calle: "", numero: "", comuna: null });
          }} />
        )}
        {process.env.NODE_ENV === "development" && !manualAddress && <button type="button" onClick={() => setManualAddress(true)} className="min-h-11 cursor-pointer text-left text-sm text-black/70 underline underline-offset-4">Ingresar dirección manualmente</button>}
        {(process.env.NODE_ENV !== "development" || manualAddress) && <>
        <FloatingLocation label="Región" selected={!!step03.region}><RegionCombobox className={`h-14 rounded-[5px] border-transparent bg-[#f4f4f4] px-4 pb-1 pt-5 text-base text-black outline-none focus:border-black data-[state=open]:border-black ${!step03.region ? "[&>span]:invisible" : ""}`} value={step03.region} onChange={(region) => { setStep03({ region, comuna: null }); setManualAddress(true); }} /></FloatingLocation>
        <FloatingLocation label="Comuna" selected={!!step03.comuna}><CommuneCombobox className={`h-14 rounded-[5px] border-transparent bg-[#f4f4f4] px-4 pb-1 pt-5 text-base text-black outline-none focus:border-black data-[state=open]:border-black disabled:opacity-50 ${!step03.comuna ? "[&>span]:invisible" : ""}`} region={step03.region} value={step03.comuna} onChange={(comuna) => setStep03({ comuna })} /></FloatingLocation>
        <FloatingInput label="Calle" id="checkout-street" autoComplete="address-line1" required minLength={3} value={step03.calle} onChange={(e) => setStep03({ calle: e.target.value })} />
        <FloatingInput label="Número" id="checkout-number" required value={step03.numero} onChange={(e) => setStep03({ numero: e.target.value })} />
        </>}
        <FloatingInput label="Depto. (opcional)" id="checkout-apartment" autoComplete="address-line2" value={step03.depto} onChange={(e) => setStep03({ depto: e.target.value })} />
        <div className="relative">
          <textarea id="checkout-note" placeholder=" " className={`${inputClass} min-h-20 resize-y`} value={step03.nota} onChange={(e) => setStep03({ nota: e.target.value })} />
          <label htmlFor="checkout-note" className={`${floatingLabelClass} peer-placeholder-shown:top-5`}>Referencia (opcional)</label>
        </div>
      </fieldset>

      <section>
        <h2 className="mb-3 text-xl font-medium">Forma de envío</h2>
        <div className="flex items-start gap-3 rounded-[5px] border border-black bg-[#f4f4f4] px-4 py-3">
          <span aria-hidden="true" className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-black">
            <span className="h-2 w-2 rounded-full bg-black" />
          </span>
          <div className="min-w-0">
            <p className="text-base font-medium">Blue Express</p>
            <p className="mt-1 text-sm leading-snug text-black/65">Despachamos tu pedido en 1–3 días hábiles después de tu compra. El tiempo de entrega depende de tu ubicación.</p>
          </div>
        </div>
        {!step03.region && <p className="mt-2 text-sm text-black/65">Selecciona una región para calcular el envío.</p>}
      </section>
      <section>
        <h2 className="mb-3 text-xl font-medium">Método de pago</h2>
        <Image src="/flow_logo.avif" alt="Flow" width={90} height={50} unoptimized className="h-10 w-auto object-contain" />
      </section>
      <div className="space-y-3 border-t border-black/20 pt-4 text-base">
        <div className="flex justify-between text-black/60"><span>Productos</span><span>{formatPrice(subtotal)}</span></div>
        <div className="flex justify-between text-black/60"><span>Envío</span><span>{step03.region ? formatPrice(shipping.cost) : "Por calcular"}</span></div>
        <div className="flex justify-between border-t border-black/20 pt-4 text-xl font-semibold"><span>Total</span><span>{formatPrice(subtotal + shipping.cost)}</span></div>
      </div>
      {(!step03.region || !step03.comuna || !step03.calle || !step03.numero) && <p className="text-sm text-black/65">Selecciona o completa la dirección para continuar.</p>}
      {session === "guest" && (
        <p className="text-sm leading-snug text-[#818181]">Inicia sesión o regístrate para guardar tus direcciones.</p>
      )}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={items.length === 0 || isPaying || !step03.region || !step03.comuna || !step03.calle || !step03.numero} className="min-h-14 w-full cursor-pointer rounded-[10px] bg-black px-4 text-lg font-medium text-white hover:bg-black/85 disabled:cursor-not-allowed disabled:opacity-45">
        {isPaying ? "Redirigiendo a Flow..." : "Pagar"}
      </button>
    </form>
  );
}
