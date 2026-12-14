const TZ = "Asia/Jakarta";

/** Info yang sudah ditutup lebih lama dari ini akan dihapus otomatis. */
export const AUTO_DELETE_DAYS = 30;

/** Tanggal hari ini (WIB) dalam format YYYY-MM-DD */
export function todayISO(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function toUTC(iso: string) {
  return new Date(`${iso}T00:00:00Z`).getTime();
}

/** Sisa hari sampai deadline. Negatif = sudah lewat. null = tidak ada deadline */
export function daysLeft(deadline: string | null): number | null {
  if (!deadline) return null;
  return Math.round((toUTC(deadline) - toUTC(todayISO())) / 86_400_000);
}

export function formatDate(iso: string | null, withYear = true): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

export type Urgency = "lewat" | "hari-ini" | "mepet" | "dekat" | "santai" | "tanpa";

export function urgency(days: number | null): Urgency {
  if (days === null) return "tanpa";
  if (days < 0) return "lewat";
  if (days === 0) return "hari-ini";
  if (days <= 3) return "mepet";
  if (days <= 7) return "dekat";
  return "santai";
}

export function countdownLabel(days: number | null): string {
  if (days === null) return "Tanpa deadline";
  if (days < 0) return "Sudah ditutup";
  if (days === 0) return "Hari ini!";
  if (days === 1) return "Besok";
  return `Sisa ${days} hari`;
}

/** Validasi string tanggal YYYY-MM-DD */
export function cleanDate(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  return Number.isNaN(Date.parse(s)) ? null : s;
}

/** Tambah/kurangi hari dari tanggal YYYY-MM-DD */
export function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Nama hari singkat (Sen, Sel, ...) untuk tanggal YYYY-MM-DD */
export function dayShort(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", { weekday: "short", timeZone: "UTC" })
    .format(new Date(`${iso}T00:00:00Z`))
    .replace(".", "");
}

/** Tanggal (angka) dan bulan singkat untuk kotak tanggal */
export function dayMonth(iso: string): { day: string; month: string } {
  const d = new Date(`${iso}T00:00:00Z`);
  return {
    day: String(d.getUTCDate()),
    month: new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: "UTC" }).format(d).replace(".", ""),
  };
}
