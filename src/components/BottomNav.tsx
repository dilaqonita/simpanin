"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, House, Inbox, Plus, UserRound } from "lucide-react";

const ITEMS = [
  { href: "/", icon: House, label: "Beranda" },
  { href: "/folder/semua", icon: CalendarDays, label: "Jadwal" },
  { href: "/tambah", icon: Plus, label: "Scan", center: true },
  { href: "/folder/cek", icon: Inbox, label: "Cek" },
  { href: "/pengaturan", icon: UserRound, label: "Profil" },
];

/** Navigasi bawah: kaca putih, tombol scan bulat di tengah. */
export default function BottomNav({ inboxCount = 0 }: { inboxCount?: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Navigasi utama" className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="glass-strong flex h-[72px] w-full max-w-md items-center justify-around rounded-[30px] px-1.5">
        {ITEMS.map(({ href, icon: Icon, label, center }) => {
          if (center) {
            return (
              <Link
                key={href}
                href={href}
                aria-label="Scan info baru"
                className="grid size-[56px] -translate-y-1.5 place-items-center rounded-full text-white shadow-[0_12px_22px_-10px_var(--m-shadow)] transition active:scale-90"
                style={{ background: "linear-gradient(135deg, var(--m-a1), var(--m-a2))" }}
              >
                <Icon className="size-7" strokeWidth={2.6} />
              </Link>
            );
          }
          const active = path === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex w-16 flex-col items-center gap-0.5 text-[11.5px] font-semibold transition ${active ? "text-(--m-deep)" : "text-[#9aa2b3] hover:text-ink"}`}
            >
              <span className={`grid h-8 w-14 place-items-center rounded-full transition ${active ? "bg-(--m-soft)" : ""}`}>
                <Icon className="size-[21px]" strokeWidth={2} style={active ? { fill: "var(--m-a1)" } : undefined} />
              </span>
              {label}
              {href === "/folder/cek" && inboxCount > 0 && (
                <span className="absolute right-3 top-0 grid min-w-[18px] place-items-center rounded-full bg-warn px-1 text-[10px] font-bold leading-[18px] text-white">
                  {inboxCount}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
