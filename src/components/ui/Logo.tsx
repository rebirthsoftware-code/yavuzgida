import Link from "next/link";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Bağlantısız logo görseli (yönetim paneli vb.) */
export function LogoImage({ className = "h-12 w-auto" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${base}/brand/logo-sm.png`} alt="Yavuz Gıda" width={560} height={418} className={className} />;
}

/**
 * Marka logosu. `tone="light"`: açık zemin (başlık) için koyu altın sürüm (bkz. scripts/logo-light.mjs);
 * `tone="dark"`: koyu zemin (altbilgi) için özgün parlak sürüm.
 */
export function Logo({ className = "", size = "md", tone = "light" }: { className?: string; size?: "sm" | "md" | "lg"; tone?: "light" | "dark" }) {
  const h = size === "lg" ? "h-24" : size === "sm" ? "h-12" : "h-[3.75rem]";
  return (
    <Link href="/" aria-label="Yavuz Gıda ana sayfa" className={`block shrink-0 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${base}/brand/${tone === "dark" ? "logo-sm" : "logo-light"}.png`} alt="Yavuz Gıda" width={560} height={418} className={`${h} w-auto`} />
    </Link>
  );
}
