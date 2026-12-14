"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowUpRight,
  Banknote,
  BookOpenCheck,
  BriefcaseBusiness,
  CalendarClock,
  CalendarPlus,
  Check,
  Gift,
  GraduationCap,
  HandCoins,
  Hourglass,
  LoaderCircle,
  MapPin,
  Medal,
  PencilLine,
  Trash2,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import Maskot from "./Maskot";
import { CatIcon, FolderArt, Sparkle } from "./Decor";
import { deleteItem, saveItem, setStatus } from "@/app/actions";
import { CATEGORIES, MAIN_CATEGORIES, type CategoryKey, type Opportunity } from "@/lib/categories";
import { addDays, AUTO_DELETE_DAYS, daysLeft, formatDate } from "@/lib/dates";

/** Ikon untuk tiap jenis info khusus kategori. */
const FIELD_ICONS: Record<string, LucideIcon> = {
  biaya: Wallet,
  hadiah: Gift,
  peserta: Users,
  tingkat: Medal,
  jenjang: GraduationCap,
  benefit: HandCoins,
  syarat_ipk: BookOpenCheck,
  posisi: BriefcaseBusiness,
  lokasi: MapPin,
  durasi: Hourglass,
  digaji: Banknote,
};

type Props = {
  item: Opportunity;
  imageUrl: string | null;
  mode: "review" | "edit" | "manual";
};

function SaveButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary h-14 w-full text-base" disabled={pending}>
      {pending && <LoaderCircle className="size-5 animate-spin" />}
      {label}
    </button>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 ml-1 block text-[13px] font-bold">{label}</span>
      {children}
    </label>
  );
}

/** Stiker bulat berisi sisa hari. */
function DaysBadge({ deadline }: { deadline: string | null }) {
  const d = daysLeft(deadline);
  if (d === null || d < 0) return null;
  const urgent = d <= 3;
  return (
    <div
      className="absolute -right-4 -top-4 grid size-[88px] rotate-12 place-content-center rounded-full border-4 border-white text-center leading-none text-white shadow-[0_12px_22px_-10px_rgba(40,60,110,.55)]"
      style={{ background: urgent ? "linear-gradient(135deg,#FF9DBF,#E5598E)" : "linear-gradient(135deg, var(--m-a1), var(--m-a2))" }}
      aria-label={d === 0 ? "Tutup hari ini" : `${d} hari lagi`}
    >
      {d === 0 ? (
        <span className="text-[17px] font-extrabold">Hari ini</span>
      ) : (
        <>
          <span className="text-[28px] font-extrabold">{d}</span>
          <span className="text-[11px] font-bold">hari lagi</span>
        </>
      )}
    </div>
  );
}

