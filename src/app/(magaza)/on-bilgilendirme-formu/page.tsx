import type { Metadata } from "next";
import { PageShell } from "@/components/ui/PageShell";
import { LegalText } from "@/components/ui/LegalText";
import { legalTitles, fillLegal } from "@/lib/content";
import { getSiteConfig } from "@/lib/site-config";

export const metadata: Metadata = { title: legalTitles.onbilgi };

export default async function Page() {
  const config = await getSiteConfig();
  return (
    <PageShell title={legalTitles.onbilgi} crumb={legalTitles.onbilgi} narrow>
      <LegalText text={fillLegal(config.legal.texts.onbilgi, config)} />
    </PageShell>
  );
}
