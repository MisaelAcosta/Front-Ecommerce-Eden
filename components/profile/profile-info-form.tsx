"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft } from "lucide-react";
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
const fieldClass = "h-12 w-full rounded-[5px] border border-transparent bg-[#f4f4f4] px-4 text-base text-black outline-none placeholder:text-[#818181] focus:border-black disabled:opacity-70";
const labelClass = "mb-1 block text-sm text-[#555]";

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
        <button type="button" onClick={onBack} aria-label="Volver al perfil" className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f2f2f2]"><ArrowLeft size={20} /></button>
        <h2 className="text-xl font-medium">Datos de envío</h2>
        {initialProfile?.calle && <button type="button" onClick={() => { if (editing) setForm(saved); setEditing(!editing); setError(""); setMessage(""); }} className="ml-auto min-h-11 text-sm underline underline-offset-4">{editing ? "Cancelar" : "Editar"}</button>}
      </header>
      <form onSubmit={submit} className="flex-1 space-y-5 overflow-y-auto px-5 py-6 sm:px-8">
        <p className="text-sm text-[#666]">Estos datos te ayudarán a completar tus próximos pedidos.</p>
        <fieldset disabled={!editing || saving} className="space-y-4 disabled:opacity-75">
          <div><label className={labelClass} htmlFor="profile-name">Nombre y apellido</label><input id="profile-name" className={fieldClass} autoComplete="name" value={form.nombre ?? ""} onChange={(e) => update("nombre", e.target.value)} /></div>
          <div><label className={labelClass} htmlFor="profile-rut">RUT</label><input id="profile-rut" className={fieldClass} placeholder="12345678-9" value={form.rut ?? ""} onChange={(e) => update("rut", e.target.value)} /></div>
          <div><label className={labelClass} htmlFor="profile-phone">Teléfono</label><input id="profile-phone" className={fieldClass} type="tel" autoComplete="tel" placeholder="+56912345678" value={form.telefono ?? ""} onChange={(e) => update("telefono", e.target.value)} /></div>
          <div><span className={labelClass}>Región</span><RegionCombobox className={fieldClass} value={form.region} onChange={(region) => setForm((current) => ({ ...current, region, comuna: null }))} /></div>
          <div><span className={labelClass}>Comuna</span><CommuneCombobox className={fieldClass} region={form.region} value={form.comuna} onChange={(comuna) => update("comuna", comuna)} /></div>
          <div><label className={labelClass} htmlFor="profile-street">Calle</label><input id="profile-street" className={fieldClass} autoComplete="address-line1" value={form.calle ?? ""} onChange={(e) => update("calle", e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={labelClass} htmlFor="profile-number">Número</label><input id="profile-number" className={fieldClass} value={form.numero ?? ""} onChange={(e) => update("numero", e.target.value)} /></div>
            <div><label className={labelClass} htmlFor="profile-apartment">Depto. (opcional)</label><input id="profile-apartment" className={fieldClass} autoComplete="address-line2" value={form.depto ?? ""} onChange={(e) => update("depto", e.target.value)} /></div>
          </div>
          <div><label className={labelClass} htmlFor="profile-note">Referencia (opcional)</label><textarea id="profile-note" className={`${fieldClass} min-h-24 py-3`} value={form.nota ?? ""} onChange={(e) => update("nota", e.target.value)} /></div>
        </fieldset>
        {message && <p role="status" className="text-sm text-green-700">{message}</p>}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {editing && <button type="submit" disabled={saving} className="min-h-12 w-full rounded-[5px] bg-black px-4 text-base font-medium text-white hover:bg-black/85 disabled:opacity-50">{saving ? "Guardando..." : "Guardar"}</button>}
      </form>
    </div>
  );
}