export default function ItemForm({ item, imageUrl, mode }: Props) {
  const [category, setCategory] = useState<CategoryKey>(
    item.category === "lainnya" && mode === "manual" ? "lomba" : item.category,
  );
  const [daftar, setDaftar] = useState(item.status === "daftar");
  const [editing, setEditing] = useState(mode !== "edit");
  const [pending, startTransition] = useTransition();
  const c = CATEGORIES[category];
  const shown = CATEGORIES[item.category];
  const aiFailed = mode === "review" && item.title === "Belum terbaca";
  const closed = (daysLeft(item.deadline) ?? 0) < 0;

  const infoTiles = [
    { label: "Deadline", value: formatDate(item.deadline), tone: `${shown.bg} ${shown.ink}`, icon: CalendarClock },
    ...(item.start_date
      ? [{ label: "Mulai daftar", value: formatDate(item.start_date), tone: `${shown.bg} ${shown.ink}`, icon: CalendarPlus }]
      : []),
    ...shown.fields
      .filter((f) => item.details?.[f.key])
      .map((f) => ({
        label: f.label,
        value: item.details[f.key] as string,
        tone: `${shown.bg} ${shown.ink}`,
        icon: FIELD_ICONS[f.key] ?? CalendarClock,
      })),
  ];

  return (
    <div>
      <header className="flex items-center justify-between">
        <Link href="/" aria-label="Kembali ke beranda" className="icon-btn">
          <ArrowLeft className="size-5" strokeWidth={2.4} />
        </Link>
        <p className="text-[17px] font-semibold">{mode === "manual" ? "Info baru" : "Detail info"}</p>
        <button
          type="button"
          aria-label="Hapus info ini"
          disabled={pending}
          onClick={() => {
            if (confirm("Hapus info ini? Screenshot-nya juga ikut terhapus.")) startTransition(() => deleteItem(item.id));
          }}
          className="icon-btn"
        >
          <Trash2 className="size-[19px]" strokeWidth={2.2} />
        </button>
      </header>

      <div className="mt-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-14">
        {/* Kiri: poster dan ringkasan */}
        <section className="lg:sticky lg:top-6">
          {mode === "review" && (
            <div className="glass mb-6 flex items-center gap-3 rounded-[24px] p-3 pr-4">
              <Maskot size={56} mood={aiFailed ? "happy" : "wink"} className="shrink-0" />
              <p className="text-sm font-semibold">
                {aiFailed
                  ? "Uli belum bisa membaca gambar ini. Isi detailnya manual ya, screenshot-nya tetap tersimpan."
                  : "Uli sudah mengisi detailnya. Cek dulu, betulkan kalau ada yang salah, lalu simpan."}
              </p>
            </div>
          )}

          {mode !== "manual" && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 24, rotate: -6 }}
                animate={{ opacity: 1, y: 0, rotate: -2 }}
                transition={{ type: "spring", stiffness: 200, damping: 16 }}
                className="relative mx-auto w-[250px] lg:w-[320px]"
              >
                {imageUrl ? (
                  <a href={imageUrl} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-[28px] border-[6px] border-white bg-white shadow-[0_22px_40px_-22px_rgba(40,60,110,.55)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageUrl} alt={`Poster ${item.title}`} className={`aspect-[5/6] w-full object-cover object-top ${closed ? "grayscale" : ""}`} />
                  </a>
                ) : (
                  <div className={`grid aspect-[5/6] place-items-center rounded-[28px] border-[6px] border-white ${shown.bg} ${closed ? "grayscale" : ""}`}>
                    <FolderArt kind={item.category} className="!w-[60%]" />
                  </div>
                )}
                <DaysBadge deadline={item.deadline} />
              </motion.div>

              {closed && item.deadline && (
                <div className="mt-6 rounded-[22px] bg-ink/90 px-4 py-3 text-center text-white backdrop-blur">
                  <p className="text-lg font-bold">Pendaftaran sudah ditutup</p>
                  <p className="mt-0.5 text-[13px] font-medium text-white/75">
                    Info ini dihapus otomatis tanggal {formatDate(addDays(item.deadline, AUTO_DELETE_DAYS + 1))} supaya nggak numpuk.
                  </p>
                </div>
              )}

              <div className="mt-7">
                <span className={`chip ${shown.bg} ${shown.ink}`}>
                  <CatIcon kind={item.category} className="size-4" /> {shown.label}
                </span>
                <h1 className="mt-3 font-serif text-[30px] font-medium leading-[1.1] lg:text-[42px]">
                  {aiFailed ? "Belum terbaca" : item.title || "Tanpa judul"}
                </h1>
                {(item.summary || item.organizer) && (
                  <p className="mt-2 font-medium text-muted">{item.summary ?? `Dari ${item.organizer}`}</p>
                )}

                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  {infoTiles.map((t) => (
                    <div key={t.label} className="glass flex items-center gap-2.5 rounded-[20px] p-3">
                      <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${t.tone}`}>
                        <t.icon className="size-[18px]" strokeWidth={2.2} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11px] font-semibold text-muted">{t.label}</span>
                        <span className="block truncate text-sm font-bold">{t.value}</span>
                      </span>
                    </div>
                  ))}
                </div>

                {mode === "edit" && (
                  <div className="mt-5 flex gap-2.5">
                    <button
                      type="button"
                      disabled={pending}
                      aria-pressed={daftar}
                      onClick={() => {
                        const next = !daftar;
                        setDaftar(next);
                        startTransition(() => setStatus(item.id, next ? "daftar" : "disimpan"));
                      }}
                      className={`btn h-14 ${daftar ? "bg-ok-soft text-ok" : "btn-outline"}`}
                    >
                      {daftar && <Check className="size-4" strokeWidth={3} />}
                      Sudah daftar
                    </button>
                    {item.link && !closed ? (
                      <a href={item.link} target="_blank" rel="noreferrer" className="btn btn-primary h-14 flex-1">
                        Daftar sekarang <ArrowUpRight className="size-[18px]" strokeWidth={2.6} />
                      </a>
                    ) : (
                      <button type="button" onClick={() => setEditing(true)} className="btn btn-outline h-14 flex-1 lg:hidden">
                        <PencilLine className="size-4" /> Ubah detail
                      </button>
                    )}
                  </div>
                )}
                {mode === "edit" && item.link && !closed && !editing && (
                  <button type="button" onClick={() => setEditing(true)} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-ink underline underline-offset-4 lg:hidden">
                    <PencilLine className="size-4" /> Ubah detail
                  </button>
                )}
              </div>
            </>
          )}

          {mode === "manual" && (
            <div className="flex items-end justify-between">
              <div>
                <h1 className="font-serif text-[38px] font-medium leading-tight lg:text-[52px]">Isi info manual</h1>
                <p className="mt-2 font-medium text-muted">Untuk info yang tidak punya poster.</p>
                <p className="mt-1 -rotate-2 font-hand text-[21px] text-(--m-deep)">tetap Uli ingetin deadlinenya ♡</p>
              </div>
              <span className="relative shrink-0">
                <Sparkle className="absolute -left-3 top-3 size-3" />
                <Maskot size={100} />
              </span>
            </div>
          )}
        </section>

        {/* Kanan: form */}
        <form
          action={saveItem.bind(null, item.id)}
          className={`glass mt-8 space-y-4 rounded-[30px] p-5 lg:mt-0 lg:block lg:p-7 ${editing ? "block" : "hidden"}`}
        >
          <h2 className="text-[20px] font-bold">{mode === "edit" ? "Ubah detail" : "Cek detailnya"}</h2>

          <div>
            <span className="mb-2 ml-1 block text-[13px] font-bold">Masuk folder</span>
            <div className="grid grid-cols-3 gap-2">
              {MAIN_CATEGORIES.map((key) => {
                const k = CATEGORIES[key];
                const active = key === category;
                return (
                  <button
                    type="button"
                    key={key}
                    aria-pressed={active}
                    onClick={() => setCategory(key)}
                    className={`flex flex-col items-center gap-1 rounded-[18px] border-2 px-2 pb-2.5 pt-3 text-[13px] font-bold transition ${active ? `${k.bg} border-(--m-a2)` : "border-white bg-white/70 text-muted"}`}
                  >
                    <FolderArt kind={key} className="!w-12" />
                    {k.label}
                  </button>
                );
              })}
            </div>
            <input type="hidden" name="category" value={category} />
          </div>

          <Field label="Judul">
            <input className="input" name="title" defaultValue={aiFailed ? "" : item.title} placeholder="Nama lomba, beasiswa, atau posisi magang" required />
          </Field>
          <Field label="Penyelenggara">
            <input className="input" name="organizer" defaultValue={item.organizer ?? ""} placeholder="Kampus, perusahaan, atau instansi" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Mulai daftar">
              <input className="input" type="date" name="start_date" defaultValue={item.start_date ?? ""} />
            </Field>
            <Field label="Deadline">
              <input className="input" type="date" name="deadline" defaultValue={item.deadline ?? ""} />
            </Field>
          </div>
          <Field label="Link pendaftaran">
            <input className="input" type="text" inputMode="url" name="link" defaultValue={item.link ?? ""} placeholder="https://" />
          </Field>

          {c.fields.length > 0 && (
            <div className={`space-y-3 rounded-[22px] p-4 ${c.bg}`}>
              <p className={`text-[13px] font-bold ${c.ink}`}>Khusus {c.label.toLowerCase()}</p>
              {c.fields.map((f) => (
                <Field key={`${category}-${f.key}`} label={f.label}>
                  <input className="input !bg-white" name={`d_${f.key}`} defaultValue={item.details?.[f.key] ?? ""} placeholder={f.placeholder} />
                </Field>
              ))}
            </div>
          )}

          <Field label="Catatan">
            <textarea className="input min-h-24" name="notes" defaultValue={item.notes ?? ""} placeholder="Berkas yang perlu disiapkan, teman setim, dan lainnya" />
          </Field>

          <SaveButton label={mode === "edit" ? "Simpan perubahan" : "Simpan ke folder"} />
        </form>
      </div>
    </div>
  );
}
