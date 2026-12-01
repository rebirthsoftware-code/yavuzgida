"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { splitHighlight, type HeroAccent, type HeroSlideCfg } from "@/lib/content";
import { useSiteConfig } from "@/components/config/ConfigProvider";
import { imageUrl } from "@/lib/images";
import { ChevronLeft, ChevronRight, ArrowRight, Coffee, BadgePercent, CakeSlice, Sparkles, Store, Truck, Clock, Package, FileText, MessageCircle, Leaf, Snowflake } from "lucide-react";

const AUTOPLAY_MS = 7000;

type Slide = {
  key: string;
  img: string;
  alt: string;
  icon: ReactNode;
  tab: string;
  tabSub: string;
  kicker: string;
  title: ReactNode;
  text: string;
  chips: { icon: ReactNode; text: string }[];
  cta: { label: string; href: string };
  alt2?: { label: string; href: string };
  accent: string;
  ctaCls: string;
  pos?: string;
};

/** Vurgu rengi (açık zemin üstünde başlıktaki *vurgulu* bölüm) ve ana düğme */
const ACCENT: Record<HeroAccent, { text: string; cta: string }> = {
  gold: { text: "text-brand-700", cta: "bg-gold text-coal-950 hover:brightness-105" },
  orange: { text: "text-brand-700", cta: "bg-gold text-coal-950 hover:brightness-105" },
  pink: { text: "text-[#a8456a]", cta: "bg-gold text-coal-950 hover:brightness-105" },
  sky: { text: "text-brand-800", cta: "bg-coal-900 text-white hover:bg-coal-800" },
};
const ICONS: Record<string, ReactNode> = {
  kahve: <Coffee className="size-4" />,
  firsat: <BadgePercent className="size-4" />,
  pasta: <CakeSlice className="size-4" />,
  harman: <Sparkles className="size-4" />,
  panel: <Store className="size-4" />,
};
const CHIP_ICONS = [<Coffee key="a" className="size-3.5" />, <Clock key="b" className="size-3.5" />, <BadgePercent key="c" className="size-3.5" />, <Truck key="d" className="size-3.5" />, <Package key="e" className="size-3.5" />, <Snowflake key="f" className="size-3.5" />, <Leaf key="g" className="size-3.5" />, <FileText key="h" className="size-3.5" />, <MessageCircle key="i" className="size-3.5" />];
const POS: Record<string, string> = { kahve: "center 60%", firsat: "center 40%", pasta: "center 45%", harman: "center 50%", panel: "center 55%" };

const chipIcon = (text: string, k: number) => {
  const t = text.toLowerCase();
  if (/kargo|teslim/.test(t)) return <Truck className="size-3.5" />;
  if (/saat|gün|hızlı/.test(t)) return <Clock className="size-3.5" />;
  if (/%|indirim|avantaj|fiyat/.test(t)) return <BadgePercent className="size-3.5" />;
  if (/koli|kg|paket|adet/.test(t)) return <Package className="size-3.5" />;
  if (/soğuk|dondur/.test(t)) return <Snowflake className="size-3.5" />;
  if (/whatsapp|mesaj/.test(t)) return <MessageCircle className="size-3.5" />;
  if (/pdf|fiş|belge/.test(t)) return <FileText className="size-3.5" />;
  if (/katkısız|organik|doğal/.test(t)) return <Leaf className="size-3.5" />;
  if (/kahve|orijin|kavur/.test(t)) return <Coffee className="size-3.5" />;
  return CHIP_ICONS[k % CHIP_ICONS.length];
};

