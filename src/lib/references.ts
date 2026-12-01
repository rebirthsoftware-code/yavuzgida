/**
 * Referanslar: Yavuz Gıda ile çalışan işletmeler (yalnızca gerçek ve izin alınmış işletmeler girilmelidir).
 * Gerçek liste ve logolar geldiğinde `logo` alanına /brand/refs/<dosya> eklenir; logo yoksa monogram gösterilir.
 */
export type Reference = { name: string; city: string; type: string; since?: number; logo?: string };

/** Gerçek referanslar yönetim panelinden (Ana Sayfa → Referanslar) eklenir; boşken bölüm gösterilmez. */
export const references: Reference[] = [];

export const referenceStats: { value: string; label: string }[] = [];
