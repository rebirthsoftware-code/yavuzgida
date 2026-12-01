/**
 * JSON-LD içeriğini <script> içine güvenle yazmak için: "<", ">" ve "&" kaçışlanır;
 * böylece ürün adı / açıklaması gibi yönetimden girilen metinler `</script>` ile betik enjekte edemez.
 */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
