"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import Maskot from "./Maskot";
import ItemCard from "./ItemCard";
import BottomNav from "./BottomNav";
import PageHeader from "./PageHeader";
import { FolderArt, IcShots } from "./Decor";
import { CATEGORIES, type CategoryKey, type Opportunity } from "@/lib/categories";
import { daysLeft } from "@/lib/dates";

type Tab = "aktif" | "daftar" | "lewat";

function byDeadline(a: Opportunity, b: Opportunity) {
  if (!a.deadline) return 1;
  if (!b.deadline) return -1;
  return a.deadline.localeCompare(b.deadline);
}

/** Isi satu folder kategori, atau daftar "Belum dicek" (category = null). */
export default function FolderView({ category, items, inboxCount }: { category: CategoryKey | null; items: Opportunity[]; inboxCount: number }) {
  const [tab, setTab] = useState<Tab>("aktif");
  const c = category ? CATEGORIES[category] : null;
  const isPast = (i: Opportunity) => (daysLeft(i.deadline) ?? 0) < 0;

  const groups: Record<Tab, Opportunity[]> = {
    aktif: items.filter((i) => !isPast(i) && i.status !== "daftar").sort(byDeadline),
    daftar: items.filter((i) => i.status === "daftar").sort(byDeadline),
    lewat: items.filter((i) => isPast(i) && i.status !== "daftar").sort(byDeadline).reverse(),
  };
  const closingSoon = groups.aktif.filter((i) => (daysLeft(i.deadline) ?? 99) <= 7).length;
  const list = c ? groups[tab] : [...items].sort(byDeadline);

  const tabs: { key: Tab; label: string; n: number }[] = [
    { key: "aktif", label: "Aktif", n: groups.aktif.length },
    { key: "daftar", label: "Terdaftar", n: groups.daftar.length },
    { key: "lewat", label: "Ditutup", n: groups.lewat.length },
  ];

  return (
    <main className="safe-top mx-auto max-w-6xl px-5 pb-36 lg:px-10">
      <PageHeader
        title={c ? c.label : "Belum dicek"}
        subtitle={c ? `${items.length} info, ${closingSoon} tutup minggu ini` : `${items.length} hasil scan menunggu kamu cek`}
        art={c && category ? <FolderArt kind={category} className="!w-[104px] lg:!w-[150px]" /> : <IcShots className="size-20 lg:size-28" />}
      />

      {c && (
        <div className="glass mt-5 flex w-full max-w-md gap-1 rounded-full p-1.5" role="tablist" aria-label="Status">
          {tabs.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 whitespace-nowrap rounded-full px-2 py-2.5 text-[13px] font-bold transition ${tab === t.key ? "text-white shadow-[0_8px_16px_-10px_var(--m-shadow)]" : "text-ink"}`}
              style={tab === t.key ? { background: "linear-gradient(135deg, var(--m-a1), var(--m-a2))" } : undefined}
            >
              {t.label} <span className="opacity-70">{t.n}</span>
            </button>
          ))}
        </div>
      )}

      <section className="mt-5 grid gap-2.5 md:grid-cols-2 lg:mt-7 lg:gap-3">
        {list.length === 0 ? (
          <div className="glass flex flex-col items-center rounded-[26px] p-8 text-center md:col-span-2">
            <Maskot size={110} mood="wink" />
            <p className="mt-2 text-lg font-bold">{c ? (tab === "aktif" ? "Belum ada info di sini" : "Masih kosong") : "Semua sudah kamu cek"}</p>
            <p className="mt-1 font-hand text-[20px] text-muted">{c ? "screenshot dulu, nanti Uli rapikan ♡" : "rapi banget, mantap ♡"}</p>
            {(!c || tab === "aktif") && (
              <Link href="/tambah" className="btn btn-primary mt-4">
                <Plus className="size-5" strokeWidth={2.6} />
                {c ? `Scan info ${c.label.toLowerCase()}` : "Scan info baru"}
              </Link>
            )}
          </div>
        ) : (
          <>
            {list.map((item) => (
              <ItemCard key={item.id} item={item} review={!c} />
            ))}
            {(!c || tab === "aktif") && (
              <Link
                href="/tambah"
                className="flex min-h-[90px] items-center justify-center gap-2 rounded-[24px] border-2 border-dashed border-(--m-a1) bg-white/40 text-[15px] font-bold text-(--m-deep) transition active:scale-[0.98]"
              >
                <span className="grid size-9 place-items-center rounded-full text-white" style={{ background: "linear-gradient(135deg, var(--m-a1), var(--m-a2))" }}>
                  <Plus className="size-5" strokeWidth={2.6} />
                </span>
                Tambah info
              </Link>
            )}
          </>
        )}
      </section>

      <BottomNav inboxCount={inboxCount} />
    </main>
  );
}
