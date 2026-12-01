import type { Metadata, Viewport } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";
import { PackSprite } from "@/components/product/PackSprite";
import { ConfigProvider } from "@/components/config/ConfigProvider";
import { getSiteConfig } from "@/lib/site-config";
import { t } from "@/lib/content";
import { cardPaymentsAvailable } from "@/server/paytr";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"], display: "swap" });
/** Başlık yazısı (serif): logo ile uyumlu, Türkçe karakter destekli */
const display = Fraunces({ variable: "--font-display-face", subsets: ["latin", "latin-ext"], display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  const tx = (k: string) => t(config, k);
  return {
    metadataBase: new URL(site.url),
    // Her sayfa kendi adresini standart (canonical) adres olarak bildirir
    alternates: { canonical: "./" },
    title: { default: tx("seo.title"), template: `%s | ${site.name}` },
    description: tx("seo.description"),
    // GitHub Pages demosu dizine eklenmez; asıl site alan adındadır
    ...(process.env.GITHUB_PAGES === "1" ? { robots: { index: false, follow: false } } : {}),
    openGraph: { type: "website", locale: site.locale, siteName: site.name, title: `${site.name} — ${tx("site.tagline")}`, description: tx("seo.description"), images: [{ url: "/brand/logo-dark.jpg", width: 1080, height: 807 }] },
  };
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
  // Site yalnızca açık renk tasarlandı: telefonların "karanlık mod"u sayfayı zorla karartmasın (ürün fotoğrafları kararıyordu)
  colorScheme: "only light",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const stored = await getSiteConfig();
  // Kart seçeneği yalnızca sunucuda ödeme altyapısı (PayTR) hazırsa gösterilir
  const config = { ...stored, commerce: { ...stored.commerce, cardPayments: stored.commerce.cardPayments && cardPaymentsAvailable() } };
  return (
    <html lang="tr" className={`${inter.variable} ${display.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <PackSprite />
        <ConfigProvider config={config}>{children}</ConfigProvider>
      </body>
    </html>
  );
}
