"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import ItemCard from "./ItemCard";
import BottomNav from "./BottomNav";
import PageHeader from "./PageHeader";
import WeekChart from "./WeekChart";
import { IcCalendar } from "./Decor";
import { CATEGORIES, type Opportunity } from "@/lib/categories";
import { daysLeft } from "@/lib/dates";

const GROUPS = ["Minggu ini", "Bulan ini", "Nanti", "Tanpa deadline", "Sudah ditutup"] as const;

function groupOf(i: Opportunity): (typeof GROUPS)[number] {
  const d = daysLeft(i.deadline);
  if (d === null) return "Tanpa deadline";
  if (d < 0) return "Sudah ditutup";
  if (d <= 7) return "Minggu ini";
  if (d <= 31) return "Bulan ini";
  return "Nanti";
}

/** Semua info sebagai jadwal, dikelompokkan menurut waktu, bisa dicari. */
export default function Jadwal({ items, inboxCount }: { items: Opportunity[]; inboxCount: number }) {
  const params = useSearchParams();
  const [q, setQ] = useState("");

  const groups = useMemo(() => {
    const term = q.trim().toLowerCase();
    const filtered = term
      ? items.filter((i) =>
          [i.title, i.organizer, i.summary, CATEGORIES[i.category].label].some((v) => v?.toLowerCase().includes(term)),
        )
      : items;
    const sorted = [...filtered].sort((a, b) => (!a.deadline ? 1 : !b.deadline ? -1 : a.deadline.localeCompare(b.deadline)));
    return GROUPS.map((g) => {
      const list = sorted.filter((i) => groupOf(i) === g);
      return [g, g === "Sudah ditutup" ? list.reverse() : list] as const;
    }).filter(([, list]) => list.length > 0);
  }, [items, q]);

  const active = items.filter((i) => i.status !== "daftar");

  return (
    <main className="safe-top mx-auto max-w-6xl px-5 pb-36 lg:px-10">
      <PageHeader title="Jadwal" subtitle="Semua deadline, dari yang paling dekat." art={<IcCalendar className="size-20 lg:size-28" />} />

      <div className="mt-5 lg:grid lg:grid-cols-[1fr_1.2fr] lg:items-start lg:gap-8">
        <div className="space-y-3 lg:sticky lg:top-6">
          <label className="relative block">
            <span className="sr-only">Cari info</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-faint" />
            <input
              className="input !pl-12 !pr-11"
              placeholder="Cari judul, penyelenggara..."
              value={q}
              autoFocus={params.get("cari") === "1"}
              onChange={(e) => setQ(e.target.value)}
            />
            {q && (
              <button type="button" aria-label="Hapus pencarian" onClick={() => setQ("")} className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted">
                <X className="size-4" />
              </button>
            )}
          </label>
          <WeekChart items={active} />
        </div>

        <div>
          {groups.length === 0 && (
            <div className="glass mt-6 rounded-[26px] p-6 text-center lg:mt-0">
              <p className="text-lg font-bold">{q ? "Nggak ketemu" : "Belum ada info tersimpan"}</p>
              {q ? (
                <p className="mt-1 text-sm font-medium text-muted">Coba kata lain, misalnya nama penyelenggaranya.</p>
              ) : (
                <Link href="/tambah" className="btn btn-primary mt-4">
                  Scan info pertama
                </Link>
              )}
            </div>
          )}
          {groups.map(([title, list], idx) => (
            <section key={title} className={idx === 0 ? "mt-6 lg:mt-0" : "mt-7"}>
              <h2 className="text-[18px] font-bold">
                {title} <span className="text-[15px] font-semibold text-muted">{list.length}</span>
              </h2>
              <div className="mt-2.5 space-y-2.5">
                {list.map((item) => (
                  <ItemCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      <BottomNav inboxCount={inboxCount} />
    </main>
  );
}
