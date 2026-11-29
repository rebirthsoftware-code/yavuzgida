"use client";

import Link from "next/link";
import { useSiteConfig } from "@/components/config/ConfigProvider";
import { Truck, Boxes, BadgePercent, Building2, Store, Coffee } from "lucide-react";
import type { TileIcon, TileStyle } from "@/lib/content";

const ICONS: Record<TileIcon, typeof Truck> = { truck: Truck, percent: BadgePercent, boxes: Boxes, building: Building2, store: Store, coffee: Coffee };
/** Kutu zemini + metin rengi (tümü aynı palette: fildişi, altın, espresso, koyu yeşil) */
export const TILE_STYLES: Record<TileStyle, string> = {
  green: "banner-d text-white",
  orange: "banner-b text-coal-950",
  blue: "banner-a text-white",
  white: "bg-white border border-ink-200 text-ink-900",
  coal: "bg-coal-900 text-white",
};
const TILE_ICON: Record<TileStyle, string> = {
  green: "bg-white/10 text-gold-300",
  orange: "bg-coal-950/10 text-coal-950",
  blue: "bg-white/10 text-gold-300",
  white: "bg-brand-50 text-brand-700 ring-1 ring-brand-200",
  coal: "bg-gold-500/15 text-gold-400",
};

export function CampaignTiles() {
  const tiles = useSiteConfig().tiles;
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((t) => {
        const I = ICONS[t.icon] ?? Truck;
        return (
          <Link key={t.id} href={t.href || "/"} className={`flex items-center gap-3 rounded-xl p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-hover ${TILE_STYLES[t.style] ?? TILE_STYLES.white}`}>
            <span className={`grid size-11 shrink-0 place-items-center rounded-full ${TILE_ICON[t.style] ?? TILE_ICON.white}`}>
              <I className="size-5" />
            </span>
            <span>
              <span className="block text-sm font-bold leading-tight">{t.title}</span>
              <span className="mt-0.5 block text-xs opacity-75">{t.text}</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
