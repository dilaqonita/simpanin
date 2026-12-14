import "server-only";
import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { cleanDate, todayISO } from "./dates";
import type { CategoryKey } from "./categories";

export type Extraction = {
  category: CategoryKey;
  title: string;
  organizer: string | null;
  start_date: string | null;
  deadline: string | null;
  link: string | null;
  summary: string | null;
  details: Record<string, string | null>;
};

const str = (description: string): Schema => ({ type: Type.STRING, nullable: true, description });

const schema: Schema = {
  type: Type.OBJECT,
  properties: {
    category: {
      type: Type.STRING,
      enum: ["lomba", "beasiswa", "magang", "lainnya"],
      description: "Jenis info pada gambar",
    },
    title: { type: Type.STRING, description: "Nama acara / program, singkat dan jelas" },
    organizer: str("Penyelenggara / perusahaan / instansi"),
    start_date: str("Tanggal pendaftaran dibuka, format YYYY-MM-DD"),
    deadline: str("Batas akhir pendaftaran, format YYYY-MM-DD"),
    link: str("URL pendaftaran atau info, lengkap dengan https://"),
    summary: str("Ringkasan 1-2 kalimat bahasa Indonesia santai"),
    details: {
      type: Type.OBJECT,
      properties: {
        biaya: str("Lomba: biaya pendaftaran"),
        hadiah: str("Lomba: hadiah"),
        peserta: str("Lomba: individu atau tim"),
        tingkat: str("Lomba: tingkat (nasional, internasional, dll)"),
        jenjang: str("Beasiswa: jenjang pendidikan yang boleh daftar"),
        benefit: str("Beasiswa: benefit / nominal"),
        syarat_ipk: str("Beasiswa: syarat IPK"),
        posisi: str("Magang: posisi"),
        lokasi: str("Magang: lokasi atau remote"),
        durasi: str("Magang: durasi"),
        digaji: str("Magang: paid atau unpaid"),
      },
    },
  },
  required: ["category", "title"],
};

function prompt() {
  return `Kamu membaca screenshot berisi info peluang untuk mahasiswa Indonesia.
Hari ini tanggal ${todayISO()} (WIB).

Tugas:
1. Tentukan kategori: "lomba" (kompetisi), "beasiswa", "magang" (internship/lowongan kerja).
   Pakai "lainnya" kalau gambar BUKAN pengumuman peluang, misalnya chat, struk, meme, foto biasa, atau tampilan aplikasi lain.
2. Ambil informasi penting sesuai skema. Isi HANYA dari yang tertulis di gambar.
3. Kalau tahun tidak disebut, pakai tahun terdekat yang masih akan datang.
4. Kalau ada rentang pendaftaran, start_date = tanggal buka, deadline = tanggal tutup.
5. Field yang tidak ada di gambar isi null. Jangan mengarang.
6. Isi details hanya untuk field yang sesuai kategori.`;
}

function getModels(): string[] {
  const primary = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  return [primary, "gemini-3.1-flash-lite"].filter((m, i, a) => a.indexOf(m) === i);
}

function normalize(raw: Record<string, unknown>): Extraction {
  const cats: CategoryKey[] = ["lomba", "beasiswa", "magang", "lainnya"];
  const category = cats.includes(raw.category as CategoryKey)
    ? (raw.category as CategoryKey)
    : "lainnya";

  const s = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

  let link = s(raw.link);
  if (link && !/^https?:\/\//i.test(link)) link = `https://${link}`;

  const details: Record<string, string | null> = {};
  if (raw.details && typeof raw.details === "object") {
    for (const [k, v] of Object.entries(raw.details as Record<string, unknown>)) {
      const val = s(v);
      if (val) details[k] = val;
    }
  }

  return {
    category,
    title: s(raw.title) ?? "Info tanpa judul",
    organizer: s(raw.organizer),
    start_date: cleanDate(raw.start_date),
    deadline: cleanDate(raw.deadline),
    link,
    summary: s(raw.summary),
    details,
  };
}

/** Kirim gambar ke Gemini dan kembalikan data terstruktur. Lempar error kalau gagal. */
export async function extractFromImage(base64: string, mimeType: string): Promise<Extraction> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY belum diisi");

  const ai = new GoogleGenAI({ apiKey });
  let lastError: unknown;

  for (const model of getModels()) {
    try {
      const res = await ai.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [{ inlineData: { mimeType, data: base64 } }, { text: prompt() }],
          },
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: schema,
          temperature: 0.1,
        },
      });
      const text = res.text;
      if (!text) throw new Error("Jawaban AI kosong");
      return normalize(JSON.parse(text));
    } catch (err) {
      lastError = err;
      console.error(`[gemini] model ${model} gagal:`, err);
    }
  }
  throw lastError instanceof Error ? lastError : new Error("AI gagal membaca gambar");
}
