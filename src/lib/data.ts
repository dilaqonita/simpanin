import "server-only";
import { after } from "next/server";
import { createClient } from "./supabase/server";
import { createAdminClient } from "./supabase/admin";
import type { Opportunity } from "./categories";
import { addDays, AUTO_DELETE_DAYS, todayISO } from "./dates";

export type SessionUser = {
  id: string;
  email: string | null;
  user_metadata: Record<string, unknown>;
};

/**
 * User yang sedang login, dibaca dari token di cookie.
 * getClaims() memeriksa tanda tangan token tanpa harus bolak-balik ke server Supabase,
 * jadi jauh lebih cepat daripada getUser().
 */
export async function getSessionUser(supabase?: Awaited<ReturnType<typeof createClient>>): Promise<SessionUser | null> {
  const client = supabase ?? (await createClient());
  const { data } = await client.auth.getClaims();
  const c = data?.claims;
  if (!c?.sub) return null;
  return {
    id: c.sub,
    email: typeof c.email === "string" ? c.email : null,
    user_metadata: (c.user_metadata as Record<string, unknown>) ?? {},
  };
}

/** Hapus info yang sudah ditutup lebih dari 30 hari beserta screenshot-nya. */
export async function cleanupExpired(userId?: string) {
  const admin = createAdminClient();
  const cutoff = addDays(todayISO(), -AUTO_DELETE_DAYS);
  let q = admin.from("opportunities").select("id, image_path").lt("deadline", cutoff);
  if (userId) q = q.eq("user_id", userId);
  const { data: expired } = await q;
  if (!expired?.length) return 0;
  await admin.from("opportunities").delete().in("id", expired.map((e) => e.id));
  const paths = expired.map((e) => e.image_path).filter((p): p is string => !!p);
  if (paths.length) await admin.storage.from("screenshots").remove(paths);
  return expired.length;
}

/** Ambil user yang login + semua info miliknya, lengkap dengan URL screenshot. */
export async function getUserAndItems() {
  const supabase = await createClient();
  const user = await getSessionUser(supabase);
  if (!user) return { user: null, items: [] as Opportunity[] };

  // Bersih-bersih dikerjakan SETELAH halaman terkirim, jadi tidak memperlambat
  after(async () => {
    try {
      await cleanupExpired(user.id);
    } catch {}
  });

  const { data } = await supabase.from("opportunities").select("*").order("deadline", { ascending: true, nullsFirst: false });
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
