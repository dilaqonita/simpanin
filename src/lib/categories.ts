export type CategoryKey = "lomba" | "beasiswa" | "magang" | "lainnya";
export type Status = "disimpan" | "daftar";

export type Opportunity = {
  id: string;
  category: CategoryKey;
  title: string;
  organizer: string | null;
  start_date: string | null;
  deadline: string | null;
  link: string | null;
  summary: string | null;
  notes: string | null;
  details: Record<string, string | null>;
  image_path: string | null;
  status: Status;
  reviewed: boolean;
  created_at: string;
  /** URL sementara untuk menampilkan screenshot (diisi server) */
  image_url?: string | null;
};

type Field = { key: string; label: string; placeholder?: string };

type CategoryInfo = {
  label: string;
  /** kelas Tailwind: latar lembut kategori */
  bg: string;
  /** kelas Tailwind: teks di atas latar lembut */
  ink: string;
  /** warna map folder (depan dan belakang) */
  front: string;
  back: string;
  fields: Field[];
};

/**
 * Satu tempat untuk mengatur kategori. Kalau nanti mau tambah folder baru,
 * cukup tambah di sini (dan di skema Gemini + constraint SQL).
 * Ikon tiap kategori ada di components/Decor.tsx (CAT_ICONS).
 */
export const CATEGORIES: Record<CategoryKey, CategoryInfo> = {
  lomba: {
    label: "Lomba",
    bg: "bg-lomba-soft",
    ink: "text-lomba-ink",
    front: "#F7C64F",
    back: "#E5A92A",
    fields: [
      { key: "biaya", label: "Biaya pendaftaran", placeholder: "Gratis / Rp50.000" },
      { key: "hadiah", label: "Hadiah", placeholder: "Total Rp10 juta" },
      { key: "peserta", label: "Individu / tim", placeholder: "Tim 3 orang" },
      { key: "tingkat", label: "Tingkat", placeholder: "Nasional" },
    ],
  },
  beasiswa: {
    label: "Beasiswa",
    bg: "bg-beasiswa-soft",
    ink: "text-beasiswa-ink",
    front: "#A68CF7",
    back: "#8467E6",
    fields: [
      { key: "jenjang", label: "Jenjang", placeholder: "D3, D4, S1" },
      { key: "benefit", label: "Benefit", placeholder: "Rp5 juta/semester" },
      { key: "syarat_ipk", label: "Syarat IPK", placeholder: "Min. 3,00 / tidak ada" },
    ],
  },
  magang: {
    label: "Magang",
    bg: "bg-magang-soft",
    ink: "text-magang-ink",
    front: "#79B4F5",
    back: "#5694E2",
    fields: [
      { key: "posisi", label: "Posisi", placeholder: "UI/UX Designer Intern" },
      { key: "lokasi", label: "Lokasi", placeholder: "Jakarta / Remote" },
      { key: "durasi", label: "Durasi", placeholder: "3 bulan" },
      { key: "digaji", label: "Digaji?", placeholder: "Paid / Unpaid" },
    ],
  },
  lainnya: {
    label: "Lainnya",
    bg: "bg-lainnya-soft",
    ink: "text-lainnya-ink",
    front: "#F59DBE",
    back: "#E57AA4",
    fields: [],
  },
};

export const MAIN_CATEGORIES: CategoryKey[] = ["lomba", "beasiswa", "magang"];
