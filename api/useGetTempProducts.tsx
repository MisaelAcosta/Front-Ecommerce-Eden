import { useEffect, useState } from "react";
import type { ProductType } from "@/types/product";

export function useGetTempProducts(slug: string) {
  const [result, setResult] = useState<ProductType[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return; // evita llamadas vacías

    (async () => {
      try {
        const url = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/products?filters[temp_category][slug][$eq]=${encodeURIComponent(
          slug
        )}&populate[0]=images&populate[1]=promotions&populate[2]=category&populate[3]=sub_category`;

        const res = await fetch(url);
        const json = await res.json();

        setResult(json.data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Error al obtener productos temporales");
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  return { result, loading, error };
}

