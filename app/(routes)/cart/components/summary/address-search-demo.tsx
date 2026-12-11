"use client";

import { useEffect, useId, useRef, useState } from "react";
import locations from "@/regiones y comunas/comunas-regiones.json";

type Suggestion = { placePrediction?: { placeId?: string; text?: { text?: string } } };
type AddressComponent = { longText?: string; shortText?: string; types?: string[] };
type LocationData = { regiones: { region: string; comunas: string[] }[] };
type AddressResult = { calle?: string; numero?: string; region?: string; comuna?: string };

const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export function AddressSearchDemo({ onSelect, onEdit }: { onSelect: (address: AddressResult) => void; onEdit: () => void }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [selected, setSelected] = useState(false);
  const [loading, setLoading] = useState(false);
  const token = useRef<string | null>(null);
  const sequence = useRef(0);

  useEffect(() => {
    const search = query.trim();
    if (selected || search.length < 4) return;
    const controller = new AbortController();
    const requestId = ++sequence.current;
    const timer = window.setTimeout(async () => {
      token.current ??= crypto.randomUUID();
      try {
        const response = await fetch("/api/places/demo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "suggest", input: search, sessionToken: token.current }),
          signal: controller.signal,
        });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (requestId !== sequence.current) return;
        const results = (data.suggestions ?? []).filter((item: Suggestion) => item.placePrediction?.placeId && item.placePrediction?.text?.text);
        setSuggestions(results);
        setLoading(false);
        setMessage(results.length ? "" : "Sin resultados. Puedes completar la dirección manualmente.");
        setActive(-1);
      } catch {
        if (!controller.signal.aborted) {
          setSuggestions([]);
          setLoading(false);
          setMessage("No fue posible buscar. Puedes completar la dirección manualmente.");
          setOpen(false);
        }
      }
    }, 400);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [query, selected]);

  const choose = async (suggestion: Suggestion) => {
    const placeId = suggestion.placePrediction?.placeId;
    if (!placeId || !token.current) return;
    const sessionToken = token.current;
    token.current = null;
    const requestId = ++sequence.current;
    setOpen(false);
    setSelected(true);
    setQuery(suggestion.placePrediction?.text?.text ?? "");
    setMessage("Consultando dirección...");
    try {
      const response = await fetch("/api/places/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "details", placeId, sessionToken }),
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (requestId !== sequence.current) return;
      const components: AddressComponent[] = data.addressComponents ?? [];
      const find = (type: string) => components.find((component) => component.types?.includes(type))?.longText ?? "";
      const communeName = find("administrative_area_level_3") || find("locality");
      const normalizeRegion = (value: string) => normalize(value).replace(/^region (metropolitana de|de los|de las|del|de la|de) /, "");
      const all = (locations as LocationData).regiones;
      const communeMatch = all.flatMap((region) => region.comunas.map((comuna) => ({ region: region.region, comuna }))).find((entry) => normalize(entry.comuna) === normalize(communeName));
      const regionName = find("administrative_area_level_1");
      const regionMatch = all.find((entry) => normalizeRegion(entry.region) === normalizeRegion(regionName));
      const calle = find("route");
      const numero = find("street_number");
      onSelect({ calle: calle || undefined, numero: numero || undefined, region: communeMatch?.region ?? regionMatch?.region, comuna: communeMatch?.comuna });
      setMessage(calle && numero && communeMatch ? "Dirección completada. Revisa los datos antes de pagar." : "Revisa y completa los datos que falten antes de pagar.");
    } catch {
      if (requestId === sequence.current) setMessage("No fue posible completar la dirección. Puedes ingresarla manualmente.");
    }
  };

  return (
    <div className="relative">
      <label htmlFor={id} className="mb-1 block text-sm text-black/75">Buscar dirección con Google Maps <span className="text-xs">(prueba local)</span></label>
      <input
        id={id}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={`${id}-options`}
        aria-activedescendant={open && active >= 0 ? `${id}-option-${active}` : undefined}
        autoComplete="off"
        value={query}
        onChange={(event) => {
          const value = event.target.value;
          ++sequence.current;
          setQuery(value);
          setSelected(false);
          setSuggestions([]);
          setOpen(value.trim().length > 0);
          setLoading(value.trim().length >= 4);
          setMessage("");
          setActive(-1);
          onEdit();
        }}
        onFocus={() => { if (query.trim() && !selected) setOpen(true); }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && suggestions.length) { event.preventDefault(); setOpen(true); setActive((current) => Math.min(current + 1, suggestions.length - 1)); }
          if (event.key === "ArrowUp" && suggestions.length) { event.preventDefault(); setActive((current) => Math.max(current - 1, 0)); }
          if (event.key === "Enter" && open && active >= 0) { event.preventDefault(); void choose(suggestions[active]); }
          if (event.key === "Escape") setOpen(false);
        }}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        className="h-14 w-full rounded-[5px] border border-black/20 bg-[#f4f4f4] px-4 text-base text-black outline-none focus:border-black"
        placeholder="Ej. Providencia 1234"
      />
      {open && (
        <div className="absolute inset-x-0 top-full z-30 mt-1 rounded-[5px] border border-black/15 bg-white shadow-lg">
          {query.trim().length < 4 && <p role="status" className="px-4 py-4 text-sm text-black/65">Escribe al menos 4 caracteres para buscar tu dirección.</p>}
          {query.trim().length >= 4 && loading && (
            <div role="status" className="flex items-center gap-3 px-4 py-4 text-sm text-black/65">
              <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-black/20 border-t-black motion-reduce:animate-none" />
              Buscando direcciones...
            </div>
          )}
          {!loading && message && <p role="status" className="px-4 py-4 text-sm text-black/65">{message}</p>}
          <ul id={`${id}-options`} role="listbox">
            {suggestions.map((suggestion, index) => (
              <li key={suggestion.placePrediction?.placeId} id={`${id}-option-${index}`} role="option" aria-selected={active === index}>
                <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => void choose(suggestion)} className={`min-h-11 w-full px-4 py-3 text-left text-sm hover:bg-black/5 ${active === index ? "bg-black/5" : ""}`}>
                  {suggestion.placePrediction?.text?.text}
                </button>
              </li>
            ))}
          </ul>
          <p translate="no" className="px-4 pb-2 text-right text-xs font-normal tracking-normal text-[#5e5e5e]">Google Maps</p>
        </div>
      )}
      {!open && message && <p role="status" className="mt-2 text-sm text-black/65">{message}</p>}
    </div>
  );
}
