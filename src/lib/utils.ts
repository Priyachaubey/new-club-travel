import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Seeded content stores bare Unsplash photo IDs (e.g. "photo-123...") and builds the URL
 * inline. Real admin uploads (Phase 13, Cloudinary) store full URLs instead. This resolves
 * either form to a displayable image URL so both can coexist in the same GalleryItem table.
 */
export function resolveImageUrl(value: string, unsplashParams = "w=800&q=80") {
  if (value.startsWith("http") || value.startsWith("data:")) return value;
  return `https://images.unsplash.com/${value}?${unsplashParams}`;
}
