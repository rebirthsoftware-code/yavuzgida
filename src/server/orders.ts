import type { InValue, Row } from "@libsql/client";
import { db } from "./db";
import { cardPaymentsAvailable, getPaytrToken, paymentDemoMode, paytrTestMode } from "./paytr";
import { randomCode } from "./security";
import { LEGAL_UPDATED } from "@/lib/legal-texts";
import { getProducts } from "@/lib/catalog";
import { getSiteConfig } from "@/lib/site-config";
import { site } from "@/lib/site";
import { computeDiscount } from "@/lib/discount";
import { sendPushToAdmins } from "./push";
import { formatPrice } from "@/lib/format";
import { orderStatuses, type ApiOrder, type OrderEvent, type OrderStatus } from "@/lib/api";
import type { OrderLine, PaymentMethod } from "@/lib/order";

/** Kargo firmaları ve takip adresi şablonları ({no} → takip numarası). */
export const CARRIERS: Record<string, { name: string; url: string }> = {
  yurtici: { name: "Yurtiçi Kargo", url: "https://www.yurticikargo.com/tr/online-servisler/gonderi-sorgula?code={no}" },
  aras: { name: "Aras Kargo", url: "https://kargotakip.araskargo.com.tr/mainpage.aspx?code={no}" },
  mng: { name: "MNG Kargo", url: "https://www.mngkargo.com.tr/gonderitakip/?kargoTakipNo={no}" },
  ptt: { name: "PTT Kargo", url: "https://gonderitakip.ptt.gov.tr/Track/Verify?q={no}" },
  surat: { name: "Sürat Kargo", url: "https://www.suratkargo.com.tr/KargoTakip/?kargotakipno={no}" },
  hepsijet: { name: "HepsiJET", url: "https://www.hepsijet.com/gonderi-takibi/{no}" },
  ups: { name: "UPS", url: "https://www.ups.com/track?loc=tr_TR&tracknum={no}" },
  diger: { name: "Diğer", url: "" },
};

const now = () => new Date().toISOString();
const digits = (s: unknown) => String(s ?? "").replace(/\D/g, "").slice(-10);

