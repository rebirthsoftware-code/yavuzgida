/* eslint-disable @next/next/no-img-element */
import type { Category } from "@/lib/types";
import { imageUrl } from "@/lib/images";
import { CategoryIcon } from "./CategoryIcon";

/**
 * Kategori kapak fotoğrafı (GitHub + CDN'den, kırpılarak doldurur). Fotoğraf yoksa kategori renginde simge gösterir.
 * Kapsayıcının boyutunu `className` belirler.
 */
export function CategoryPhoto({ category: c, className = "", imgClassName = "", iconClassName = "size-[38%]", eager }: { category: Pick<Category, "image" | "icon" | "color" | "colorSoft">; className?: string; imgClassName?: string; iconClassName?: string; eager?: boolean }) {
  const src = imageUrl(c.image);
  return (
    <span className={`block overflow-hidden ${className}`} style={{ background: c.colorSoft, color: c.color }}>
      {src ? (
        <img src={src} alt="" loading={eager ? "eager" : "lazy"} decoding="async" className={`h-full w-full object-cover ${imgClassName}`} />
      ) : (
        <span className="grid h-full w-full place-items-center">
          <CategoryIcon name={c.icon} className={iconClassName} strokeWidth={1.8} />
        </span>
      )}
    </span>
  );
}
