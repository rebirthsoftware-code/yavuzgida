import { getCatalog } from "@/lib/catalog";

/**
 * Yayınlanan hafif ürün dizini (arama ve liste filtreleri için; yönetim değişikliklerini içerir).
 * `?scope=panel`: anlaşmalı müşteri paneli dizini (yalnızca panele özel ürünler dâhil); varsayılan mağaza dizinidir.
 */
export async function GET(req: Request) {
  const scope = new URL(req.url).searchParams.get("scope") === "panel" ? "panel" : "shop";
  const { index } = await getCatalog(scope);
  return Response.json({ status: "success", index }, { headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=600" } });
}
