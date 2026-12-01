import type { Metadata } from "next";
import { Percent, Clock, FileText, Headset, Truck, CheckCircle2 } from "lucide-react";
import { PageShell } from "@/components/ui/PageShell";
import { QuoteForm } from "@/components/forms/LeadForms";
import { References } from "@/components/home/References";
import { getSiteConfig } from "@/lib/site-config";
import { t } from "@/lib/content";

export const metadata: Metadata = { title: "Kurumsal & Toptan Satış", description: "Restoran, kafe, otel ve marketler için toptan fiyat listesi, vade ve atanmış satış temsilcisi." };

export default async function Page() {
  const config = await getSiteConfig();
  const tx = (k: string) => t(config, k);
  const icons = [Percent, Clock, FileText, Headset, Truck, CheckCircle2];
  return (
    <PageShell title={tx("corp.title")} crumb="Kurumsal" lead={tx("corp.lead")}>
      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-6">
          <ul className="grid gap-3 sm:grid-cols-2">
            {icons.map((I, i) => ({ icon: I, t: tx(`corp.f${i + 1}.t`), d: tx(`corp.f${i + 1}.d`) })).map(({ icon: I, t, d }) => (
              <li key={t} className="rounded-lg border border-ink-200 bg-white p-5">
                <I className="size-5 text-brand-600" />
                <p className="mt-3 font-semibold">{t}</p>
                <p className="mt-1 text-sm text-ink-500">{d}</p>
              </li>
            ))}
          </ul>
          <div className="rounded-lg bg-coal-900 p-6 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-400">{tx("corp.who.title")}</p>
            <p className="mt-2 text-lg font-semibold">{tx("corp.who.text")}</p>
          </div>
        </div>
        <QuoteForm />
      </div>
      <div className="mt-10">
        <References compact />
      </div>
    </PageShell>
  );
}