export function generateOrderNo(date = new Date()): string {
  const ymd = `${String(date.getFullYear()).slice(2)}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  // Kriptografik rastgele 6 karakter (~1 milyar olasılık): sipariş numarası tahmin edilemez
  return `YVZ-${ymd}-${randomCode(6)}`;
}

/* ----------------------------- Hesaplama ---------------------------------- */

const MAX_ORDER_LINES = 80;
const MAX_LINE_QTY = 999;

export interface ComputedOrder {
  lines: OrderLine[];
  subtotal: number;
  shipping: number;
  codFee: number;
  discount: number;
  total: number;
}

/** Sepeti katalog fiyatlarıyla yeniden hesaplar (istemciden gelen fiyatlara güvenilmez). */
export async function computeOrder(items: { productSlug: string; variantId: string; quantity: number }[], paymentMethod: PaymentMethod): Promise<ComputedOrder> {
  const [products, config] = await Promise.all([getProducts(), getSiteConfig()]);
  const lines: OrderLine[] = [];
  // Aynı ürün-boy tekrar gelirse birleştirilir; satır sayısı sınırlıdır
  const merged = new Map<string, { productSlug: string; variantId: string; quantity: number }>();
  for (const raw of items.slice(0, MAX_ORDER_LINES)) {
    if (!raw || typeof raw.productSlug !== "string" || typeof raw.variantId !== "string") continue;
    const q = Math.floor(Number(raw.quantity));
    if (!Number.isFinite(q) || q < 1) continue;
    const key = `${raw.productSlug}\u0000${raw.variantId}`;
    const cur = merged.get(key);
    merged.set(key, { productSlug: raw.productSlug, variantId: raw.variantId, quantity: (cur?.quantity ?? 0) + q });
  }
  for (const it of merged.values()) {
    const product = products.find((p) => p.slug === it.productSlug);
    const variant = product?.variants.find((v) => v.id === it.variantId);
    const qty = Math.min(MAX_LINE_QTY, Math.max(1, it.quantity));
    if (!product || !variant || !variant.inStock || qty < 1 || !(variant.price > 0)) continue;
    lines.push({
      productSlug: product.slug,
      name: `${product.brand} ${product.name}`,
      variantId: variant.id,
      variantLabel: variant.label,
      sku: variant.sku,
      unitPrice: variant.price,
      quantity: qty,
      lineTotal: Math.round(variant.price * qty * 100) / 100,
    });
  }
  const subtotal = Math.round(lines.reduce((s, l) => s + l.lineTotal, 0) * 100) / 100;
  const { freeShippingThreshold, shippingFee } = config.commerce;
  const codFee = 0;
  const shipping = subtotal === 0 || subtotal >= freeShippingThreshold ? 0 : shippingFee;
  const cod = 0;
  void paymentMethod;
  void codFee;
  // İndirim hiçbir koşulda ara toplamın yarısını aşamaz (hatalı kademe ayarına karşı)
  const discount = Math.min(Math.max(0, computeDiscount(subtotal, config.discountTiers).amount || 0), Math.round(subtotal * 50) / 100);
  const total = Math.round((subtotal - discount + shipping + cod) * 100) / 100;
  return { lines, subtotal, shipping, codFee: cod, discount, total };
}

/* -------------------------------- Satırlar -------------------------------- */

function rowToOrder(row: Row, events: OrderEvent[] = []): ApiOrder {
  const carrierKey = row.carrier ? String(row.carrier) : null;
  const carrier = carrierKey ? CARRIERS[carrierKey] : null;
  const trackingNo = row.tracking_no ? String(row.tracking_no) : null;
  const trackingUrl = (row.tracking_url ? String(row.tracking_url) : "") || (carrier && trackingNo && carrier.url ? carrier.url.replace("{no}", encodeURIComponent(trackingNo)) : "");
  return {
    orderNo: String(row.order_no),
    merchantOid: String(row.merchant_oid),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    status: row.status as OrderStatus,
    paymentMethod: row.payment_method as PaymentMethod,
    paymentStatus: row.payment_status as ApiOrder["paymentStatus"],
    paidAmount: row.paid_amount === null ? null : Number(row.paid_amount),
    totals: { subtotal: Number(row.subtotal), shipping: Number(row.shipping), codFee: Number(row.cod_fee), discount: Number(row.discount ?? 0), total: Number(row.total) },
    customer: JSON.parse(String(row.customer_json)),
    lines: JSON.parse(String(row.lines_json)),
    carrier: carrierKey,
    carrierName: carrier?.name ?? null,
    trackingNo,
    trackingUrl,
    adminNote: row.admin_note ? String(row.admin_note) : null,
    testMode: Boolean(Number(row.test_mode)),
    events,
  };
}

export async function getOrder(orderNo: string): Promise<ApiOrder | null> {
  const c = await db();
  const r = await c.execute({ sql: "SELECT * FROM orders WHERE order_no = ?1 OR merchant_oid = ?1", args: [orderNo] });
  const row = r.rows[0];
  if (!row) return null;
  const ev = await c.execute({ sql: "SELECT at, type, status, message, actor FROM order_events WHERE order_no = ?1 ORDER BY id", args: [String(row.order_no)] });
  return rowToOrder(row, ev.rows.map((e) => ({ at: String(e.at), type: e.type as OrderEvent["type"], status: (e.status as OrderStatus) ?? null, message: e.message ? String(e.message) : null, actor: e.actor as OrderEvent["actor"] })));
}

export async function addEvent(orderNo: string, type: OrderEvent["type"], opts: { status?: OrderStatus | null; message?: string | null; actor?: OrderEvent["actor"] } = {}) {
  const c = await db();
  await c.execute({ sql: "INSERT INTO order_events (order_no, at, type, status, message, actor) VALUES (?1, ?2, ?3, ?4, ?5, ?6)", args: [orderNo, now(), type, opts.status ?? null, opts.message ?? null, opts.actor ?? "system"] });
}

export async function notify(subject: string, message: string) {
  const hook = process.env.NOTIFY_WEBHOOK;
  if (!hook) return;
  await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ subject, message }) }).catch(() => {});
}

/* ------------------------------ Oluşturma --------------------------------- */

export interface CreateOrderBody {
  customer: Record<string, unknown>;
  /** Ön Bilgilendirme Formu + Mesafeli Satış Sözleşmesi ve KVKK onayı (yasal zorunluluk) */
  consent?: { terms?: unknown; kvkk?: unknown };
  paymentMethod?: string;
  items: { productSlug: string; variantId: string; quantity: number }[];
}

export type CreateResult =
  | { ok: true; orderNo: string; merchantOid: string; totals: ComputedOrder; token?: string; demo?: boolean; orderStatus: OrderStatus }
  | { ok: false; status: number; reason: string; orderNo?: string };

export async function createOrder(body: CreateOrderBody, userIp: string): Promise<CreateResult> {
  const c = body.customer ?? {};
  // Mağazada yalnızca kartla (PayTR) ödeme alınır; havale / EFT kapalıdır
  if (body.paymentMethod !== undefined && body.paymentMethod !== "kart") return { ok: false, status: 400, reason: "Yalnızca kredi / banka kartı ile ödeme kabul edilmektedir." };
  const paymentMethod: PaymentMethod = "kart";
  const str = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v).trim() : "");
  const email = str(c.email).toLowerCase();
  const phone = digits(str(c.phone));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120 || phone.length < 10 || str(c.fullName).length < 3 || str(c.address).length < 5 || !str(c.city)) return { ok: false, status: 400, reason: "Müşteri bilgileri eksik veya hatalı" };
  if (body.consent?.terms !== true || body.consent?.kvkk !== true) return { ok: false, status: 400, reason: "Ön Bilgilendirme Formu, Mesafeli Satış Sözleşmesi ve KVKK Aydınlatma Metni onaylanmalıdır." };
  if (!cardPaymentsAvailable()) return { ok: false, status: 503, reason: "Online ödeme kısa süre içinde açılacak. Şimdilik siparişinizi WhatsApp üzerinden verebilirsiniz." };
  const demo = paymentMethod === "kart" && paymentDemoMode();

  const order = await computeOrder(body.items ?? [], paymentMethod);
  if (order.lines.length === 0 || order.total <= 0) return { ok: false, status: 400, reason: "Sepet boş veya ürünler stokta değil" };

  const orderNo = generateOrderNo();
  const merchantOid = orderNo.replace(/[^a-zA-Z0-9]/g, "");
  const customer = {
    fullName: str(c.fullName).slice(0, 80),
    email,
    phone: str(c.phone).slice(0, 20),
    address: str(c.address).slice(0, 400),
    district: str(c.district).slice(0, 60),
    city: str(c.city).slice(0, 60),
    postalCode: str(c.postalCode).slice(0, 10),
    note: str(c.note).slice(0, 500),
    invoiceType: c.invoiceType === "kurumsal" ? "kurumsal" : "bireysel",
    companyName: str(c.companyName).slice(0, 120),
    taxOffice: str(c.taxOffice).slice(0, 80),
    taxNo: str(c.taxNo).replace(/\D/g, "").slice(0, 11),
    // Onay kanıtı: ne zaman, hangi IP'den, hangi metin sürümleriyle onaylandı (Mesafeli Sözleşmeler Yönetmeliği)
    consent: { terms: true, kvkk: true, at: now(), ip: userIp.slice(0, 64), version: LEGAL_UPDATED },
  };
  const status: OrderStatus = paymentMethod === "kart" ? "odeme-bekliyor" : "beklemede";
  const paymentStatus = "bekliyor";
  const ts = now();
  const testMode = paymentMethod === "kart" && (demo || paytrTestMode()) ? 1 : 0;

  const client = await db();
  await client.execute({
    sql: `INSERT INTO orders (order_no, merchant_oid, created_at, updated_at, status, payment_method, payment_status, total, subtotal, shipping, cod_fee, discount,
            customer_json, lines_json, phone_digits, email, test_mode)
          VALUES (?1, ?2, ?3, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16)`,
    args: [orderNo, merchantOid, ts, status, paymentMethod, paymentStatus, order.total, order.subtotal, order.shipping, order.codFee, order.discount, JSON.stringify(customer), JSON.stringify(order.lines), phone, email, testMode],
  });
  await addEvent(orderNo, "created", { status, message: `Sipariş oluşturuldu · ${paymentMethod}`, actor: "customer" });

  let token: string | undefined;
  if (paymentMethod === "kart" && demo) {
    await addEvent(orderNo, "payment", { message: "Demo kart ödemesi başlatıldı (PayTR yapılandırılmadı)", actor: "system" });
  } else if (paymentMethod === "kart") {
    try {
      token = await getPaytrToken({ orderNo, merchantOid, userIp, customer, lines: order.lines, shipping: order.shipping, discount: order.discount, total: order.total });
    } catch (err) {
      // Ayrıntı yalnızca sunucu kaydına yazılır; müşteriye ve takip geçmişine genel mesaj gider
      console.error("[paytr token]", orderNo, err);
      const reason = "Kart ödemesi başlatılamadı. Lütfen biraz sonra tekrar deneyin veya bize WhatsApp üzerinden ulaşın.";
      await addEvent(orderNo, "payment", { status: "odeme-basarisiz", message: "Kart ödemesi başlatılamadı", actor: "paytr" });
      await client.execute({ sql: "UPDATE orders SET status = 'odeme-basarisiz', payment_status = 'basarisiz', updated_at = ?2 WHERE order_no = ?1", args: [orderNo, now()] });
      return { ok: false, status: 502, reason, orderNo };
    }
  } else {
    await notify(`Yeni sipariş ${orderNo} · ${order.total.toFixed(2)} TL · ${paymentMethod}`, `${customer.fullName} · ${customer.phone}\n${site.url}/yonetim?no=${orderNo}`);
    await sendPushToAdmins({ title: `Yeni sipariş · ${formatPrice(order.total)}`, body: `${orderNo} · ${customer.fullName} · Havale/EFT bekleniyor`, url: `/yonetim?no=${orderNo}`, tag: orderNo });
  }
  return { ok: true, orderNo, merchantOid, totals: order, token, demo: demo || undefined, orderStatus: status };
}

/* --------------------------- PayTR bildirimi ------------------------------ */

export async function applyPaymentCallback(merchantOid: string, status: string, totalAmount: string, extra: { failedReason?: string; testMode?: boolean }) {
  const client = await db();
  const r = await client.execute({ sql: "SELECT order_no, payment_status, payment_method, total FROM orders WHERE merchant_oid = ?1", args: [merchantOid] });
  const row = r.rows[0];
  // Yalnızca kartla verilmiş ve ödemesi bekleyen sipariş için ilk bildirim işlenir; tekrarlar için sadece OK dönülür.
  if (!row || row.payment_status !== "bekliyor" || row.payment_method !== "kart") return;
  const orderNo = String(row.order_no);
  const paid = Number(totalAmount) / 100;
  const due = Number(row.total);
  if (status === "success" && extra.testMode && !paytrTestMode() && !paymentDemoMode()) {
    // Canlı modda test bildirimi: tahsilat yok, sipariş onaylanmaz
    const upd = await client.execute({ sql: "UPDATE orders SET status = 'odeme-basarisiz', payment_status = 'basarisiz', updated_at = ?2 WHERE order_no = ?1 AND payment_status = 'bekliyor'", args: [orderNo, now()] });
    if (upd.rowsAffected) await addEvent(orderNo, "payment", { status: "odeme-basarisiz", message: "Test modunda ödeme bildirimi geldi; tahsilat yapılmadığı için sipariş onaylanmadı.", actor: "paytr" });
    return;
  }
  if (status === "success" && !(Number.isFinite(paid) && paid + 0.01 >= due)) {
    // Tahsil edilen tutar sipariş tutarından düşük: onaylama, elle incelensin
    await client.execute({ sql: "UPDATE orders SET status = 'beklemede', payment_status = 'odendi', paid_amount = ?2, updated_at = ?3 WHERE order_no = ?1 AND payment_status = 'bekliyor'", args: [orderNo, Number.isFinite(paid) ? paid : null, now()] });
    await addEvent(orderNo, "payment", { status: "beklemede", message: `Tutar uyuşmazlığı: tahsil edilen ${Number.isFinite(paid) ? paid.toFixed(2) : "?"} TL, sipariş ${due.toFixed(2)} TL. Elle kontrol edin.`, actor: "paytr" });
    await notify(`Ödeme tutarı uyuşmuyor · ${orderNo}`, `${site.url}/yonetim?no=${orderNo}`);
    return;
  }
  if (status === "success") {
    // Koşullu güncelleme: eşzamanlı iki bildirimden yalnızca biri işlenir
    const upd = await client.execute({ sql: "UPDATE orders SET status = 'onaylandi', payment_status = 'odendi', paid_amount = ?2, updated_at = ?3 WHERE order_no = ?1 AND payment_status = 'bekliyor'", args: [orderNo, paid, now()] });
    if (!upd.rowsAffected) return;
    await addEvent(orderNo, "payment", { status: "onaylandi", message: `Kart ödemesi alındı · ${paid.toFixed(2)} TL${extra.testMode ? " (test)" : ""}`, actor: "paytr" });
    await notify(`Ödeme alındı · ${orderNo} · ${paid.toFixed(2)} TL`, `${site.url}/yonetim?no=${orderNo}`);
    const cust = JSON.parse(String((await client.execute({ sql: "SELECT customer_json FROM orders WHERE order_no = ?1", args: [orderNo] })).rows[0]?.customer_json ?? "{}")) as { fullName?: string };
    await sendPushToAdmins({ title: `Yeni sipariş · ${formatPrice(paid)}`, body: `${orderNo} · ${cust.fullName ?? ""} · Kart ödemesi alındı${extra.testMode ? " (test)" : ""}`, url: `/yonetim?no=${orderNo}`, tag: orderNo });
  } else {
    const upd = await client.execute({ sql: "UPDATE orders SET status = 'odeme-basarisiz', payment_status = 'basarisiz', updated_at = ?2 WHERE order_no = ?1 AND payment_status = 'bekliyor'", args: [orderNo, now()] });
    if (!upd.rowsAffected) return;
    await addEvent(orderNo, "payment", { status: "odeme-basarisiz", message: `Ödeme başarısız: ${(extra.failedReason ?? "Ödeme reddedildi").slice(0, 200)}`, actor: "paytr" });
  }
}

/** Demo kart ödemesi: yalnızca demo modunda, ödeme bekleyen sipariş için. */
export async function completeDemoPayment(orderNo: string, approve: boolean): Promise<{ ok: true } | { ok: false; status: number; reason: string }> {
  if (!paymentDemoMode()) return { ok: false, status: 403, reason: "Demo ödeme kapalı" };
  const order = await getOrder(orderNo.toUpperCase());
  if (!order) return { ok: false, status: 404, reason: "Sipariş bulunamadı" };
  // Yalnızca demo olarak açılmış (test işaretli) siparişler demo ile kapatılabilir
  if (order.paymentMethod !== "kart" || order.paymentStatus !== "bekliyor" || !order.testMode) return { ok: false, status: 400, reason: "Bu sipariş için ödeme beklenmiyor" };
  await applyPaymentCallback(order.merchantOid!, approve ? "success" : "failed", String(Math.round(order.totals.total * 100)), { failedReason: "Demo: kart reddedildi", testMode: true });
  return { ok: true };
}

/* --------------------------------- Takip ---------------------------------- */

export async function trackOrder(no: string, phone: string): Promise<ApiOrder | null> {
  const clean = no.trim().toUpperCase();
  if (!/^YVZ-\d{6}-[A-Z0-9]{4,8}$/.test(clean)) return null;
  const order = await getOrder(clean);
  if (!order || order.customer.phone.replace(/\D/g, "").slice(-10) !== digits(phone)) return null;
  const { adminNote: _n, merchantOid: _m, ...pub } = order;
  void _n;
  void _m;
  return { ...pub, events: order.events.filter((e) => e.type !== "note") } as ApiOrder;
}

/* -------------------------------- Yönetim --------------------------------- */

export async function listOrders(params: { status?: string | null; q?: string | null; page?: number }) {
  const client = await db();
  const size = 30;
  const page = Math.max(1, params.page || 1);
  const where: string[] = [];
  const args: InValue[] = [];
  if (params.status && (orderStatuses as readonly string[]).includes(params.status)) {
    where.push(`status = ?${args.length + 1}`);
    args.push(params.status);
  }
  if (params.q?.trim()) {
    const i = args.length + 1;
    where.push(`(order_no LIKE ?${i} OR customer_json LIKE ?${i} OR email LIKE ?${i} OR tracking_no LIKE ?${i})`);
    args.push(`%${params.q.trim()}%`);
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const total = Number((await client.execute({ sql: `SELECT COUNT(*) AS n FROM orders ${w}`, args })).rows[0]?.n ?? 0);
  const rows = await client.execute({ sql: `SELECT * FROM orders ${w} ORDER BY created_at DESC LIMIT ${size} OFFSET ${(page - 1) * size}`, args });
  return { page, pages: Math.max(1, Math.ceil(total / size)), total, orders: rows.rows.map((r) => rowToOrder(r)) };
}

export async function stats() {
  const client = await db();
  const byStatus = (await client.execute("SELECT status, COUNT(*) AS n, COALESCE(SUM(total),0) AS sum FROM orders GROUP BY status")).rows.map((r) => ({ status: r.status as OrderStatus, n: Number(r.n), sum: Number(r.sum) }));
  const today = new Date().toISOString().slice(0, 10);
  const agg = async (since: string) => {
    const r = (await client.execute({ sql: "SELECT COUNT(*) AS n, COALESCE(SUM(total),0) AS sum FROM orders WHERE created_at >= ?1 AND status NOT IN ('iptal','odeme-basarisiz')", args: [since] })).rows[0];
    return { n: Number(r?.n ?? 0), sum: Number(r?.sum ?? 0) };
  };
  return { byStatus, today: await agg(today), month: await agg(today.slice(0, 7) + "-01") };
}

export interface OrderPatch {
  status?: string;
  carrier?: string;
  trackingNo?: string;
  trackingUrl?: string;
  adminNote?: string;
  message?: string;
}

export async function updateOrder(orderNo: string, body: OrderPatch): Promise<{ ok: true; order: ApiOrder } | { ok: false; status: number; reason: string }> {
  const current = await getOrder(orderNo);
  if (!current) return { ok: false, status: 404, reason: "Sipariş bulunamadı" };
  const client = await db();
  const sets: string[] = [];
  const args: InValue[] = [];
  const push = (col: string, val: InValue) => {
    sets.push(`${col} = ?${args.length + 1}`);
    args.push(val);
  };

  if (body.status !== undefined) {
    if (!(orderStatuses as readonly string[]).includes(body.status)) return { ok: false, status: 400, reason: "Geçersiz durum" };
    const next = body.status as OrderStatus;
    if (next !== current.status) {
      push("status", next);
      if (next === "onaylandi" && current.paymentMethod === "havale") push("payment_status", "odendi");
      await addEvent(orderNo, "status", { status: next, message: body.message || null, actor: "admin" });
    }
  }
  if (body.carrier !== undefined || body.trackingNo !== undefined || body.trackingUrl !== undefined) {
    const carrier = body.carrier && CARRIERS[body.carrier] ? body.carrier : current.carrier;
    const trackingNo = body.trackingNo !== undefined ? String(body.trackingNo).trim().slice(0, 60) : current.trackingNo;
    const trackingUrl = body.trackingUrl !== undefined ? String(body.trackingUrl).trim().slice(0, 400) : "";
    push("carrier", carrier ?? null);
    push("tracking_no", trackingNo || null);
    push("tracking_url", trackingUrl || null);
    if (trackingNo && trackingNo !== current.trackingNo) {
      await addEvent(orderNo, "cargo", { status: "kargolandi", message: `${(carrier && CARRIERS[carrier]?.name) ?? "Kargo"} · ${trackingNo}`, actor: "admin" });
      if (body.status === undefined && !["kargolandi", "teslim-edildi"].includes(current.status)) push("status", "kargolandi");
    }
  }
  if (body.adminNote !== undefined) {
    push("admin_note", String(body.adminNote).slice(0, 2000));
    await addEvent(orderNo, "note", { message: String(body.adminNote).slice(0, 200), actor: "admin" });
  }
  if (sets.length) {
    push("updated_at", now());
    await client.execute({ sql: `UPDATE orders SET ${sets.join(", ")} WHERE order_no = ?${args.length + 1}`, args: [...args, orderNo] });
  }
  return { ok: true, order: (await getOrder(orderNo))! };
}
