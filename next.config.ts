import type { NextConfig } from "next";

/**
 * İki yayın hedefi:
 * - Vercel (varsayılan): sunucu özellikleriyle tam Next.js.
 * - GitHub Pages (GITHUB_PAGES=1): statik dışa aktarım, /yavuzgida alt yolu altında.
 */
const pages = process.env.GITHUB_PAGES === "1";
const basePath = pages ? "/yavuzgida" : "";

/**
 * Güvenlik başlıkları (yalnızca sunucu hedefinde; statik dışa aktarımda başlık tanımlanamaz).
 * İçerik güvenlik politikası: betikler yalnızca kendi alan adımızdan ve PayTR'den, çerçeve yalnızca PayTR'den;
 * site başka sitelerin içine gömülemez (clickjacking). Next.js'in satır içi başlatma betikleri için 'unsafe-inline' gerekir.
 */
const dev = process.env.NODE_ENV !== "production";
// İletişim / teklif formları harici bir uca gönderiliyorsa (NEXT_PUBLIC_FORM_ENDPOINT) o adres de izinlidir
// Görsel sunucusu http ise (yerel test) izin listesine eklenir; canlıda jsDelivr (https) zaten kapsanır
const imageOrigin = (() => {
  try {
    const u = new URL(process.env.NEXT_PUBLIC_IMAGE_BASE ?? "");
    return u.protocol === "http:" ? ` ${u.origin}` : "";
  } catch {
    return "";
  }
})();
const formOrigin = (() => {
  try {
    return process.env.NEXT_PUBLIC_FORM_ENDPOINT ? ` ${new URL(process.env.NEXT_PUBLIC_FORM_ENDPOINT).origin}` : "";
  } catch {
    return "";
  }
})();
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https:${imageOrigin}`,
  "font-src 'self' data:",
  `connect-src 'self' https://cdn.jsdelivr.net https://api.web3forms.com https://formspree.io${formOrigin}${dev ? " ws: http://localhost:*" : ""}`,
  "frame-src 'self' blob:",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  ...(dev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];
const noIndex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

const nextConfig: NextConfig = {
  // Statik dışa aktarımda Cache Components kapalı (yalnızca sunucu hedefinde gerekli)
  cacheComponents: !pages,
  partialPrefetching: !pages,
  poweredByHeader: false,
  ...(pages ? { output: "export", basePath, trailingSlash: true } : {}),
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: {
    // Görseller GitHub + jsDelivr'den olduğu gibi çekilir; Vercel görsel optimizasyonu (ve vekil ucu) kullanılmaz
    unoptimized: true,
    remotePatterns: [{ protocol: "https", hostname: "cdn.jsdelivr.net" }],
  },
  ...(pages
    ? {}
    : {
        async headers() {
          return [
            { source: "/:path*", headers: securityHeaders },
            // Yönetim, müşteri paneli ve API arama motorlarında görünmez
            { source: "/yonetim/:path*", headers: noIndex },
            { source: "/panel/:path*", headers: noIndex },
            { source: "/api/:path*", headers: noIndex },
          ];
        },
        // Online ödeme ve kargo kaldırıldı: eski adresler ilgili sayfaya yönlenir (arama motoru ve eski bağlantılar için)
        async redirects() {
          return [
            { source: "/odeme/:path*", destination: "/sepet", permanent: true },
            { source: "/odeme", destination: "/sepet", permanent: true },
            { source: "/siparis-alindi", destination: "/sepet", permanent: true },
            { source: "/siparis-takip", destination: "/iletisim", permanent: true },
            { source: "/teslimat-ve-kargo", destination: "/sss", permanent: true },
            { source: "/mesafeli-satis-sozlesmesi", destination: "/iptal-ve-iade", permanent: true },
            { source: "/on-bilgilendirme-formu", destination: "/iptal-ve-iade", permanent: true },
          ];
        },
      }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
