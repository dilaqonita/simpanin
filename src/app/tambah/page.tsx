import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, PenLine, ScanLine } from "lucide-react";
import UploadZone from "@/components/UploadZone";
import { CatIcon, IcLaptop, IcPhone } from "@/components/Decor";
import { CATEGORIES, type CategoryKey } from "@/lib/categories";
import { createManual } from "@/app/actions";

export const metadata = { title: "Tambah info — Simpanin" };

const TIPS = [
  { icon: <IcPhone className="size-8" />, title: "Android", text: "Bagikan dari pratinjau screenshot" },
  { icon: <IcPhone className="size-8" />, title: "iPhone", text: "Ketuk belakang HP 3x" },
  { icon: <IcLaptop className="size-8" />, title: "Laptop", text: "Tempel pakai Ctrl+V" },
];

const KINDS: CategoryKey[] = ["lomba", "beasiswa", "magang", "lainnya"];

export default function TambahPage() {
  return (
    <main className="safe-top mx-auto max-w-6xl px-5 pb-16 lg:px-10">
      <header className="flex items-center">
        <Link href="/" aria-label="Kembali ke beranda" className="icon-btn">
          <ArrowLeft className="size-5" strokeWidth={2.2} />
        </Link>
        <div className="flex-1 pr-[46px] text-center leading-tight">
          <h1 className="text-[19px] font-semibold">Tambah info</h1>
          <p className="text-[13px] font-medium text-muted">Lomba, beasiswa, atau magang</p>
        </div>
      </header>

      <div className="glass mx-auto mt-5 flex w-fit gap-1 rounded-full p-1.5">
        <span
          className="flex items-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-semibold text-white shadow-[0_8px_16px_-10px_var(--m-shadow)]"
          style={{ background: "linear-gradient(135deg, var(--m-a1), var(--m-a2))" }}
        >
          <ScanLine className="size-[18px]" /> Scan
        </span>
        <form action={createManual}>
          <button className="flex items-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-semibold">
            <PenLine className="size-[18px]" /> Isi manual
          </button>
        </form>
      </div>

      <div className="mx-auto mt-4 max-w-xl lg:max-w-none lg:grid lg:grid-cols-[1.25fr_1fr] lg:items-start lg:gap-8">
        <Suspense>
          <UploadZone />
        </Suspense>

        <div className="mt-3 space-y-3 lg:mt-0">
          <div className="grid grid-cols-4 gap-2">
            {KINDS.map((k) => (
              <div key={k} className="glass flex flex-col items-center rounded-[20px] py-3">
                <CatIcon kind={k} className="size-6" />
                <p className="mt-1.5 text-[12.5px] font-bold">{CATEGORIES[k].label}</p>
              </div>
            ))}
          </div>
          <div className="glass rounded-[24px] p-4">
            <p className="text-[15px] font-bold">Cara cepat kirim screenshot</p>
            <div className="mt-3 grid grid-cols-3 gap-2 lg:grid-cols-1">
              {TIPS.map((t) => (
                <div key={t.title} className="flex flex-col items-center gap-1 text-center lg:flex-row lg:gap-3 lg:text-left">
                  {t.icon}
                  <span className="leading-tight">
                    <span className="block text-[13.5px] font-bold">{t.title}</span>
                    <span className="text-[11.5px] font-medium text-muted lg:text-[13px]">{t.text}</span>
                  </span>
                </div>
              ))}
            </div>
            <Link href="/pengaturan" className="mt-3 block text-center text-[13px] font-bold text-(--m-deep) underline underline-offset-4 lg:text-left">
              Lihat panduan lengkap
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
