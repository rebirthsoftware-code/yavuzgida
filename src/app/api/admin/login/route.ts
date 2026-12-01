import { adminPasswordProblem, fail, guard, json, limited, readJson } from "@/server/http";
import { issueAdminSession, safeEqual } from "@/server/security";

/** Yönetim girişi: IP başına 15 dakikada 8 deneme. */
export async function POST(req: Request) {
  return guard(async () => {
    const blocked = await limited(req, "login", 8, 15 * 60);
    if (blocked) return blocked;
    const problem = adminPasswordProblem();
    if (problem) return fail(problem, 503);
    const body = await readJson<{ password?: unknown }>(req, 2_000);
    const password = typeof body?.password === "string" ? body.password : "";
    if (!password || !safeEqual(password, process.env.ADMIN_PASSWORD!)) return fail("Şifre hatalı", 401);
    // Tarayıcıya parola yerine 12 saat geçerli oturum belirteci verilir
    return json({ status: "success", ...issueAdminSession() });
  });
}
