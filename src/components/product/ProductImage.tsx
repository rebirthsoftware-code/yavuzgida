/* eslint-disable @next/next/no-img-element */
import type { PackArt as ArtType } from "@/lib/types";
import { imageUrl, isRepresentativePhoto } from "@/lib/images";
import { PackArt } from "./PackArt";

/**
 * Fotoğraf varsa fotoğraf, yoksa üretilen ambalaj görseli.
 * Fotoğraflar GitHub + CDN'den olduğu gibi çekilir (Vercel görsel optimizasyonu kullanılmaz).
 */
export function ProductImage({ name, brand, art, hue, image, label, className = "", priority }: { name: string; brand: string; art: ArtType; hue: number; image?: string; label?: string; className?: string; sizes?: string; priority?: boolean }) {
  const src = imageUrl(image);
  if (src && isRepresentativePhoto(image))
    return (
      <div className={`absolute inset-0 ${className}`}>
        <img src={src} alt={`${brand} ${name}`} loading={priority ? "eager" : "lazy"} decoding="async" className="h-full w-full object-cover" />
      </div>
    );
  if (src)
    return (
      <div className={`absolute inset-0 ${className}`}>
        <img src={src} alt={`${brand} ${name}`} loading={priority ? "eager" : "lazy"} decoding="async" className="h-full w-full object-contain p-3 mix-blend-multiply" />
      </div>
    );
  return (
    <div className={`absolute inset-0 flex items-center justify-center ${className}`}>
      <PackArt art={art} hue={hue} name={name} brand={brand} label={label} className="h-[88%] w-auto drop-shadow-[0_12px_18px_rgba(14,27,42,0.18)]" />
    </div>
  );
}
