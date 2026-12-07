"use client";

import { useCallback, useEffect, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, Loader2, Search, RefreshCw, LogOut, ChevronLeft, ChevronRight, Phone, AlertCircle, Save, ShoppingBag, Store, FileText, MessageCircle, Printer, Info, Package, LayoutTemplate, Settings, FolderTree, Type } from "lucide-react";
import {
  admin,
  apiEnabled,
  DEMO_ADMIN,
  panelStatuses,
  panelStatusLabels,
  panelStatusTone,
  type PanelApiOrder,
  type PanelStatus,
  type PanelStats,
  type SetupHealth,
} from "@/lib/api";
import { cn } from "@/lib/format";
import { site } from "@/lib/site";
import { LogoImage } from "@/components/ui/Logo";
import { PushToggle } from "@/components/pwa/PushToggle";
import { Drawer, Card } from "./Drawer";
import { ProductsView } from "./ProductsView";
import { HomepageView } from "./HomepageView";
import { SettingsView } from "./SettingsView";
import { CategoriesView } from "./CategoriesView";
import { TextsView } from "./TextsView";

/* ------------------------------ Oturum deposu ------------------------------ */
const KEY = "yavuz:admin";
const listeners = new Set<() => void>();
const session = {
  read: () => {
    try {
      return window.sessionStorage.getItem(KEY) ?? "";
    } catch {
      return "";
    }
  },
  write: (v: string) => {
    try {
      if (v) window.sessionStorage.setItem(KEY, v);
      else window.sessionStorage.removeItem(KEY);
    } catch {
      /* yoksay */
    }
    for (const l of listeners) l();
  },
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};
function useToken() {
  return useSyncExternalStore(session.subscribe, session.read, () => "");
}

