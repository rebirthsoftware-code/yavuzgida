import { HeroSlider } from "@/components/home/HeroSlider";
import { CategoryCircles } from "@/components/home/CategoryCircles";
import { FlashDeals } from "@/components/home/FlashDeals";
import { CampaignTiles } from "@/components/home/CampaignTiles";
import { BestSellerTabs } from "@/components/home/BestSellerTabs";
import { PopularCategories } from "@/components/home/PopularCategories";
import { BrandStrip } from "@/components/home/BrandStrip";
import { ProductRail } from "@/components/product/ProductRail";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BlendPromo } from "@/components/home/BlendPromo";
import { References } from "@/components/home/References";
import { bestSellers, newArrivals, discounted, categoryCounts, getBrands, getCategories } from "@/lib/catalog";
import { toIndex } from "@/lib/index-of";
import { getSiteConfig } from "@/lib/site-config";
import { t } from "@/lib/content";

export default async function HomePage() {
  const [counts, best, brands, deals, fresh, categories, config] = await Promise.all([categoryCounts(), bestSellers(60), getBrands(), discounted(12), newArrivals(12), getCategories(), getSiteConfig()]);
  const tx = (k: string) => t(config, k);
  const groups = [
    { key: "all", label: "Tümü", items: best.slice(0, 12).map(toIndex) },
    ...categories.slice(0, 7).map((c) => ({ key: c.slug, label: c.name, items: best.filter((p) => p.category === c.slug).slice(0, 12).map(toIndex) })).filter((g) => g.items.length >= 4),
  ];

  // "Yeni gelenler" yalnızca öne çıkanlardan farklı ürünler içeriyorsa gösterilir (aynı liste iki kez görünmesin)
  const featured = new Set(best.slice(0, 12).map((p) => p.slug));
  const showFresh = fresh.some((p) => !featured.has(p.slug));

  return (
    <div className="mx-auto max-w-[1320px] space-y-12 px-4 pb-12 pt-5">
      <section className="space-y-4">
        <HeroSlider />
        <CampaignTiles />
      </section>

      <section>
        <CategoryCircles categories={categories} />
      </section>

      <FlashDeals items={deals.map(toIndex)} title={tx("home.flash.title")} sub={tx("home.flash.sub")} />

      <BestSellerTabs groups={groups} title={tx("home.best.title")} sub={tx("home.best.sub")} />

      <section>
        <SectionHeading title={tx("home.popular.title")} href="/urunler" />
        <PopularCategories counts={counts} categories={categories} />
      </section>

      <BlendPromo />

      {showFresh && (
        <section>
          <SectionHeading title={tx("home.new.title")} sub={tx("home.new.sub")} href="/urunler?sirala=yeni" />
          <ProductRail items={fresh.map(toIndex)} />
        </section>
      )}

      <section>
        <SectionHeading title={tx("home.picks.title")} href="/urunler?sirala=populer" />
        <ProductRail items={best.slice(12, 24).map(toIndex)} />
      </section>

      <References />

      <BrandStrip brands={brands} title={tx("home.brands.title")} />
    </div>
  );
}
