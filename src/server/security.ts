import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { db, dbConfigured } from "./db";

/** Sabit süreli metin karşılaştırması (parola / imza): uzunluk ve içerik zamanlamadan sızmaz. */
export function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a, "utf8").digest();
  const hb = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(ha, hb);
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // karışan karakterler (0/O, 1/I) yok
/** Kriptografik rastgele kod (sipariş / fiş numarası son eki). */
export function randomCode(length: number): string {
  let s = "";
  for (let i = 0; i < length; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return s;
}

/* ---------------------------- Yönetim oturumu ----------------------------- */

const SESSION_TTL_SEC = 12 * 60 * 60;
/** İmza anahtarı paroladan türetilir: parola değişince açık oturumların hepsi geçersiz olur. */
const sessionKey = () => createHash("sha256").update(`yavuz-admin-session-v1\u0000${process.env.ADMIN_PASSWORD ?? ""}`).digest();
const sign = (payload: string) => createHmac("sha256", sessionKey()).update(payload).digest("base64url");

/**
 * Giriş sonrası verilen süreli oturum belirteci (12 saat). Tarayıcı parolayı değil bunu saklar;
 * belirteç çalınsa bile paroladan türetilemez ve süresi dolunca kullanılamaz.
 */
export function issueAdminSession(): { token: string; expiresAt: number } {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
  const payload = `${expiresAt}.${randomBytes(9).toString("base64url")}`;
  return { token: `ys1.${payload}.${sign(payload)}`, expiresAt };
}

export function verifyAdminSession(token: string): boolean {
  if (!process.env.ADMIN_PASSWORD) return false;
  const m = /^ys1\.(\d{9,11})\.([A-Za-z0-9_-]{8,24})\.([A-Za-z0-9_-]{20,64})$/.exec(token);
  if (!m) return false;
  if (Number(m[1]) <= Math.floor(Date.now() / 1000)) return false;
  return safeEqual(sign(`${m[1]}.${m[2]}`), m[3]);
}

/* ------------------------------ Oran sınırı ------------------------------- */

type Hit = { ok: boolean; remaining: number; retryAfter: number };
const memory = new Map<string, { count: number; resetAt: number }>();

function memoryHit(key: string, limit: number, windowSec: number, nowSec: number): Hit {
  if (memory.size > 5000) for (const [k, v] of memory) if (v.resetAt <= nowSec) memory.delete(k);
  const cur = memory.get(key);
  const entry = !cur || cur.resetAt <= nowSec ? { count: 1, resetAt: nowSec + windowSec } : { count: cur.count + 1, resetAt: cur.resetAt };
  memory.set(key, entry);
  return { ok: entry.count <= limit, remaining: Math.max(0, limit - entry.count), retryAfter: Math.max(1, entry.resetAt - nowSec) };
}

/**
 * Sabit pencereli oran sınırı. Veritabanı varsa sayaç orada tutulur (sunucusuz ortamda tüm örnekler ortak görür);
 * yoksa ya da veritabanı hata verirse bellekte tutulur.
 * @param bucket sınırın adı (ör. "login")  @param id istemci kimliği (ör. IP)
 */
export async function rateLimit(bucket: string, id: string, limit: number, windowSec: number): Promise<Hit> {
  const nowSec = Math.floor(Date.now() / 1000);
  const key = `${bucket}:${createHash("sha256").update(id).digest("hex").slice(0, 32)}`;
  if (!dbConfigured()) return memoryHit(key, limit, windowSec, nowSec);
  try {
    const c = await db();
    const r = await c.execute({
      sql: `INSERT INTO rate_limits (key, count, reset_at) VALUES (?1, 1, ?2)
            ON CONFLICT(key) DO UPDATE SET
              count = CASE WHEN rate_limits.reset_at <= ?3 THEN 1 ELSE rate_limits.count + 1 END,
              reset_at = CASE WHEN rate_limits.reset_at <= ?3 THEN ?2 ELSE rate_limits.reset_at END
            RETURNING count, reset_at`,
      args: [key, nowSec + windowSec, nowSec],
    });
    const count = Number(r.rows[0]?.count ?? 1);
    const resetAt = Number(r.rows[0]?.reset_at ?? nowSec + windowSec);
    if (Math.random() < 0.02) void c.execute({ sql: "DELETE FROM rate_limits WHERE reset_at <= ?1", args: [nowSec] }).catch(() => {});
    return { ok: count <= limit, remaining: Math.max(0, limit - count), retryAfter: Math.max(1, resetAt - nowSec) };
  } catch {
    return memoryHit(key, limit, windowSec, nowSec);
  }
}

/** Canlı ortam mı (Vercel üretim dağıtımı)? */
export const isProduction = () => process.env.VERCEL_ENV === "production" || (process.env.NODE_ENV === "production" && !process.env.VERCEL_ENV && process.env.ALLOW_DEMO !== "1");
