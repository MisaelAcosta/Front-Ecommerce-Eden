"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft } from "lucide-react";
import { FloatingInput } from "@/components/auth/floating-input";
import { writeAccountProfile } from "@/lib/account-profile";
import { CommuneCombobox, RegionCombobox } from "./region-commune-select";
import type { ProfileData } from "./profile-types";

type Props = {
  onBack: () => void;
  userId: number;
  initialProfile?: ProfileData | null;
  onSaved: (profile: ProfileData) => void;
};

const emptyProfile: ProfileData = { nombre: "", rut: "", telefono: "", region: null, comuna: null, calle: "", numero: "", depto: "", nota: "", notifyWhatsapp: false, notifyEmail: true };
const locationClass = "h-14 rounded-[5px] border-transparent bg-[#f4f4f4] px-4 pb-1 pt-5 text-base text-black outline-none focus:border-black data-[state=open]:border-black disabled:opacity-50";

function FloatingLocation({ label, selected, children }: { label: string; selected: boolean; children: React.ReactNode }) {
  return (
    <div className="group relative">
      {children}
      <span aria-hidden="true" className={`pointer-events-none absolute left-4 transition-all motion-reduce:transition-none ${selected ? "top-2 text-xs leading-none text-black/60" : "top-1/2 -translate-y-1/2 text-base text-black/75 group-focus-within:top-2 group-focus-within:translate-y-0 group-focus-within:text-xs group-focus-within:text-black/60"}`}>{label}</span>
    </div>
  );
}

export function ProfileInfoForm({ onBack, userId, initialProfile, onSaved }: Props) {
  const [saved, setSaved] = useState<ProfileData>({ ...emptyProfile, ...initialProfile });
  const [form, setForm] = useState<ProfileData>({ ...emptyProfile, ...initialProfile });
  const [editing, setEditing] = useState(!initialProfile?.calle);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const update = (key: keyof ProfileData, value: string | null) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true); setMessage(""); setError("");
    try {
      const response = await fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ ...form, userId }) });
      if (!response.ok) throw new Error();
      setSaved(form); onSaved(form);
      const [rutBody = "", rutDv = ""] = (form.rut ?? "").split("-");
      const phoneRest = form.telefono?.match(/^\+569(\d{8})$/)?.[1] ?? "";
      writeAccountProfile({
        name: form.nombre?.trim() ?? "", rutBody, rutDv, phoneRest,
        region: form.region ? { value: form.region, label: form.region } : undefined,
        comuna: form.comuna ? { value: form.comuna, label: form.comuna } : undefined,
        calle: form.calle?.trim() ?? "", numero: form.numero?.trim() ?? "", depto: form.depto?.trim() ?? "",
      });
      setMessage("Información guardada correctamente."); setEditing(false);
    } catch { setError("No se pudo guardar la información. Inténtalo de nuevo."); }
    finally { setSaving(false); }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white">
      <header className="flex items-center gap-3 border-b border-black/10 px-5 py-5 pr-16">
        <button type="button" onClick={onBack} aria-label="Volver al perfil" className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-[#f2f2f2]"><ArrowLeft size={20} /></button>
        <h2 className="text-xl font-medium">Datos de envío</h2>
        {initialProfile?.calle && <button type="button" onClick={() => { if (editing) setForm(saved); setEditing(!editing); setError(""); setMessage(""); }} className="ml-auto min-h-11 text-sm underline underline-offset-4">{editing ? "Cancelar" : "Editar"}</button>}
      </header>
      <form onSubmit={submit} className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8">
        <p className="text-sm text-[#666]">Estos datos te ayudarán a completar tus próximos pedidos.</p>
        <fieldset disabled={!editing || saving} className="space-y-4 disabled:opacity-75">
          <FloatingInput id="profile-name" label="Nombre y apellido" autoComplete="name" value={form.nombre ?? ""} onChange={(e) => update("nombre", e.target.value)} />
          <FloatingInput id="profile-phone" label="Teléfono" type="tel" autoComplete="tel" value={form.telefono ?? ""} onChange={(e) => update("telefono", e.target.value)} />
          <FloatingLocation label="Región" selected={!!form.region}>
            <RegionCombobox className={`${locationClass} ${!form.region ? "[&>span]:invisible" : ""}`} value={form.region} onChange={(region) => setForm((current) => ({ ...current, region, comuna: null }))} />
          </FloatingLocation>
          <FloatingLocation label="Comuna" selected={!!form.comuna}>
            <CommuneCombobox className={`${locationClass} ${!form.comuna ? "[&>span]:invisible" : ""}`} region={form.region} value={form.comuna} onChange={(comuna) => update("comuna", comuna)} />
          </FloatingLocation>
          <FloatingInput id="profile-street" label="Calle" autoComplete="address-line1" value={form.calle ?? ""} onChange={(e) => update("calle", e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <FloatingInput id="profile-number" label="Número" value={form.numero ?? ""} onChange={(e) => update("numero", e.target.value)} />
            <FloatingInput id="profile-apartment" label="Depto. (opcional)" autoComplete="address-line2" value={form.depto ?? ""} onChange={(e) => update("depto", e.target.value)} />
          </div>
          <div className="relative">
            <textarea id="profile-note" placeholder=" " className="peer min-h-24 w-full resize-y rounded-[5px] border border-transparent bg-[#f4f4f4] px-4 pb-1 pt-5 text-base text-black outline-none transition-colors focus:border-black motion-reduce:transition-none" value={form.nota ?? ""} onChange={(e) => update("nota", e.target.value)} />
            <label htmlFor="profile-note" className="pointer-events-none absolute left-4 top-2 text-xs leading-none text-black/60 transition-all peer-placeholder-shown:top-5 peer-placeholder-shown:text-base peer-placeholder-shown:text-black/75 peer-focus:top-2 peer-focus:text-xs peer-focus:text-black/60 motion-reduce:transition-none">Referencia (opcional)</label>
          </div>
        </fieldset>
        {message && <p role="status" className="text-sm text-green-700">{message}</p>}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {editing && <button type="submit" disabled={saving} className="min-h-12 w-full rounded-[5px] bg-black px-4 text-base font-medium text-white hover:bg-black/85 disabled:opacity-50">{saving ? "Guardando..." : "Guardar"}</button>}
      </form>
    </div>
  );
}
