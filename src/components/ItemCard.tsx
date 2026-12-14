import Link from "next/link";
import Countdown from "./Countdown";
import { CatIcon } from "./Decor";
import { CATEGORIES, type Opportunity } from "@/lib/categories";
import { dayMonth, daysLeft } from "@/lib/dates";

/** Satu baris info: gambar kecil (atau kotak tanggal), judul, penyelenggara, sisa waktu. */
export default function ItemCard({ item, review = false }: { item: Opportunity; review?: boolean }) {
  const c = CATEGORIES[item.category];
  const past = (daysLeft(item.deadline) ?? 0) < 0;
  const dm = item.deadline ? dayMonth(item.deadline) : null;

  return (
    <Link href={`/item/${item.id}`} className="glass flex items-center gap-3 rounded-[24px] p-2.5 pr-3 transition active:scale-[0.98]">
      {item.image_url ? (
        <span className="relative shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.image_url}
            alt=""
            loading="lazy"
            className={`h-[70px] w-[56px] rounded-[16px] bg-line object-cover object-top ${past ? "grayscale" : ""}`}
          />
          <span className="absolute -bottom-1 -right-1 grid size-6 place-items-center rounded-full bg-white shadow-sm">
            <CatIcon kind={item.category} className="size-[14px]" />
          </span>
        </span>
      ) : dm ? (
        <span className={`flex h-[70px] w-[56px] shrink-0 flex-col items-center justify-center rounded-[16px] ${past ? "bg-black/[.05] text-muted" : `${c.bg} ${c.ink}`}`}>
          <span className="text-[22px] font-extrabold leading-none">{dm.day}</span>
          <span className="text-[11px] font-bold">{dm.month}</span>
        </span>
      ) : (
        <span className={`grid h-[70px] w-[56px] shrink-0 place-items-center rounded-[16px] ${c.bg}`}>
          <CatIcon kind={item.category} className="size-7" />
        </span>
      )}

      <div className="min-w-0 flex-1">
        <p className={`line-clamp-2 text-[15px] font-bold leading-snug ${past ? "text-muted" : ""}`}>{item.title || "Tanpa judul"}</p>
        <p className="mt-0.5 truncate text-[12.5px] font-medium text-muted">
          {item.organizer ?? c.label}
          {dm ? ` · tutup ${dm.day} ${dm.month}` : ""}
        </p>
      </div>

      {review ? (
        <span className="chip shrink-0 bg-(--m-soft) text-(--m-deep)">Cek</span>
      ) : item.status === "daftar" ? (
        <span className="chip shrink-0 bg-ok-soft text-ok">Sudah daftar</span>
      ) : (
        <Countdown deadline={item.deadline} className="shrink-0" />
      )}
    </Link>
  );
}
