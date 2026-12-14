import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Klien dengan service role key: melewati RLS.
 * HANYA dipakai di server (upload gambar, cek token Shortcut).
 * Jangan pernah di-import dari komponen "use client".
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