/** Yerleşik slider fotoğrafları depodaki gorseller/hero/ klasöründedir ve CDN üzerinden çekilir (Vercel'e yüklenmez); tam adres de verilebilir. */
const imageSrc = (image: string, variant: "" | "-m" | "-t") => (/^(https?:)?\/\//.test(image) || image.startsWith("/") ? image : imageUrl(`hero/${image}${variant}.webp`)!);

function toSlide(c: HeroSlideCfg): Slide {
  const a = ACCENT[c.accent] ?? ACCENT.gold;
  return {
    key: c.id,
    img: c.image,
    alt: c.tab,
    icon: ICONS[c.image] ?? <Sparkles className="size-4" />,
    tab: c.tab,
    tabSub: c.tabSub,
    kicker: c.kicker,
    title: (
      <>
        {splitHighlight(c.title).map((part, i) => (part.accent ? <em key={i} className={`not-italic ${a.text}`}>{part.text}</em> : <span key={i}>{part.text}</span>))}
      </>
    ),
    text: c.text,
    chips: c.chips.filter(Boolean).map((t, k) => ({ icon: chipIcon(t, k), text: t })),
    cta: { label: c.ctaLabel, href: c.ctaHref || "/" },
    alt2: c.altLabel ? { label: c.altLabel, href: c.altHref || "/" } : undefined,
    accent: a.text,
    ctaCls: a.cta,
    pos: POS[c.image],
  };
}

export function HeroSlider() {
  const cfg = useSiteConfig().hero;
  const slides = useMemo(() => cfg.filter((c) => c.enabled !== false).map(toSlide), [cfg]);
  const n = Math.max(1, slides.length);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const startX = useRef<number | null>(null);
  const go = useCallback((k: number) => setI(((k % n) + n) % n), [n]);

  useEffect(() => {
    if (paused || dragging) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [paused, dragging, n, i]);

  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    startX.current = e.clientX;
    setDragging(true);
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    if (startX.current !== null) {
      const dx = e.clientX - startX.current;
      if (Math.abs(dx) > 40) go(dx < 0 ? i + 1 : i - 1);
    }
    startX.current = null;
    setDragging(false);
  };
  const running = !(paused || dragging);
  const s = slides[Math.min(i, slides.length - 1)];
  if (!s) return null;

  return (
    <section
      className="group relative select-none overflow-hidden rounded-3xl border border-ink-200/70 bg-white shadow-[0_24px_60px_-40px_rgb(60_38_14/0.45)] outline-none lg:grid lg:h-[480px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]"
      role="region"
      aria-roledescription="carousel"
      aria-label="Kampanyalar"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(i + 1);
        if (e.key === "ArrowLeft") go(i - 1);
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        startX.current = null;
        setDragging(false);
      }}
      style={{ touchAction: "pan-y" }}
    >
      {/* Fotoğraf (mobilde üstte, masaüstünde sağda) */}
      <div className="relative h-56 overflow-hidden sm:h-72 lg:order-2 lg:h-full">
        {slides.map((sl, k) => (
          <div key={sl.key} className={`absolute inset-0 transition-opacity duration-[1100ms] ease-out ${k === i ? "opacity-100" : "opacity-0"}`} aria-hidden={k !== i}>
            <picture>
              <source media="(max-width: 639px)" srcSet={imageSrc(sl.img, "-m")} />
              <img
                key={k === i ? `kb-${i}` : sl.key}
                src={imageSrc(sl.img, "")}
                alt={sl.alt}
                className={`h-full w-full object-cover ${k === i && running ? "hero-kb" : ""}`}
                style={{ objectPosition: sl.pos }}
                loading={k === 0 ? "eager" : "lazy"}
                fetchPriority={k === 0 ? "high" : "auto"}
                draggable={false}
              />
            </picture>
          </div>
        ))}
        {/* metin panelinden fotoğrafa yumuşak geçiş */}
        <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden w-28 bg-gradient-to-r from-[#fbf6ea] to-transparent lg:block" />
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#fffdf8] to-transparent lg:hidden" />
        <div className="absolute bottom-4 right-4 z-10 flex items-center gap-2">
          <span className="rounded-full bg-white/85 px-2.5 py-1 font-mono text-[0.68rem] text-ink-700 shadow-card backdrop-blur">
            {String(i + 1).padStart(2, "0")} <span className="text-ink-400">/ {String(n).padStart(2, "0")}</span>
          </span>
          <button onClick={() => go(i - 1)} aria-label="Önceki" className="grid size-9 place-items-center rounded-full bg-white/90 text-ink-900 shadow-card backdrop-blur transition hover:bg-white">
            <ChevronLeft className="size-4" />
          </button>
          <button onClick={() => go(i + 1)} aria-label="Sonraki" className="grid size-9 place-items-center rounded-full bg-white/90 text-ink-900 shadow-card backdrop-blur transition hover:bg-white">
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      {/* Metin */}
      <div className="relative flex flex-col bg-[linear-gradient(140deg,#fffdf8_0%,#fbf6ea_100%)] px-5 pb-5 pt-5 sm:px-9 sm:pb-7 sm:pt-7 lg:order-1 lg:px-12 lg:pb-8 lg:pt-10">
        <div key={s.key} className="flex min-h-[15.5rem] flex-1 flex-col justify-center sm:min-h-[14rem]">
          <p className="hero-in flex items-center gap-2 text-[0.66rem] font-semibold uppercase tracking-[0.24em] text-brand-700" style={{ animationDelay: "60ms" }}>
            <span className="inline-block h-px w-7 bg-brand-500" /> {s.kicker}
          </p>
          <h2 className="hero-in mt-3 text-[1.75rem] leading-[1.1] text-ink-900 sm:text-[2.3rem] lg:text-[2.75rem]" style={{ animationDelay: "140ms" }}>
            {s.title}
          </h2>
          <p className="hero-in mt-3 max-w-[30rem] text-[0.88rem] leading-relaxed text-ink-700 sm:text-[0.95rem]" style={{ animationDelay: "220ms" }}>
            {s.text}
          </p>
          <ul className="hero-in mt-4 flex flex-wrap gap-1.5" style={{ animationDelay: "300ms" }}>
            {s.chips.map((c, k) => (
              <li key={c.text} className={`${k === 2 ? "hidden sm:flex" : "flex"} items-center gap-1.5 rounded-full border border-ink-200 bg-white px-2.5 py-1 text-[0.72rem] font-medium text-ink-700`}>
                <span className="text-brand-600">{c.icon}</span> {c.text}
              </li>
            ))}
          </ul>
          <div className="hero-in mt-5 flex flex-wrap items-center gap-2.5 sm:gap-3" style={{ animationDelay: "380ms" }}>
            <Link href={s.cta.href} className={`inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold shadow-[0_10px_24px_-12px_rgb(150_105_26/0.7)] transition ${s.ctaCls}`}>
              {s.cta.label} <ArrowRight className="size-4" />
            </Link>
            {s.alt2 && (
              <Link href={s.alt2.href} className="inline-flex h-11 items-center gap-1 rounded-full border border-ink-200 bg-white px-5 text-sm font-medium text-ink-800 transition hover:border-brand-500 hover:text-brand-800">
                {s.alt2.label} <ChevronRight className="size-4" />
              </Link>
            )}
          </div>
        </div>

        {/* Slayt sekmeleri: ince ilerleme çizgili */}
        <div className="mt-6 flex gap-3 overflow-x-auto no-scrollbar sm:gap-4">
          {slides.map((sl, k) => (
            <button key={sl.key} onClick={() => go(k)} aria-label={`Slayt ${k + 1}: ${sl.tab}`} aria-current={k === i} className="group/tab relative min-w-0 flex-1 pt-2.5 text-left">
              <span className="absolute inset-x-0 top-0 h-px bg-ink-200" />
              {k === i && <span key={`t-${i}`} className="hero-progress absolute left-0 top-0 h-[2px] bg-brand-500" style={{ animationDuration: `${AUTOPLAY_MS}ms`, animationPlayState: running ? "running" : "paused" }} />}
              <span className={`block truncate text-[0.72rem] font-medium transition sm:text-[0.78rem] ${k === i ? "text-ink-900" : "text-ink-400 group-hover/tab:text-ink-700"}`}>{sl.tab}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
