"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, ChevronRight, Clock3, Plus, Search } from "lucide-react";
import Maskot from "./Maskot";
import ItemCard from "./ItemCard";
import BottomNav from "./BottomNav";
import { FolderArt, IcCalendar, IcClock, IcFolder, IcShots, Scene } from "./Decor";
import { CATEGORIES, MAIN_CATEGORIES, type Opportunity } from "@/lib/categories";
import { countdownLabel, daysLeft } from "@/lib/dates";
import { createClient } from "@/lib/supabase/client";

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Jakarta" }).format(new Date()));
  if (h < 11) return "Selamat pagi,";
  if (h < 15) return "Selamat siang,";
  if (h < 18) return "Selamat sore,";
  return "Selamat malam,";
}

/** Beranda: ilustrasi + ringkasan, folder, dan info yang segera ditutup. */
export default function Board({ name, needsName = false, items }: { name: string; needsName?: boolean; items: Opportunity[] }) {
  const router = useRouter();

  // Nama dari layar kenalan (sebelum login) disimpan ke profil sekali saja
  useEffect(() => {
    if (!needsName) return;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("simpanin:name");
    } catch {}
    if (!saved) return;
    try {
      if (sessionStorage.getItem("simpanin:name-saved")) return;
      sessionStorage.setItem("simpanin:name-saved", "1");
    } catch {}
    const supabase = createClient();
    supabase.auth.updateUser({ data: { name: saved } }).then(async ({ error }) => {
      if (error) return;
      // ambil token baru supaya nama yang baru ikut terbaca di server
      await supabase.auth.refreshSession();
      router.refresh();
    });
  }, [needsName, router]);

  const saved = items.filter((i) => i.reviewed);
  const inbox = items.filter((i) => !i.reviewed);
  const upcoming = saved
    .filter((i) => {
      const d = daysLeft(i.deadline);
      return d !== null && d >= 0 && i.status !== "daftar";
    })
    .sort((a, b) => a.deadline!.localeCompare(b.deadline!));
  const thisWeek = upcoming.filter((i) => (daysLeft(i.deadline) ?? 99) <= 7).length;
  const today = upcoming.filter((i) => daysLeft(i.deadline) === 0).length;
  const next = upcoming[0];

  const stats = [
    { icon: <IcFolder />, n: saved.length, label: "Tersimpan", href: "/folder/semua" },
    { icon: <IcCalendar />, n: thisWeek, label: "Minggu ini", href: "/folder/semua" },
    { icon: <IcClock />, n: today, label: "Hari ini", href: "/folder/semua" },
    { icon: <IcShots />, n: inbox.length, label: "Belum dicek", href: "/folder/cek" },
  ];

  return (
    <main className="safe-top mx-auto max-w-6xl px-5 pb-36 lg:px-10">
      <header className="flex items-center gap-3">
        <Link href="/pengaturan" aria-label="Profil" className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-white shadow-sm">
          <Maskot size={44} />
        </Link>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-[13.5px] font-medium text-muted">{greeting()}</p>
          <p className="truncate text-[16px] font-bold">
            {name} <span className="text-(--m-a2)">♡</span>
          </p>
        </div>
        <Link href="/folder/cek" aria-label={`Belum dicek: ${inbox.length}`} className="icon-btn relative">
          <Bell className="size-[19px]" strokeWidth={2} />
          {inbox.length > 0 && <span className="absolute right-[11px] top-[11px] size-2.5 rounded-full border-2 border-white bg-warn" />}
        </Link>
        <Link href="/folder/semua?cari=1" aria-label="Cari info" className="icon-btn">
          <Search className="size-[19px]" strokeWidth={2} />
        </Link>
      </header>

      <div className="mt-5 lg:mt-8 lg:grid lg:grid-cols-[1.1fr_1fr] lg:items-start lg:gap-8">
        <div className="space-y-3">
          {/* Ilustrasi utama */}
          <section className="glass relative h-[290px] overflow-hidden rounded-[32px] sm:h-[320px] lg:h-[380px]">
            <Scene />
            <div className="relative p-5 lg:p-7">
              <h1 className="font-serif text-[32px] font-medium leading-[1.05] tracking-[-0.01em] lg:text-[44px]">
                Simpan dulu,
                <br />
                daftar nanti.
              </h1>
              <p className="mt-2 max-w-[190px] text-[13.5px] font-medium leading-snug text-muted lg:max-w-[260px] lg:text-[15px]">
                {thisWeek > 0 ? `Ada ${thisWeek} info yang tutup minggu ini.` : "Belum ada yang tutup minggu ini."}
              </p>
            </div>
            <p className="absolute right-5 top-6 rotate-[8deg] text-right font-hand text-[21px] leading-[0.95] text-(--m-deep) lg:right-8 lg:text-[26px]">
              scan,
              <br />
              simpan,
              <br />
              daftar ♡
            </p>
            <div className="pop-up absolute bottom-[52px] left-1/2 -translate-x-[12%] lg:bottom-[60px]">
              <Maskot size={136} className="lg:hidden" />
              <Maskot size={180} className="hidden lg:block" />
            </div>
            <Link
              href={next ? `/item/${next.id}` : "/tambah"}
              className="glass-strong absolute bottom-3.5 left-3.5 flex max-w-[calc(100%-28px)] items-center gap-2.5 rounded-[20px] py-2 pl-2.5 pr-3 lg:bottom-5 lg:left-5"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-lomba-soft">
                {next ? <Clock3 className="size-[18px] text-lomba-ink" /> : <Plus className="size-[18px] text-lomba-ink" />}
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block text-[11px] font-medium text-muted">
                  {next ? (daysLeft(next.deadline) === 0 ? "Tutup hari ini" : `Terdekat · ${countdownLabel(daysLeft(next.deadline))}`) : "Belum ada deadline"}
                </span>
                <span className="block truncate text-[13.5px] font-bold">{next ? next.title : "Scan info pertamamu"}</span>
              </span>
              <ChevronRight className="size-4 shrink-0" />
            </Link>
          </section>

          {/* Ringkasan */}
          <div className="glass grid grid-cols-4 rounded-[24px] py-3">
            {stats.map((s, i) => (
              <Link key={s.label} href={s.href} className={`flex flex-col items-center ${i ? "border-l border-black/[.06]" : ""}`}>
                {s.icon}
                <span className="mt-0.5 text-[16px] font-bold">{s.n}</span>
                <span className="text-[11px] font-medium text-muted">{s.label}</span>
              </Link>
            ))}
          </div>
        </div>

        <div>
          {/* Folder */}
          <section className="mt-6 lg:mt-0">
            <div className="flex items-baseline justify-between">
              <h2 className="text-[18px] font-bold">Folder kamu</h2>
              <Link href="/folder/lainnya" className="text-[13px] font-bold text-(--m-deep)">
                Lainnya
              </Link>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-3.5 lg:gap-5">
              {MAIN_CATEGORIES.map((key) => (
                <Link key={key} href={`/folder/${key}`} className="group transition active:scale-95">
                  <FolderArt kind={key} className="transition group-hover:-translate-y-1" />
                  <span className="mt-1 block text-[15px] font-bold leading-tight">{CATEGORIES[key].label}</span>
                  <span className="text-[12px] font-medium text-muted">{saved.filter((i) => i.category === key).length} info</span>
                </Link>
              ))}
            </div>
          </section>

          {/* Segera ditutup */}
          <section className="mt-7">
            <div className="flex items-baseline justify-between">
              <h2 className="text-[18px] font-bold">Segera ditutup</h2>
              <Link href="/folder/semua" className="text-[13px] font-bold text-(--m-deep)">
                Jadwal
              </Link>
            </div>
            <div className="mt-2.5 space-y-2.5">
              {upcoming.length === 0 ? (
                <div className="glass flex flex-col items-center rounded-[26px] p-6 text-center">
                  <Maskot size={100} mood="wink" />
                  <p className="mt-2 text-lg font-bold">Belum ada deadline</p>
                  <p className="mt-1 text-sm font-medium text-muted">Scan poster lomba, beasiswa, atau magang, nanti muncul di sini.</p>
                  <Link href="/tambah" className="btn btn-primary mt-4">
                    Scan info pertama
                  </Link>
                </div>
              ) : (
                upcoming.slice(0, 5).map((item) => <ItemCard key={item.id} item={item} />)
              )}
            </div>
          </section>
        </div>
      </div>

      <BottomNav inboxCount={inbox.length} />
    </main>
  );
}
