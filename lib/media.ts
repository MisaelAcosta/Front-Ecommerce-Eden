// src/lib/media.ts
import type { ImageLoaderProps } from "next/image";

export const toAbsUrl = (url?: string | null) => {
  if (!url) return null;

  if (url.startsWith("http")) {
    return url;
  }

  const base = (process.env.NEXT_PUBLIC_BACKEND_URL || "").replace(/\/+$/, "");
  const path = url.startsWith("/") ? url : `/${url}`;

  return `${base}${path}`;
};

// Only transform ordinary, versioned Cloudinary URLs; signed or other media
// keep their original URL so existing integrations continue to work.
export const canOptimizeCloudinaryImage = (src?: string | null) => {
  if (!src) return false;
  try {
    const url = new URL(src);
    return url.protocol === "https:" &&
      url.hostname === "res.cloudinary.com" &&
      /^\/[^/]+\/image\/upload\/v\d+\//.test(url.pathname);
  } catch {
    return false;
  }
};

export const cloudinaryImageLoader = ({ src, width, quality }: ImageLoaderProps) => {
  if (!canOptimizeCloudinaryImage(src)) return src;
  const qualitySetting = quality ? `q_${quality}` : "q_auto";
  return src.replace("/image/upload/", `/image/upload/f_auto,${qualitySetting},c_limit,w_${width}/`);
};
