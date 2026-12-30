// lib/shipping.ts
export type ShippingQuote = {
  cost: number; // CLP
  label: string; // texto para UI
};

const normalize = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

// Incluye los nombres completos del selector y las variantes abreviadas.
const EXTREME_REGIONS = new Set([
  "Arica y Parinacota",
  "Tarapacá",
  "Antofagasta",
  "Aysén",
  "Aisén",
  "Región Aisén del Gral. Carlos Ibáñez del Campo",
  "Magallanes",
  "Región de Magallanes y de la Antártica Chilena",
].map(normalize));

const isRM = (region: string) => {
  const r = normalize(region);
  return r.includes("metropolitana") || r === "rm";
};

export function getShippingCost(
  region: string | null,
  _comuna?: string | null
): ShippingQuote {
  void _comuna;
  if (!region) return { cost: 0, label: "—" };

  if (isRM(region)) return { cost: 3600, label: "RM (tarifa fija)" };

  const regionNorm = normalize(region);

  if (EXTREME_REGIONS.has(regionNorm)) return { cost: 8990, label: "Zona extrema" };
  return { cost: 4990, label: "Región (tarifa estándar)" };
}
