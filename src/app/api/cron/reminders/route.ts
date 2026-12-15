import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendToUser } from "@/lib/push";
import { addDays, formatDate, todayISO } from "@/lib/dates";
import { CATEGORIES, type CategoryKey } from "@/lib/categories";
import { cleanupExpired } from "@/lib/data";

export const maxDuration = 60;

const DAYS = [5, 3, 1];

function message(days: number, title: string, deadline: string, category: CategoryKey) {
  const label = CATEGORIES[category]?.label.toLowerCase() ?? "info";
  if (days === 1) return { title: `Besok tutup: ${title}`, body: `Pendaftaran ${label} ini tutup ${formatDate(deadline)}. Yuk daftar sekarang!` };
  if (days === 3) return { title: `3 hari lagi: ${title}`, body: `Tutup ${formatDate(deadline)}. Siapkan berkasnya dari sekarang ya.` };
  return { title: `5 hari lagi: ${title}`, body: `Pendaftaran ${label} ini tutup ${formatDate(deadline)}. Jangan sampai kelewat!` };
}

/**
 * Dipanggil otomatis tiap pagi oleh Vercel Cron (lihat vercel.json).
 * Mengirim pengingat H-5, H-3, H-1 untuk info yang belum didaftar.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 401 });
  }

  const admin = createAdminClient();
  const today = todayISO();
  let sent = 0;

  for (const days of DAYS) {
    const target = addDays(today, days);
    const { data: items } = await admin
      .from("opportunities")
      .select("id, user_id, title, deadline, category")
      .eq("deadline", target)
      .eq("status", "disimpan")
      .eq("reviewed", true);

    for (const it of items ?? []) {
      const { data: already } = await admin
        .from("reminder_log")
        .select("opportunity_id")
        .eq("opportunity_id", it.id)
        .eq("days_before", days)
        .maybeSingle();
      if (already) continue;

      const msg = message(days, it.title, it.deadline, it.category);
      try {
        const n = await sendToUser(it.user_id, { ...msg, url: `/item/${it.id}`, tag: `${it.id}-${days}` });
        if (n > 0) sent += n;
        await admin.from("reminder_log").insert({ opportunity_id: it.id, days_before: days });
      } catch (e) {
        console.error("[cron] gagal", e);
      }
    }
  }

  // Sekalian hapus info yang sudah ditutup lebih dari 30 hari (semua pengguna)
  const deleted = await cleanupExpired().catch(() => 0);

  return NextResponse.json({ ok: true, sent, deleted });
}
