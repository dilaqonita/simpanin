import "server-only";
import * as webpush from "web-push";
import { createAdminClient } from "./supabase/admin";

let configured = false;
function configure() {
  if (configured) return true;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return false;
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:halo@simpanin.app", pub, priv);
  configured = true;
  return true;
}

export type PushPayload = { title: string; body: string; url: string; tag?: string };

/** Kirim notifikasi ke semua perangkat milik user. Mengembalikan jumlah yang terkirim. */
export async function sendToUser(userId: string, payload: PushPayload): Promise<number> {
  if (!configure()) throw new Error("VAPID belum diisi di .env");
  const admin = createAdminClient();
  const { data: subs } = await admin.from("push_subscriptions").select("id, endpoint, p256dh, auth").eq("user_id", userId);

  let sent = 0;
  for (const s of subs ?? []) {
    try {
      await webpush.sendNotification(
        { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        JSON.stringify(payload),
        { TTL: 60 * 60 * 12, urgency: "high" },
      );
      sent++;
    } catch (err) {
      const code = (err as { statusCode?: number }).statusCode;
      // Langganan sudah tidak berlaku (aplikasi dihapus / izin dicabut)
      if (code === 404 || code === 410) await admin.from("push_subscriptions").delete().eq("id", s.id);
      else console.error("[push] gagal kirim", code, err);
    }
  }
  return sent;
}
