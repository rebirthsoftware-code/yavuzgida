import { fail, guard, requireAdmin, json, readJson } from "@/server/http";
import { readContentState, writeConfig } from "@/server/content-store";
import { invalidateContent } from "@/server/content-admin";
import type { SiteConfig } from "@/lib/content";

export async function GET(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  return guard(async () => json({ status: "success", config: (await readContentState()).config }));
}

/** Kısmi güncelleme: yalnızca gönderilen bölümler değişir. */
export async function PUT(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  return guard(async () => {
    const body = await readJson<Partial<SiteConfig>>(req, 800_000);
    if (!body || typeof body !== "object") return fail("Geçersiz istek");
    const config = await writeConfig(body);
    invalidateContent();
    return json({ status: "success", config });
  });
}
