import { useEffect, useState } from "react";
import type { ProductType } from "@/types/product";

export function useGetFeaturedProducts() {
    const url = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/products?filters[isFeatured][$eq]=true&populate[0]=images&populate[1]=promotions&populate[2]=category&populate[3]=sub_category`;
    const [result, setResult] = useState<ProductType[] | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        (async () => {
            try {
                const res = await fetch(url)
                const json = await res.json()
                setResult(json.data)
                setLoading(false)
            } catch (error: unknown) {
                setError(error instanceof Error ? error.message : "Error")
                setLoading(false)
            }
        })()
    }, [url])
    return { result, loading, error }
}

