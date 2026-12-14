import { useId } from "react";
import { BriefcaseBusiness, FolderOpen, GraduationCap, Trophy, type LucideIcon } from "lucide-react";
import { CATEGORIES, type CategoryKey } from "@/lib/categories";

/* ======================================================================
   Hiasan bersama: langit, awan, bintang kecil, ilustrasi bukit,
   map folder, dan ikon-ikon bergambar. Warna mengikuti suasana sesi
   lewat CSS variable --m-* (lihat globals.css).
   ====================================================================== */

export const CAT_ICONS: Record<CategoryKey, LucideIcon> = {
  lomba: Trophy,
  beasiswa: GraduationCap,
  magang: BriefcaseBusiness,
  lainnya: FolderOpen,
};

/** Ikon kategori berisi warna lembut (bukan emoji). */
export function CatIcon({ kind, className = "size-6" }: { kind: CategoryKey; className?: string }) {
  const I = CAT_ICONS[kind];
  const c = CATEGORIES[kind];
  return <I className={className} style={{ color: c.back, fill: c.front + "66" }} strokeWidth={2} aria-hidden="true" />;
}

/** Awan empuk dengan bentuk jelas. */
export function Cloud({ className = "", width = 160, opacity = 1 }: { className?: string; width?: number; opacity?: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 160 70" width={width} className={className} style={{ opacity }} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}c`} cx="40%" cy="30%" r="80%">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity=".75" />
        </radialGradient>
        <filter id={`${id}f`}>
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
      </defs>
      <path
        filter={`url(#${id}f)`}
        fill={`url(#${id}c)`}
        d="M18 64c-12 0-16-10-12-17 4-6 11-7 16-5 1-12 12-20 24-17 5-12 19-18 32-13 9 3 14 10 15 18 10-5 24 0 26 12 10-1 19 6 19 14 0 5-4 8-9 8z"
      />
    </svg>
  );
}

export function Sparkle({ className = "", color = "#FFD66B" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" fill={color} />
    </svg>
  );
}

/** Latar langit untuk seluruh aplikasi (dipasang sekali di layout). */
export function Sky() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" style={{ background: "linear-gradient(180deg, var(--m-top) 0%, var(--m-mid) 34%, var(--m-low) 100%)" }}>
      <Cloud className="absolute -left-12 top-[110px] w-[150px] lg:left-[4%] lg:top-[90px] lg:w-[220px]" opacity={0.9} />
      <Cloud className="absolute -right-14 top-[160px] w-[140px] lg:right-[6%] lg:top-[60px] lg:w-[200px]" opacity={0.8} />
      <Cloud className="absolute left-[38%] top-[36px] hidden w-[120px] lg:block" opacity={0.6} />
    </div>
  );
}

/** Ilustrasi pemandangan: langit, bukit, bunga putih. Uli diletakkan di atasnya oleh pemakai. */
export function Scene({ className = "absolute inset-0 h-full w-full" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const flowers = [
    [40, 232],
    [62, 246],
    [300, 222],
    [318, 238],
    [278, 250],
    [26, 258],
  ];
  return (
    <svg viewBox="0 0 350 300" className={className} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--m-sky)" }} />
          <stop offset="1" stopColor="#F8FBFF" />
        </linearGradient>
        <linearGradient id={`${id}h1`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C9EBC4" />
          <stop offset="1" stopColor="#A6D9A6" />
        </linearGradient>
        <linearGradient id={`${id}h2`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B4E1B2" />
          <stop offset="1" stopColor="#8DCB92" />
        </linearGradient>
        <radialGradient id={`${id}g`}>
          <stop offset="0" stopColor="#FFF6C9" stopOpacity=".95" />
          <stop offset="1" stopColor="#FFF6C9" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="350" height="300" fill={`url(#${id}s)`} />
      <ellipse cx="240" cy="70" rx="38" ry="14" fill="#fff" opacity=".75" />
      <ellipse cx="262" cy="62" rx="24" ry="13" fill="#fff" opacity=".75" />
      <path d="M0 210 C60 170 120 185 170 205 S280 175 350 195 V300 H0Z" fill={`url(#${id}h1)`} />
      <path d="M0 245 C70 220 140 238 200 250 S300 228 350 240 V300 H0Z" fill={`url(#${id}h2)`} />
      <ellipse cx="190" cy="256" rx="120" ry="16" fill="#E6F6FF" opacity=".7" />
      <circle cx="190" cy="190" r="70" fill={`url(#${id}g)`} />
      {flowers.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-5" rx="3.6" ry="5.2" fill="#fff" transform={`rotate(${a})`} />
          ))}
          <circle r="2.6" fill="#FFD66B" />
        </g>
      ))}
    </svg>
  );
}

/** Map folder dengan kertas nyembul. */
export function FolderArt({ kind, className = "" }: { kind: CategoryKey; className?: string }) {
  const id = useId().replace(/:/g, "");
  const c = CATEGORIES[kind];
  const I = CAT_ICONS[kind];
  return (
    <div className={`relative aspect-[110/92] w-full ${className}`}>
      <svg viewBox="0 0 110 92" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".3" />
            <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M6 14q0-7 7-7h24q5 0 7 4l3 5h50q7 0 7 7v60q0 7-7 7H13q-7 0-7-7z" fill={c.back} />
        <g transform="rotate(-6 50 40)">
          <rect x="18" y="14" width="56" height="56" rx="5" fill="#fff" />
          <path d="M27 27h30M27 35h38" stroke="#E4E0EE" strokeWidth="3.5" strokeLinecap="round" />
        </g>
        <g transform="rotate(5 70 40)">
          <rect x="46" y="18" width="50" height="52" rx="5" fill="#FBFAFF" />
          <path d="M54 30h28M54 38h20" stroke="#ECE8F4" strokeWidth="3.5" strokeLinecap="round" />
        </g>
        <path d="M2 38q0-7 7-7h92q7 0 7 7v47q0 7-7 7H9q-7 0-7-7z" fill={c.front} />
        <path d="M2 38q0-7 7-7h92q7 0 7 7v47q0 7-7 7H9q-7 0-7-7z" fill={`url(#${id}h)`} />
      </svg>
      <I className="absolute bottom-[12%] left-[10%] size-[24%] text-white" strokeWidth={2.4} aria-hidden="true" />
    </div>
  );
}