const fmtDateTime = (iso: string) => new Date(iso).toLocaleString("tr-TR", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" });
const waLink = (phone: string, text: string) => `https://wa.me/${phone.replace(/\D/g, "").replace(/^0/, "90")}?text=${encodeURIComponent(text)}`;

/* İş akışına göre bir sonraki mantıklı adımlar */
const panelNextSteps: Record<PanelStatus, PanelStatus[]> = {
  yeni: ["onaylandi", "iptal"],
  onaylandi: ["hazirlaniyor", "teslim-edildi", "iptal"],
  hazirlaniyor: ["teslim-edildi", "iptal"],
  "teslim-edildi": [],
  iptal: ["onaylandi"],
};

const panelFilters: { value: string; label: string }[] = [
  { value: "", label: "Tümü" },
  { value: "yeni", label: "Yeni" },
  { value: "onaylandi", label: "Onaylı" },
  { value: "hazirlaniyor", label: "Hazırlanan" },
  { value: "teslim-edildi", label: "Teslim" },
  { value: "iptal", label: "İptal" },
];

export function AdminPanel() {
  const token = useToken();
  const params = useSearchParams();
  const initialNo = params.get("no");

  if (!apiEnabled()) {
    return (
      <section className="mx-auto max-w-[1320px] px-4 py-16">
        <div className="mx-auto max-w-lg rounded-xl border border-ink-200 bg-paper-50 p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-ink-500" />
          <h1 className="mt-3 text-2xl font-semibold">Sipariş API&rsquo;si tanımlı değil</h1>
          <p className="mt-2 text-sm text-ink-700">Yönetim paneli için sunucu ortam değişkenlerini (veritabanı ve ADMIN_PASSWORD) tanımlayın. Bkz. README.</p>
        </div>
      </section>
    );
  }
  const initialSection: Section = (["siparisler", "urunler", "kategoriler", "anasayfa", "metinler", "ayarlar"] as const).includes(params.get("bolum") as Section) ? (params.get("bolum") as Section) : "siparisler";
  return token ? <Shell token={token} initialNo={initialNo} initialSection={initialSection} /> : <Login />;
}

type Section = "siparisler" | "urunler" | "kategoriler" | "anasayfa" | "metinler" | "ayarlar";
const SECTIONS: { key: Section; label: string; icon: ReactNode; sub: string }[] = [
  { key: "siparisler", label: "Siparişler", icon: <ShoppingBag className="size-4" />, sub: "Anlaşmalı müşteri fişleri" },
  { key: "urunler", label: "Ürünler", icon: <Package className="size-4" />, sub: "Fiyat, stok, görsel" },
  { key: "kategoriler", label: "Kategoriler", icon: <FolderTree className="size-4" />, sub: "Ağaç, sıra, simge" },
  { key: "anasayfa", label: "Ana Sayfa", icon: <LayoutTemplate className="size-4" />, sub: "Slider, kampanya, referans" },
  { key: "metinler", label: "Metinler", icon: <Type className="size-4" />, sub: "Başlıklar, sayfalar, SSS" },
  { key: "ayarlar", label: "Ayarlar", icon: <Settings className="size-4" />, sub: "İletişim, firma, yasal" },
];

/* ---------------------------------- Kabuk --------------------------------- */
/**
 * Kurulum durumu: canlı sitede eksik kalan ayarları (veritabanı) ne yapılacağıyla birlikte gösterir.
 * Her şey hazırsa hiçbir şey göstermez.
 */
function SetupStatus({ token, refreshKey }: { token: string; refreshKey: number }) {
  const [h, setH] = useState<SetupHealth | null>(null);
  useEffect(() => {
    let alive = true;
    admin.health(token).then((r) => {
      if (alive && r.status === "success") setH(r);
    });
    return () => {
      alive = false;
    };
  }, [token, refreshKey]);
  if (!h) return null;
  const items: { tone: "red" | "amber"; title: string; text: ReactNode }[] = [];
  if (h.db === false)
    items.push({
      tone: "red",
      title: "Veritabanı bağlı değil: fiş ve ayarlar kaydedilemiyor",
      text: (
        <>
          Vercel&apos;de projeyi açın → <b>Storage</b> → <b>Turso</b> ekleyin (<code>TURSO_DATABASE_URL</code> ve <code>TURSO_AUTH_TOKEN</code> kendiliğinden gelir) → <b>Deployments</b> → <b>Redeploy</b>. Bağlanana kadar paneldeki fişler kaydedilemez; ürün, kategori ve ayar değişiklikleri de kaydedilemez.
          <span className="mt-1.5 block text-xs text-ink-500">
            Bu dağıtımda görünen veritabanı değişkenleri: {h.db_vars?.related.length ? h.db_vars.related.join(", ") : "hiçbiri (veritabanı projeye bağlanmamış ya da bağlandıktan sonra Redeploy yapılmamış)"}
          </span>
        </>
      ),
    });
  else if (h.db_ok === false)
    items.push({ tone: "red", title: "Veritabanına bağlanılamıyor", text: <>Vercel&apos;deki <code>TURSO_DATABASE_URL</code> ve <code>TURSO_AUTH_TOKEN</code> değerleri hatalı ya da süresi dolmuş olabilir. Düzeltip <b>Redeploy</b> yapın.<span className="mt-1.5 block text-xs text-ink-500">Kullanılan değişkenler: {h.db_vars?.used.join(", ") || "?"}</span></> });
  if (!items.length) return null;
  return (
    <div className="mt-3 space-y-2 sm:mt-4" role="status">
      {items.map((it) => (
        <div key={it.title} className={cn("flex items-start gap-3 rounded-xl border p-3.5 text-sm", it.tone === "red" ? "border-red-600/30 bg-red-100 text-ink-900" : "border-brand-400/50 bg-brand-50 text-ink-900")}>
          <AlertCircle className={cn("mt-0.5 size-5 shrink-0", it.tone === "red" ? "text-red-600" : "text-brand-700")} />
          <div className="min-w-0 [&_code]:rounded [&_code]:bg-white/70 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.8em]">
            <p className="font-bold">{it.title}</p>
            <p className="mt-0.5 leading-relaxed text-ink-700">{it.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function Shell({ token, initialNo, initialSection }: { token: string; initialNo: string | null; initialSection: Section }) {
  const [section, setSection] = useState<Section>(initialSection);
  const [refreshKey, setRefreshKey] = useState(0);
  const go = (s: Section) => {
    setSection(s);
    try {
      const u = new URL(window.location.href);
      u.searchParams.set("bolum", s);
      u.searchParams.delete("no");
      u.searchParams.delete("tab");
      window.history.replaceState(null, "", u.toString());
    } catch {}
  };
  return (
    <section className="mx-auto max-w-[1320px] px-3 pb-10 sm:px-4 sm:pb-12">
      <AdminBar onRefresh={() => setRefreshKey((k) => k + 1)} loading={false} />
      <nav className="-mx-3 mt-3 flex gap-1.5 overflow-x-auto px-3 pb-1 no-scrollbar sm:mx-0 sm:mt-4 sm:px-0" aria-label="Yönetim bölümleri">
        {SECTIONS.map((s) => (
          <button key={s.key} type="button" onClick={() => go(s.key)} className={cn("flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left transition", section === s.key ? "border-coal-900 bg-coal-900 text-white" : "border-ink-200 bg-white text-ink-800 hover:border-ink-400")}>
            <span className={cn("grid size-8 place-items-center rounded-lg", section === s.key ? "bg-white/10 text-gold-400" : "bg-paper-100 text-ink-600")}>{s.icon}</span>
            <span>
              <span className="block text-sm font-bold leading-tight">{s.label}</span>
              <span className={cn("hidden text-[0.68rem] sm:block", section === s.key ? "text-ink-300" : "text-ink-500")}>{s.sub}</span>
            </span>
          </button>
        ))}
      </nav>
      <SetupStatus token={token} refreshKey={refreshKey} />
      <div key={`${section}-${refreshKey}`}>
        {section === "siparisler" && <Dashboard token={token} initialNo={initialNo} />}
        {section === "urunler" && <ProductsView token={token} />}
        {section === "kategoriler" && <CategoriesView token={token} />}
        {section === "anasayfa" && <HomepageView token={token} />}
        {section === "metinler" && <TextsView token={token} />}
        {section === "ayarlar" && <SettingsView token={token} />}
      </div>
    </section>
  );
}

/* --------------------------------- Giriş ---------------------------------- */
function Login() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await admin.login(password);
    // Tarayıcıda parola değil, sunucunun verdiği süreli oturum belirteci saklanır (demo modunda belirteç yoktur)
    if (res.status === "success") session.write(("token" in res && typeof res.token === "string" && res.token) || password);
    else setError(res.reason ?? "Giriş başarısız");
    setLoading(false);
  };
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-[1320px] items-center justify-center px-4 py-10 sm:py-16">
      <form onSubmit={onSubmit} className="w-full max-w-sm rounded-xl border border-ink-200 bg-white p-6 shadow-menu sm:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-coal-900 text-gold-400">
          <Lock className="h-5 w-5" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold text-ink-900">Yavuz Yönetim</h1>
        <p className="mt-1 text-sm text-ink-500">{site.name} · gelen siparişler</p>
        <label className="mt-6 block">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-ink-500">Şifre</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoFocus className="mt-2 h-12 w-full rounded-xl border border-ink-200 bg-paper-50 px-4 text-base focus:border-ink-900 focus:outline-none" />
        </label>
        {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-600">{error}</p>}
        <button type="submit" disabled={loading} className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-ink-900 text-sm font-bold text-white disabled:opacity-60">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Giriş yap
        </button>
        {DEMO_ADMIN && (
          <p className="mt-4 flex items-start gap-2 rounded-lg bg-gold-100/60 px-3 py-2 text-xs text-ink-800">
            <Info className="mt-0.5 size-3.5 shrink-0 text-gold-600" />
            <span>
              Demo ortamı: şifre <b>demo</b>. E-ticaret siparişleri örnektir; anlaşmalı müşteri fişleri bu tarayıcıda panelden oluşturduğunuz gerçek fişlerdir.
            </span>
          </p>
        )}
      </form>
    </section>
  );
}

/* ---------------------------------- Panel --------------------------------- */
function Dashboard({ token, initialNo }: { token: string; initialNo: string | null }) {
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [panel, setPanel] = useState<{ orders: PanelApiOrder[]; pages: number; total: number } | null>(null);
  const [pstats, setPstats] = useState<PanelStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRef, setSelectedRef] = useState<string | null>(initialNo);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const pl = await admin.panelList(token, { status, q, page });
    if (pl.status === "success") {
      setPanel({ orders: pl.orders, pages: pl.pages, total: pl.total });
      setPstats(pl.stats);
    } else {
      setError(pl.reason ?? "Liste alınamadı");
      if (pl.reason === "Yetkisiz") session.write("");
    }
    setLoading(false);
  }, [token, status, q, page]);

  useEffect(() => {
    const t = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const pcount = (s: PanelStatus) => pstats?.byStatus.find((b) => b.status === s)?.n ?? 0;
  const data = panel;

  return (
    <div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900 sm:text-3xl">Gelen Siparişler</h1>
          <p className="text-xs text-ink-500">{loading ? "Yükleniyor…" : "Anlaşmalı müşteri panelinden gelen sipariş fişleri"}</p>
        </div>
        {!DEMO_ADMIN && <PushToggle token={token} />}
      </div>

      {/* Özet kartları */}
      <div className="mt-4 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {[
          { k: "Bugün", v: `${pstats?.today ?? 0} fiş`, s: "anlaşmalı müşteri" },
          { k: "Bu ay", v: `${pstats?.month ?? 0} fiş`, s: "iptal hariç" },
          { k: "Yeni", v: `${pcount("yeni")}`, s: "onay bekliyor" },
          { k: "Hazırlanan", v: `${pcount("onaylandi") + pcount("hazirlaniyor")}`, s: "onaylı + hazırlanıyor" },
        ].map((c) => (
          <div key={c.k} className="rounded-xl border border-ink-200 bg-white p-3 sm:p-4">
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-ink-500">{c.k}</p>
            <p className="mt-1 text-xl font-semibold text-ink-900 sm:text-2xl">{c.v}</p>
            <p className="text-xs text-ink-500">{c.s}</p>
          </div>
        ))}
      </div>

      {/* Filtre + arama */}
      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 no-scrollbar sm:mx-0 sm:px-0">
          {panelFilters.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => {
                setStatus(f.value);
                setPage(1);
              }}
              className={cn("shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors", status === f.value ? "border-ink-900 bg-ink-900 text-white" : "border-ink-200 bg-white hover:border-ink-900")}
            >
              {f.label}
              {f.value && <span className="ml-1.5 opacity-70">{pcount(f.value as PanelStatus)}</span>}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            void load();
          }}
          className="relative lg:w-80"
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Fiş no, firma…" className="h-10 w-full rounded-full border border-ink-200 bg-white pl-10 pr-4 text-sm focus:border-ink-900 focus:outline-none" />
        </form>
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-red-100 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>}

      {/* Liste alınamadıysa (ör. veritabanı bağlı değil) sonsuz yükleniyor simgesi yerine yalnızca hata gösterilir */}
      {error && !data ? null : <PanelList data={panel} onSelect={setSelectedRef} />}

      {data && data.pages > 1 && (
        <div className="mt-3 flex items-center justify-between rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm">
          <span className="text-ink-500">
            {data.total} kayıt · sayfa {page} / {data.pages}
          </span>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink-200 disabled:opacity-40">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink-200 disabled:opacity-40">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {selectedRef && <PanelDrawer token={token} orderRef={selectedRef} onClose={() => setSelectedRef(null)} onChanged={() => void load()} />}
    </div>
  );
}

/* ----------------------- Anlaşmalı müşteri fiş listesi ---------------------- */
function PanelList({ data, onSelect }: { data: { orders: PanelApiOrder[] } | null; onSelect: (ref: string) => void }) {
  if (!data) return <ListSkeleton />;
  if (data.orders.length === 0) return <Empty text="Bu filtrede fiş yok. Anlaşmalı müşteriler panelden sipariş onayladığında burada listelenir." />;
  return (
    <>
      <ul className="mt-4 space-y-2 md:hidden">
        {data.orders.map((o) => (
          <li key={o.ref}>
            <button type="button" onClick={() => onSelect(o.ref)} className="flex w-full items-start gap-3 rounded-xl border border-ink-200 bg-white p-3 text-left active:bg-paper-50">
              <div className="min-w-0 flex-1">
                <p className="font-mono text-sm font-bold text-ink-900">{o.ref}</p>
                <p className="mt-0.5 truncate text-sm font-semibold text-ink-800">{o.firm}</p>
                <p className="truncate text-xs text-ink-500">
                  {fmtDateTime(o.createdAt)}
                  {o.name ? ` · ${o.name}` : ""}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-bold text-ink-900">
                  {o.items.length} kalem · {o.totalQty} adet
                </p>
                <span className={cn("mt-1 inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[0.68rem] font-bold", panelStatusTone[o.status])}>{panelStatusLabels[o.status]}</span>
              </div>
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-4 hidden overflow-hidden rounded-xl border border-ink-200 bg-white md:block">
        <table className="w-full text-sm">
          <thead className="bg-paper-50 text-left text-[0.65rem] font-bold uppercase tracking-[0.18em] text-ink-500">
            <tr>
              <th className="px-4 py-3">Fiş</th>
              <th className="px-4 py-3">Firma</th>
              <th className="hidden px-4 py-3 lg:table-cell">Telefon</th>
              <th className="px-4 py-3 text-right">Kalem / Adet</th>
              <th className="px-4 py-3">Durum</th>
              <th className="hidden px-4 py-3 lg:table-cell">Not</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-200">
            {data.orders.map((o) => (
              <tr key={o.ref} onClick={() => onSelect(o.ref)} className="cursor-pointer transition-colors hover:bg-paper-50">
                <td className="px-4 py-3">
                  <p className="font-mono font-bold text-ink-900">{o.ref}</p>
                  <p className="text-xs text-ink-500">{fmtDateTime(o.createdAt)}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold">{o.firm}</p>
                  <p className="text-xs text-ink-500">{o.name || "—"}</p>
                </td>
                <td className="hidden px-4 py-3 text-xs lg:table-cell">{o.phone || "—"}</td>
                <td className="px-4 py-3 text-right font-semibold">
                  {o.items.length} / {o.totalQty}
                </td>
                <td className="px-4 py-3">
                  <span className={cn("whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold", panelStatusTone[o.status])}>{panelStatusLabels[o.status]}</span>
                </td>
                <td className="hidden max-w-[16rem] truncate px-4 py-3 text-xs text-ink-500 lg:table-cell">{o.note || o.adminNote || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function ListSkeleton() {
  return (
    <div className="mt-4 flex h-40 items-center justify-center rounded-xl border border-ink-200 bg-white text-ink-500">
      <Loader2 className="h-5 w-5 animate-spin" />
    </div>
  );
}
function Empty({ text }: { text: string }) {
  return <div className="mt-4 rounded-xl border border-ink-200 bg-white px-4 py-10 text-center text-sm text-ink-500">{text}</div>;
}

/* ------------------------------ Üst çubuk ---------------------------------- */
function AdminBar({ onRefresh, loading }: { onRefresh: () => void; loading: boolean }) {
  return (
    <div className="sticky top-0 z-20 -mx-3 flex items-center justify-between gap-3 border-b border-ink-200 bg-white/95 px-3 py-2.5 backdrop-blur sm:-mx-4 sm:px-4 sm:py-3">
      <Link href="/yonetim" className="inline-flex items-center gap-2">
        <span className="rounded-md bg-coal-900 p-1">
          <LogoImage className="h-6 w-auto" />
        </span>
        <span className="rounded-full bg-ink-900 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-white">Yönetim</span>
        {DEMO_ADMIN && <span className="rounded-full bg-gold-100 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-gold-600">Demo</span>}
      </Link>
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button type="button" onClick={onRefresh} aria-label="Yenile" className="inline-flex h-10 items-center gap-2 rounded-full border border-ink-200 px-3 text-sm font-semibold hover:bg-paper-100 sm:px-4">
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} /> <span className="hidden sm:inline">Yenile</span>
        </button>
        <Link href="/" className="hidden h-10 items-center rounded-full border border-ink-200 px-4 text-sm font-semibold hover:bg-paper-100 lg:inline-flex">
          Mağaza
        </Link>
        <button type="button" onClick={() => session.write("")} aria-label="Çıkış" className="inline-flex h-10 items-center gap-2 rounded-full border border-ink-200 px-3 text-sm font-semibold hover:bg-paper-100 sm:px-4">
          <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Çıkış</span>
        </button>
      </div>
    </div>
  );
}

/* ------------------------ Anlaşmalı müşteri fiş detayı ---------------------- */
function PanelDrawer({ token, orderRef, onClose, onChanged }: { token: string; orderRef: string; onClose: () => void; onChanged: () => void }) {
  const [order, setOrder] = useState<PanelApiOrder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const res = await admin.panelGet(token, orderRef);
    if (res.status === "success" && res.order) setOrder(res.order);
    else setError(res.reason ?? "Fiş yüklenemedi");
  }, [token, orderRef]);

  useEffect(() => {
    const t = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(t);
  }, [refresh]);

  if (order && loadedFor !== order.ref) {
    setLoadedFor(order.ref);
    setNote(order.adminNote ?? "");
  }

  const patch = async (p: { status?: PanelStatus; adminNote?: string }) => {
    setBusy(true);
    setError(null);
    const res = await admin.panelUpdate(token, orderRef, p);
    if (res.status === "success" && res.order) {
      setOrder(res.order);
      onChanged();
    } else setError(res.reason ?? "Güncellenemedi");
    setBusy(false);
  };

  const waText = (o: PanelApiOrder) => `Merhaba ${o.name || o.firm}, ${o.ref} numaralı siparişiniz alındı. ${o.status === "hazirlaniyor" ? "Hazırlanıyor." : o.status === "teslim-edildi" ? "Teslim edildi." : "Onaylandı, hazırlığa başlıyoruz."} — Yavuz Gıda`;

  return (
    <Drawer title={orderRef} subtitle={order ? `${fmtDateTime(order.createdAt)} · ${order.firm}` : undefined} badge={order && <span className={cn("hidden rounded-full px-3 py-1.5 text-xs font-bold sm:inline", panelStatusTone[order.status])}>{panelStatusLabels[order.status]}</span>} onClose={onClose}>
      {!order ? (
        <div className="flex flex-1 items-center justify-center p-10">{error ? <p className="text-red-600">{error}</p> : <Loader2 className="h-6 w-6 animate-spin" />}</div>
      ) : (
        <div className="space-y-4 p-4 sm:space-y-6 sm:p-6">
          {error && <p role="alert" className="rounded-xl bg-red-100 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>}
          <span className={cn("inline-block rounded-full px-3 py-1.5 text-xs font-bold sm:hidden", panelStatusTone[order.status])}>{panelStatusLabels[order.status]}</span>

          <Card title="Durumu güncelle">
            <div className="mt-3 flex flex-wrap gap-2">
              {panelNextSteps[order.status].map((s) => (
                <button key={s} type="button" disabled={busy} onClick={() => void patch({ status: s })} className={cn("rounded-full px-4 py-2 text-sm font-bold transition-colors disabled:opacity-50", s === "iptal" ? "border border-red-600/40 text-red-600 hover:bg-red-100" : "bg-ink-900 text-white hover:bg-ink-800")}>
                  {panelStatusLabels[s]}
                </button>
              ))}
              <details className="ml-auto">
                <summary className="cursor-pointer rounded-full border border-ink-200 px-3 py-2 text-xs font-semibold">Diğer</summary>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {panelStatuses
                    .filter((s) => s !== order.status)
                    .map((s) => (
                      <button key={s} type="button" disabled={busy} onClick={() => void patch({ status: s })} className="rounded-full border border-ink-200 px-2.5 py-1 text-xs font-semibold hover:bg-paper-100">
                        {panelStatusLabels[s]}
                      </button>
                    ))}
                </div>
              </details>
            </div>
          </Card>

          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
            <Card title="Firma" icon={<Store className="h-3.5 w-3.5" />} className="text-sm">
              <p className="mt-2 font-bold">{order.firm}</p>
              {order.name && <p className="text-ink-700">{order.name}</p>}
              {order.phone && <p className="mt-1 flex items-center gap-2">
                <Phone className="h-3.5 w-3.5" />
                <a href={`tel:${order.phone}`} className="underline underline-offset-2">
                  {order.phone}
                </a>
              </p>}
              {order.note && <p className="mt-2 rounded-lg bg-brand-100/30 px-3 py-2 text-xs">Müşteri notu: {order.note}</p>}
              {order.phone && <a href={waLink(order.phone, waText(order))} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-[#25D366] px-3 text-xs font-bold text-white">
                <MessageCircle className="size-3.5" /> WhatsApp&rsquo;tan bilgi ver
              </a>}
            </Card>
            <Card title="Fiş" icon={<FileText className="h-3.5 w-3.5" />} className="text-sm">
              <p className="mt-2">
                <span className="font-bold">{order.items.length} kalem</span> · {order.totalQty} adet · fiyatsız (anlaşmalı tarife)
              </p>
              <p className="mt-1 text-xs text-ink-500">Son güncelleme: {fmtDateTime(order.updatedAt)}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {order.pdfUrl && (
                  <a href={order.pdfUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink-200 px-3 text-xs font-bold hover:bg-paper-100">
                    <FileText className="size-3.5" /> PDF fişi aç
                  </a>
                )}
                <button type="button" onClick={() => window.print()} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink-200 px-3 text-xs font-bold hover:bg-paper-100">
                  <Printer className="size-3.5" /> Yazdır
                </button>
              </div>
            </Card>
          </div>

          <Card title="Sipariş kalemleri">
            <ul className="mt-3 divide-y divide-ink-200 text-sm">
              {order.items.map((it, i) => (
                <li key={`${it.slug}-${it.variantId}-${i}`} className="flex items-start justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <p>
                      <span className="font-semibold">{it.brand}</span> {it.name}
                    </p>
                    <p className="text-xs text-ink-500">
                      {it.variantLabel} · <span className="font-mono">{it.sku}</span>
                    </p>
                    {it.custom && <p className="mt-0.5 text-xs text-ink-600">{it.custom}</p>}
                  </div>
                  <span className="shrink-0 rounded-md bg-paper-100 px-2 py-0.5 text-sm font-bold">× {it.qty}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 border-t border-ink-200 pt-2 text-right text-sm font-bold">
              Toplam {order.totalQty} adet · {order.items.length} kalem
            </p>
          </Card>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void patch({ adminNote: note });
            }}
            className="rounded-xl border border-ink-200 p-4 sm:p-5"
          >
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-ink-500">İç not (müşteri görmez)</p>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Teslimat günü, araç, eksik ürün…" className="mt-2 w-full rounded-xl border border-ink-200 bg-paper-50 px-3 py-2 text-sm" />
            <button type="submit" disabled={busy} className="mt-2 inline-flex h-9 items-center gap-2 rounded-full border border-ink-200 px-3 text-xs font-bold hover:bg-paper-100 disabled:opacity-50">
              <Save className="h-3.5 w-3.5" /> Notu kaydet
            </button>
          </form>
        </div>
      )}
    </Drawer>
  );
}


