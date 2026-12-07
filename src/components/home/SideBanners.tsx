import Link from "next/link";
import { ArrowRight, Building2, MessageCircle } from "lucide-react";

export function SideBanners() {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Link href="/kurumsal" className="group relative flex min-h-[120px] flex-col justify-between overflow-hidden rounded-xl bg-coal-900 p-4 text-white">
        <Building2 className="size-6 text-gold-400" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-400">Kurumsal satış</p>
          <p className="mt-1 text-sm font-bold leading-tight sm:text-base">Kafe, otel ve restoranlara özel fiyat listesi</p>
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-gold-400">
            Teklif alın <ArrowRight className="size-3 transition group-hover:translate-x-0.5" />
          </p>
        </div>
      </Link>
      <Link href="/sss" className="group relative flex min-h-[120px] flex-col justify-between overflow-hidden rounded-xl border border-brand-200 bg-brand-50 p-4 text-ink-900">
        <MessageCircle className="size-6 text-brand-800" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-800">Sipariş</p>
          <p className="mt-1 text-sm font-bold leading-tight sm:text-base">Sepetinizi oluşturun, WhatsApp&apos;tan gönderin</p>
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-800">
            Nasıl sipariş verilir? <ArrowRight className="size-3 transition group-hover:translate-x-0.5" />
          </p>
        </div>
      </Link>
    </div>
  );
}
