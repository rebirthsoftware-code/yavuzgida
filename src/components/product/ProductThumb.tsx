/* eslint-disable @next/next/no-img-element */
import type { PackArt as ArtType } from "@/lib/types";
import { imageUrl, isRepresentativePhoto } from "@/lib/images";
import { PackArt } from "./PackArt";

/** Küçük ürün görseli (sepet, arama, liste): fotoğraf varsa fotoğraf, yoksa üretilen ambalaj görseli. */
export function ProductThumb({ art, hue, name, brand, image, className = "" }: { art: ArtType; hue: number; name: string; brand: string; image?: string; className?: string }) {
  const src = imageUrl(image);
  if (src && isRepresentativePhoto(image)) return <img src={src} alt="" loading="lazy" decoding="async" className={`${className} aspect-square w-auto rounded object-cover`} />;
  if (src) return <img src={src} alt="" loading="lazy" decoding="async" className={`${className} aspect-square w-auto rounded object-contain mix-blend-multiply`} />;
  return <PackArt art={art} hue={hue} name={name} brand={brand} className={className} />;
}
