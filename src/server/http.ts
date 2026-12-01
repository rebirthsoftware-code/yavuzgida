import { NextResponse } from "next/server";
import { rateLimit, verifyAdminSession } from "./security";
import { DbConnectionError, DbNotConfiguredError } from "./db";

const NO_STORE = { "Cache-Control": "no-store" };
export const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: NO_STORE });
export const fail = (reason: string, status = 400, headers: Record<string, string> = {}) => NextResponse.json({ status: "failed", reason }, { status, headers: { ...NO_STORE, ...headers } });

/** İstemci IP'si. Vercel'de x-forwarded-for platform tarafından yazılır (istemci sahteleyemez). */
export function clientIp(req: Request): string {
  return req.headers.get("x-real-ip")?.trim() || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
}

/** Yönetim parolası kullanılabilir mi (tanımlı ve yeterince uzun)? */
export function adminPasswordProblem(): string | null {
  const pw = process.env.ADMIN_PASSWORD ?? "";
  if (!pw) return "Yönetim paneli henüz etkin değil (ADMIN_PASSWORD tanımlı değil).";
  if (pw.length < 10) return "Yönetim parolası çok kısa: ADMIN_PASSWORD en az 10 karakter olmalı.";
  return null;
}

const bearer = (req: Request) => {
  const auth = req.headers.get("authorization") ?? "";
  return auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
};

/** İstek geçerli bir yönetim oturumu taşıyor mu? (Parolanın kendisi kabul edilmez; yalnızca girişte verilen süreli belirteç.) */
export function isAdmin(req: Request): boolean {
  if (adminPasswordProblem()) return false;
  const token = bearer(req);
  return token.length > 0 && verifyAdminSession(token);
}

/**
 * Yönetim uçları için kapı: yetkiliyse null, değilse 401 döner.
 * Geçersiz belirteçle yapılan denemeler IP başına sayılır (15 dakikada 30); aşılırsa 429.
 * Böylece parola / belirteç, giriş ucunun sınırı atlanarak başka uçlardan denenemez.
 */
export async function requireAdmin(req: Request): Promise<Response | null> {
  if (isAdmin(req)) return null;
  if (bearer(req)) {
    const hit = await rateLimit("admin-auth", clientIp(req), 30, 15 * 60);
    if (!hit.ok) return fail("Çok fazla deneme yapıldı. Lütfen biraz sonra tekrar deneyin.", 429, { "Retry-After": String(hit.retryAfter) });
  }
  return fail("Yetkisiz", 401);
}

/**
 * Oran sınırı: aşıldığında 429 yanıtı döner, aksi hâlde null.
 * @param limit pencere başına izin verilen istek  @param windowSec pencere (saniye)
 */
export async function limited(req: Request, bucket: string, limit: number, windowSec: number): Promise<Response | null> {
  const hit = await rateLimit(bucket, clientIp(req), limit, windowSec);
  if (hit.ok) return null;
  return fail("Çok fazla deneme yapıldı. Lütfen biraz sonra tekrar deneyin.", 429, { "Retry-After": String(hit.retryAfter) });
}

/** Gövdeyi boyut sınırıyla JSON olarak okur; geçersiz ya da büyükse null. */
export async function readJson<T = Record<string, unknown>>(req: Request, maxBytes = 100_000): Promise<T | null> {
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > maxBytes) return null;
  const text = await req.text().catch(() => "");
  if (!text || text.length > maxBytes) return null;
  try {
    const v = JSON.parse(text) as unknown;
    return v && typeof v === "object" ? (v as T) : null;
  } catch {
    return null;
  }
}

/** Kullanıcıya gösterilebilen, bilinçli fırlatılan hata. */
export class PublicError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

/** Beklenmeyen hataları kaydeder ve iç ayrıntı sızdırmadan genel bir yanıt döner. */
export async function guard(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof PublicError) return fail(err.message, err.status);
    if (err instanceof DbNotConfiguredError || err instanceof DbConnectionError) return fail(err.message, 503);
    // Next.js'in iç sinyalleri (dinamik işleme geçiş vb.) yutulmamalı
    if (typeof (err as { digest?: unknown } | null)?.digest === "string") throw err;
    console.error("[api]", err);
    return fail("İşlem şu anda yapılamıyor. Lütfen biraz sonra tekrar deneyin.", 500);
  }
}
