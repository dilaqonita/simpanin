import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendToUser } from "@/lib/push";

/** Kirim notifikasi percobaan ke diri sendiri. */
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Belum login" }, { status: 401 });
  try {
    const sent = await sendToUser(user.id, {
      title: "Simpanin",
      body: "Notifikasi sudah nyala! Uli akan mengingatkan H-5, H-3, dan H-1 sebelum deadline.",
      url: "/",
      tag: "tes",
    });
    return NextResponse.json({ sent });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Gagal" }, { status: 500 });
  }
}