/* ---------- ikon ringkasan: benda kecil bergambar ---------- */
export function IcFolder({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <path d="M3 8q0-3 3-3h8q2 0 3 2l1 2h12q3 0 3 3v17q0 3-3 3H6q-3 0-3-3z" fill="#5E95EE" />
      <rect x="8" y="8" width="20" height="16" rx="2" fill="#fff" transform="rotate(-5 18 16)" />
      <path d="M2 15q0-3 3-3h26q3 0 3 3v14q0 3-3 3H5q-3 0-3-3z" fill="#9CC8FF" />
      <path d="M2 15q0-3 3-3h26q3 0 3 3v3H2z" fill="#fff" opacity=".3" />
    </svg>
  );
}
export function IcCalendar({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <rect x="4" y="7" width="28" height="26" rx="5" fill="#fff" />
      <path d="M4 12q0-5 5-5h18q5 0 5 5v3H4z" fill="#5CC496" />
      <rect x="10" y="3" width="3.5" height="8" rx="1.75" fill="#2A8A60" />
      <rect x="22.5" y="3" width="3.5" height="8" rx="1.75" fill="#2A8A60" />
      {[0, 1, 2].map((c) =>
        [0, 1].map((r) => (
          <rect key={`${c}${r}`} x={9 + c * 7} y={19 + r * 6} width="4.5" height="4" rx="1.2" fill={c === 1 && r === 0 ? "#FFB938" : "#D4F1E3"} />
        )),
      )}
      <rect x="4" y="7" width="28" height="26" rx="5" fill="none" stroke="#BFE8D4" strokeWidth="1.5" />
    </svg>
  );
}
export function IcClock({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <path d="M9 31l-2 3M27 31l2 3" stroke="#C24877" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="8.5" cy="8" r="5" fill="#EC6A98" />
      <circle cx="27.5" cy="8" r="5" fill="#EC6A98" />
      <circle cx="18" cy="19.5" r="13" fill="#FFADC9" />
      <circle cx="18" cy="19.5" r="9.5" fill="#fff" />
      <path d="M18 13.5v6l4 2.5" stroke="#C24877" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}
export function IcShots({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <rect x="5" y="5" width="16" height="25" rx="3.5" fill="#BBA8FF" transform="rotate(-12 13 17)" />
      <rect x="13" y="6" width="16" height="25" rx="3.5" fill="#fff" stroke="#D9CEFF" strokeWidth="1.5" />
      <rect x="16" y="10" width="10" height="8" rx="2" fill="#E6DEFF" />
      <path d="M16 21.5h10M16 25h6" stroke="#D9CEFF" strokeWidth="2" strokeLinecap="round" />
      <circle cx="29" cy="7" r="4.5" fill="#7E62E6" stroke="#fff" strokeWidth="2" />
    </svg>
  );
}
export function IcCheck({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <rect x="5" y="4" width="24" height="29" rx="4" fill="#fff" stroke="#BFE8D4" strokeWidth="1.5" />
      <rect x="11" y="2" width="12" height="6" rx="2" fill="#5CC496" />
      <path d="M10 15h14M10 21h9" stroke="#D4F1E3" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="26" cy="26" r="7" fill="#3FB07E" stroke="#fff" strokeWidth="2" />
      <path d="M22.8 26.2l2.2 2.1 4-4.2" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
export function IcBell({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <path d="M18 4a3 3 0 0 1 3 3v1.2c4.6 1.3 7 5.2 7 9.8v5l3 4H5l3-4v-5c0-4.6 2.4-8.5 7-9.8V7a3 3 0 0 1 3-3z" fill="#FFD66B" />
      <path d="M18 8c-4.5.4-7 4.2-7 8.6" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity=".7" />
      <path d="M14 29a4 4 0 0 0 8 0z" fill="#E5A92A" />
    </svg>
  );
}
export function IcPhone({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <rect x="9" y="2" width="18" height="32" rx="5" fill="#5E95EE" />
      <rect x="11.5" y="6" width="13" height="22" rx="2" fill="#E3EFFF" />
      <rect x="14" y="9" width="8" height="7" rx="1.5" fill="#9CC8FF" />
      <path d="M14 19.5h8M14 23h5" stroke="#BFDCFF" strokeWidth="2" strokeLinecap="round" />
      <rect x="15" y="30" width="6" height="1.6" rx=".8" fill="#E3EFFF" />
    </svg>
  );
}
export function IcLaptop({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <rect x="6" y="7" width="24" height="17" rx="3" fill="#A68CF7" />
      <rect x="8.5" y="9.5" width="19" height="12" rx="1.5" fill="#EFE9FF" />
      <path d="M11 13h9M11 16.5h12" stroke="#D9CEFF" strokeWidth="2" strokeLinecap="round" />
      <path d="M2 26h32l-2 3.5q-.6 1-2 1H6q-1.4 0-2-1z" fill="#8467E6" />
    </svg>
  );
}
export function IcBolt({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="15" fill="#FFF4D4" />
      <path d="M20 5L9 20h8l-2 11 12-16h-8z" fill="#F7C64F" stroke="#E5A92A" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}
