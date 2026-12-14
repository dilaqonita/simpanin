import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { extractFromImage, type Extraction } from "@/lib/gemini";
import { hashToken } from "@/lib/token";
import { CATEGORIES } from "@/lib/categories";
import { formatDate } from "@/lib/dates";

export const maxDuration = 60;

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB

/** Siapa pengirimnya? Dari cookie login (web) atau token pribadi (Shortcut iPhone). */
async function resolveUserId(req: NextRequest): Promise<string | null> {
  const auth = req.headers.get("authorization");
  if (auth?.toLowerCase().startsWith("bearer ")) {
    const token = auth.slice(7).trim();
    if (!token) return null;
    const admin = createAdminClient();
    const { data } = await admin
      .from("api_tokens")
      .select("user_id")
      .eq("token_hash", hashToken(token))
      .maybeSingle();
    return data?.user_id ?? null;
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

/** Kenali jenis gambar dari isi file (aplikasi otomasi kadang mengirim jenis yang salah). */
function sniffImage(bytes: ArrayBuffer, fallback: string): string {
  const b = new Uint8Array(bytes.slice(0, 12));
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8) return "image/jpeg";
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57) return "image/webp";
  return fallback;
}

function json(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status });
}

export async function POST(req: NextRequest) {
  // ?auto=1 dipakai Shortcut iPhone & otomasi Android:
  // screenshot yang bukan info lomba/beasiswa/magang tidak disimpan.
  const auto = req.nextUrl.searchParams.get("auto") === "1";
  // ?quick=1 (dan mode otomatis): kalau AI yakin, langsung masuk folder tanpa dicek dulu
  const quick = auto || req.nextUrl.searchParams.get("quick") === "1";
  const userId = await resolveUserId(req);
  if (!userId) {
    return json(401, { error: "Belum login atau token salah.", message: "Gagal: token salah" });
  }

  // Terima gambar dari form-data (web & Shortcut) atau body mentah (Shortcut "File")
  let bytes: ArrayBuffer;
  let mime: string;
  const contentType = req.headers.get("content-type") ?? "";

  try {
    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("image");
      if (!(file instanceof Blob)) {
        return json(400, { error: "Gambar tidak ditemukan (field 'image').", message: "Gagal: tidak ada gambar" });
      }
      bytes = await file.arrayBuffer();
      mime = file.type || "image/jpeg";
    } else {
      bytes = await req.arrayBuffer();
      mime = contentType.split(";")[0] || "image/jpeg";
    }
  } catch {
    return json(400, { error: "Gagal membaca upload.", message: "Gagal membaca gambar" });
  }

  mime = sniffImage(bytes, mime);
  if (!mime.startsWith("image/")) {
    return json(400, { error: "File harus berupa gambar.", message: "Gagal: bukan gambar" });
  }
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_BYTES) {
    return json(413, { error: "Ukuran gambar maksimal 8 MB.", message: "Gagal: gambar terlalu besar" });
  }

  const admin = createAdminClient();

  // 1) Simpan gambar
  const ext = mime.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const upload = await admin.storage
    .from("screenshots")
    .upload(path, bytes, { contentType: mime, upsert: false });
  if (upload.error) {
    console.error("[scan] upload gagal", upload.error);
    return json(500, { error: "Gagal menyimpan gambar.", message: "Gagal menyimpan gambar" });
  }

  // 2) Baca dengan AI (kalau gagal, tetap simpan supaya bisa diisi manual)
  let data: Extraction | null = null;
  let aiError: string | null = null;
  try {
    data = await extractFromImage(Buffer.from(bytes).toString("base64"), mime);
  } catch (err) {
    aiError = err instanceof Error ? err.message : "AI gagal";
  }

  // Mode otomatis: buang yang bukan info
  if (auto && (aiError || !data || data.category === "lainnya")) {
    await admin.storage.from("screenshots").remove([path]);
    return json(200, {
      skipped: true,
      message: aiError
        ? "Belum bisa dibaca, coba kirim lewat aplikasi."
        : "Bukan info lomba, beasiswa, atau magang. Tidak disimpan.",
    });
  }

  // 3) Simpan baris baru. Yakin = kategori jelas + ada judul + ada deadline.
  const confident = !!data && data.category !== "lainnya" && !!data.title && !!data.deadline;
  const { data: row, error } = await admin
    .from("opportunities")
    .insert({
      user_id: userId,
      category: data?.category ?? "lainnya",
      title: data?.title ?? "Belum terbaca",
      organizer: data?.organizer ?? null,
      start_date: data?.start_date ?? null,
      deadline: data?.deadline ?? null,
      link: data?.link ?? null,
      summary: data?.summary ?? null,
      details: data?.details ?? {},
      image_path: path,
      reviewed: quick && confident,
    })
    .select("id, category, title, deadline, reviewed")
    .single();

  if (error || !row) {
    console.error("[scan] insert gagal", error);
    return json(500, { error: "Gagal menyimpan data.", message: "Gagal menyimpan data" });
  }

  const label = CATEGORIES[row.category as keyof typeof CATEGORIES]?.label ?? "Info";
  const message = aiError
    ? "Tersimpan, tapi AI belum bisa membaca. Isi manual di Simpanin ya."
    : `Tersimpan di ${label}: ${row.title}${row.deadline ? ` (deadline ${formatDate(row.deadline)})` : ""}`;

  return json(200, {
    id: row.id,
    category: row.category,
    title: row.title,
    deadline: row.deadline,
    reviewed: row.reviewed,
    aiError,
    message,
  });
}
