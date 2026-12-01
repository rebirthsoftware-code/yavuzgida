import { createClient, type Client } from "@libsql/client";

/**
 * Sipariş veritabanı (libSQL / Turso — SQLite uyumlu).
 *  - Vercel'de: Turso entegrasyonu TURSO_DATABASE_URL ve TURSO_AUTH_TOKEN değişkenlerini verir.
 *  - Yerelde: DATABASE_URL=file:./data/yavuz.db (klasör otomatik oluşturulmaz; `mkdir data`).
 * Şema ilk istekte otomatik oluşturulur.
 */
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS orders (
    order_no TEXT PRIMARY KEY,
    merchant_oid TEXT UNIQUE NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    status TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    payment_status TEXT NOT NULL,
    paid_amount REAL,
    total REAL NOT NULL,
    subtotal REAL NOT NULL,
    shipping REAL NOT NULL,
    cod_fee REAL NOT NULL,
    customer_json TEXT NOT NULL,
    lines_json TEXT NOT NULL,
    phone_digits TEXT NOT NULL,
    email TEXT NOT NULL,
    carrier TEXT,
    tracking_no TEXT,
    tracking_url TEXT,
    admin_note TEXT,
    test_mode INTEGER NOT NULL DEFAULT 0,
    discount REAL NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)`,
  `CREATE TABLE IF NOT EXISTS order_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_no TEXT NOT NULL,
    at TEXT NOT NULL,
    type TEXT NOT NULL,
    status TEXT,
    message TEXT,
    actor TEXT NOT NULL DEFAULT 'system'
  )`,
  `CREATE INDEX IF NOT EXISTS idx_events_order ON order_events(order_no, id)`,
  `CREATE TABLE IF NOT EXISTS price_overrides (
    sku TEXT PRIMARY KEY,
    price REAL NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS panel_orders (
    ref TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    firm TEXT NOT NULL,
    name TEXT,
    phone TEXT NOT NULL,
    note TEXT,
    items_json TEXT NOT NULL,
    pdf_base64 TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS content_products (
    slug TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS rate_limits (
    key TEXT PRIMARY KEY,
    count INTEGER NOT NULL,
    reset_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS push_subscriptions (
    endpoint TEXT PRIMARY KEY,
    subscription_json TEXT NOT NULL,
    label TEXT,
    created_at TEXT NOT NULL
  )`,
];

declare global {
  var __yavuzDb: { client: Client; ready: Promise<void> } | undefined;
}

/**
 * Veritabanı bağlantı bilgileri. Vercel'in Turso entegrasyonu değişken adlarını sürüme ve seçilen ön eke göre
 * farklı verebildiği için (TURSO_DATABASE_URL, STORAGE_TURSO_DATABASE_URL, TURSO_CONNECTION_URL, LIBSQL_URL …)
 * ad yerine içeriğe de bakılır: değeri `libsql://` ile başlayan değişken adres, adı TURSO/LIBSQL + TOKEN içeren değişken anahtardır.
 */
function dbEnv(): { url?: string; authToken?: string; urlVar?: string; tokenVar?: string } {
  const env = process.env;
  const keys = Object.keys(env).filter((k) => env[k]?.trim());
  const isDbUrl = (v: string) => /^(libsql|wss?|https?):\/\/[^\s]*turso\.(io|tech)/i.test(v) || /^libsql:\/\//i.test(v) || /^file:/i.test(v);
  const urlVar =
    ["TURSO_DATABASE_URL", "DATABASE_URL"].find((k) => env[k]?.trim()) ??
    keys.find((k) => /(TURSO|LIBSQL)/i.test(k) && /URL$/i.test(k) && isDbUrl(env[k]!.trim())) ??
    keys.find((k) => /^libsql:\/\//i.test(env[k]!.trim()));
  const tokenVar = ["TURSO_AUTH_TOKEN"].find((k) => env[k]?.trim()) ?? keys.find((k) => /(TURSO|LIBSQL)/i.test(k) && /TOKEN$/i.test(k));
  return { url: urlVar ? env[urlVar]!.trim() : undefined, authToken: tokenVar ? env[tokenVar]!.trim() : undefined, urlVar, tokenVar };
}

/** Tanı için: veritabanıyla ilgili görünen ortam değişkenlerinin yalnızca ADLARI (değerleri asla dönmez). */
export function dbEnvNames(): { used: string[]; related: string[] } {
  const { urlVar, tokenVar } = dbEnv();
  const related = Object.keys(process.env).filter((k) => /(TURSO|LIBSQL|DATABASE)/i.test(k)).sort();
  return { used: [urlVar, tokenVar].filter((x): x is string => Boolean(x)), related };
}

export function dbConfigured(): boolean {
  return Boolean(dbEnv().url);
}

/** Veritabanı tanımlı ama bağlanılamıyor (adres ya da erişim anahtarı hatalı / süresi dolmuş). */
export class DbConnectionError extends Error {
  constructor() {
    super("Veritabanına bağlanılamadı. Vercel'deki TURSO_DATABASE_URL ve TURSO_AUTH_TOKEN değerlerini kontrol edip Redeploy yapın.");
  }
}

/** Veritabanı bağlı değilken fırlatılır; yönetim panelinde ne yapılacağını söyleyen mesajla gösterilir. */
export class DbNotConfiguredError extends Error {
  constructor() {
    super("Veritabanı henüz bağlı değil. Vercel → Storage → Turso ekleyin (TURSO_DATABASE_URL ve TURSO_AUTH_TOKEN), ardından Redeploy yapın.");
  }
}

export async function db(): Promise<Client> {
  if (!globalThis.__yavuzDb) {
    const { url, authToken } = dbEnv();
    if (!url) throw new DbNotConfiguredError();
    const client = createClient({ url, authToken });
    const ready = (async () => {
      for (const sql of SCHEMA) await client.execute(sql);
      // Eski tablolara sonradan eklenen sütunlar
      await client.execute("ALTER TABLE orders ADD COLUMN discount REAL NOT NULL DEFAULT 0").catch(() => {});
      await client.execute("ALTER TABLE panel_orders ADD COLUMN status TEXT NOT NULL DEFAULT 'yeni'").catch(() => {});
      await client.execute("ALTER TABLE panel_orders ADD COLUMN admin_note TEXT").catch(() => {});
      await client.execute("ALTER TABLE panel_orders ADD COLUMN updated_at TEXT").catch(() => {});
    })();
    globalThis.__yavuzDb = { client, ready };
  }
  try {
    await globalThis.__yavuzDb.ready;
  } catch (err) {
    // Bağlantı kurulamadıysa (yanlış adres / anahtar) hata önbellekte kalmasın; sonraki istek yeniden denesin
    globalThis.__yavuzDb = undefined;
    console.error("[db]", err);
    throw new DbConnectionError();
  }
  return globalThis.__yavuzDb.client;
}
