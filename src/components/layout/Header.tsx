import Link from "next/link";
import { Phone, MessageCircle, Building2, HelpCircle, Search } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { SearchBox } from "./SearchBox";
import { MiniCart } from "./MiniCart";
import { CategoryBar } from "./CategoryBar";
import { MobileSearchBar } from "./MobileBits";
import { ScrollCompact } from "./ScrollCompact";
import { categoryCounts, discounted } from "@/lib/catalog";
import { ConfigLink } from "@/components/config/ConfigValue";

export async function Header() {
  const [counts, deals] = await Promise.all([categoryCounts(), discounted(1)]);
  return (
    <header className="m-header sticky top-0 z-40 bg-white shadow-[0_6px_18px_-14px_rgb(46_32_12/0.45)]">
      <ScrollCompact />
      {/* Üst bağlantılar */}
      <div aria-hidden className="bg-gold h-[3px]" />
      <div className="hidden border-b border-brand-200/70 bg-brand-50 text-xs text-ink-700 md:block">
        <div className="mx-auto flex h-8 max-w-[1320px] items-center justify-between px-4">
          <nav className="flex items-center gap-5">
            <Link href="/kurumsal" className="flex items-center gap-1.5 hover:text-brand-700">
              <Building2 className="size-3.5" /> Kurumsal Satış
            </Link>
            <ConfigLink kind="whatsapp" className="flex items-center gap-1.5 hover:text-brand-700">
              <MessageCircle className="size-3.5" /> WhatsApp ile Sipariş
            </ConfigLink>
            <Link href="/sss" className="flex items-center gap-1.5 hover:text-brand-700">
              <HelpCircle className="size-3.5" /> Yardım & Destek
            </Link>
          </nav>
          <div className="flex items-center gap-5">
            <ConfigLink kind="announcement" className="hidden font-semibold text-brand-800 hover:underline lg:inline" />
            <span className="flex items-center gap-1.5 font-semibold text-ink-900">
              <Phone className="size-3.5 text-brand-600" /> <ConfigLink kind="tel" />
            </span>
          </div>
        </div>
      </div>

      {/* Ana satır */}
      <div className="m-collapse mx-auto flex h-16 max-w-[1320px] items-center gap-3 px-3 sm:px-4 md:h-[76px] lg:gap-10">
        <div className="md:hidden">
          <Logo size="sm" />
        </div>
        <div className="hidden md:block">
          <Logo />
        </div>
        <SearchBox className="hidden flex-1 md:block lg:max-w-2xl" />
        <div className="ml-auto flex items-center gap-1">
          <ConfigLink kind="whatsapp" className="hidden h-11 items-center gap-2 rounded-lg border border-transparent px-3 text-sm font-semibold text-ink-900 hover:border-ink-200 hover:bg-paper-50 lg:flex">
            <MessageCircle className="size-5 text-[#25d366]" /> WhatsApp
          </ConfigLink>
          <Link href="/kurumsal" className="hidden h-11 items-center gap-2 rounded-lg border border-transparent px-3 text-sm font-semibold text-ink-900 hover:border-ink-200 hover:bg-paper-50 lg:flex">
            <Building2 className="size-5 text-brand-600" /> Kurumsal
          </Link>
          <MiniCart />
        </div>
      </div>

      <div className="m-collapse"><MobileSearchBar /></div>
      <CategoryBar counts={counts} hasDeals={deals.length > 0} />
    </header>
  );
}

export { Search };
