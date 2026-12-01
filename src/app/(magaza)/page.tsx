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
import { t, hasMersis } from "@/lib/content";
import { site } from "@/lib/site";
import { jsonLdString } from "@/lib/json-ld";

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

  // Arama motorları için işletme bilgisi (yerel işletme / toptancı)
  const business = {
    "@context": "https://schema.org",
    "@type": "WholesaleStore",
    name: site.name,
    legalName: config.legal.companyName,
    url: site.url,
    logo: `${site.url}/brand/logo-dark.jpg`,
    image: `${site.url}/brand/logo-dark.jpg`,
    description: tx("seo.description"),
    email: config.contact.email,
    ...(/[1-9]/.test(config.contact.phone.replace(/^0500 000 00 00$/, "")) ? { telephone: config.contact.phone } : {}),
    address: { "@type": "PostalAddress", streetAddress: config.contact.address, addressLocality: "Karabük", addressCountry: "TR" },
    areaServed: "TR",
    ...(hasMersis(config.legal.mersis) ? { identifier: config.legal.mersis } : {}),
  };

  return (
    <div className="mx-auto max-w-[1320px] space-y-12 px-4 pb-12 pt-5">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(business) }} />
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
