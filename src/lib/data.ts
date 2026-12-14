import "server-only";
import { createClient } from "./supabase/server";
import type { Opportunity } from "./categories";
import { addDays, AUTO_DELETE_DAYS, todayISO } from "./dates";

/** Ambil user yang login + semua info miliknya, lengkap dengan URL screenshot. */
export async function getUserAndItems() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { user: null, items: [] as Opportunity[] };

  // Bersih-bersih otomatis: info yang sudah ditutup lebih dari 30 hari dihapus beserta screenshot-nya
  const cutoff = addDays(todayISO(), -AUTO_DELETE_DAYS);
  const { data: expired } = await supabase
    .from("opportunities")
    .select("id, image_path")
    .lt("deadline", cutoff);
  if (expired?.length) {
    await supabase.from("opportunities").delete().in("id", expired.map((e) => e.id));
    const paths = expired.map((e) => e.image_path).filter((p): p is string => !!p);
    if (paths.length) await supabase.storage.from("screenshots").remove(paths);
  }

  const { data } = await supabase
    .from("opportunities")
    .select("*")
    .order("deadline", { ascending: true, nullsFirst: false });

  const items = (data ?? []) as Opportunity[];

  // Buat URL sementara (1 jam) untuk semua screenshot sekaligus
  const paths = items.map((i) => i.image_path).filter((p): p is string => !!p);
  if (paths.length) {
    const { data: signed } = await supabase.storage.from("screenshots").createSignedUrls(paths, 60 * 60);
    const map = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));
    for (const item of items) item.image_url = item.image_path ? (map.get(item.image_path) ?? null) : null;
  }

  return { user, items };
}

/** "iin.nafiah@gmail.com" → "Iin" */
export function nameFromEmail(email?: string | null) {
  const raw = (email ?? "").split("@")[0].split(/[._\-+\d]/)[0] || "kamu";
  return raw.charAt(0).toUpperCase() + raw.slice(1, 14);
}
