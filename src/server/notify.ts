/** Yeni fiş bildirimini isteğe bağlı webhook'a (NOTIFY_WEBHOOK) iletir; hata olursa sessizce geçer. */
export async function notify(subject: string, message: string) {
  const hook = process.env.NOTIFY_WEBHOOK;
  if (!hook) return;
  await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ subject, message }) }).catch(() => {});
}
