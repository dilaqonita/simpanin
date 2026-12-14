import { useId } from "react";

/**
 * Uli, maskot Simpanin: burung hantu bertopi wisuda yang selalu ingat deadline.
 * Kalau nanti maskotnya mau diganti, cukup ubah file ini.
 * mood "happy" = mata terbuka, "wink" = mengedip (dipakai saat sukses / kosong).
 */
export default function Maskot({
  size = 160,
  mood = "happy",
  className = "",
}: {
  size?: number;
  mood?: "happy" | "wink";
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}b`} cx="40%" cy="30%" r="80%">
          <stop offset="0" stopColor="#DCD1FF" />
          <stop offset="1" stopColor="#9B85F2" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="192" rx="56" ry="7" fill="#2E2250" opacity=".08" />
      {/* badan */}
      <path d="M100 34C150 34 166 72 164 114C162 162 136 186 100 186C64 186 38 162 36 114C34 72 50 34 100 34Z" fill={`url(#${id}b)`} />
      {/* sayap */}
      <path d="M40 106C26 122 28 150 46 162C50 142 52 124 48 106Z" fill="#8A72EC" />
      <path d="M160 106C174 122 172 150 154 162C150 142 148 124 152 106Z" fill="#8A72EC" />
      {/* perut + bulu */}
      <ellipse cx="100" cy="140" rx="38" ry="40" fill="#F5F1FF" />
      <path d="M84 128q6 6 12 0M104 128q6 6 12 0M94 142q6 6 12 0M84 156q6 6 12 0M104 156q6 6 12 0" stroke="#D4C8FA" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      {/* mata */}
      <circle cx="76" cy="88" r="22" fill="#FFFFFF" />
      <circle cx="124" cy="88" r="22" fill="#FFFFFF" />
      <circle cx="78" cy="90" r="10" fill="#2E2250" />
      <circle cx="81" cy="86" r="3.5" fill="#fff" />
      {mood === "wink" ? (
        <path d="M112 92q12-10 24 0" stroke="#2E2250" strokeWidth="4" fill="none" strokeLinecap="round" />
      ) : (
        <>
          <circle cx="122" cy="90" r="10" fill="#2E2250" />
          <circle cx="125" cy="86" r="3.5" fill="#fff" />
        </>
      )}
      {/* paruh, pipi, kaki */}
      <path d="M92 108L108 108L100 120Z" fill="#F6C85F" stroke="#F6C85F" strokeWidth="5" strokeLinejoin="round" />
      <ellipse cx="56" cy="112" rx="7" ry="4" fill="#FF9FC7" opacity=".6" />
      <ellipse cx="144" cy="112" rx="7" ry="4" fill="#FF9FC7" opacity=".6" />
      <ellipse cx="84" cy="187" rx="10" ry="6" fill="#F6C85F" />
      <ellipse cx="116" cy="187" rx="10" ry="6" fill="#F6C85F" />
      {/* topi wisuda */}
      <path d="M100 14L142 31L100 48L58 31Z" fill="#2E2250" />
      <path d="M78 39v11c0 7 44 7 44 0V39" fill="#463774" />
      <path d="M136 34v18" stroke="#F6C85F" strokeWidth="3" strokeLinecap="round" />
      <circle cx="136" cy="54" r="4.5" fill="#F6C85F" />
    </svg>
  );
}

/** Wajah Uli saja (mata besar + paruh), untuk layar pembuka. */
export function UliFace({ size = 220, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 220 120" width={size} height={(size * 120) / 220} className={className} aria-hidden="true">
      <g stroke="#2E2250" strokeWidth="3.5" strokeLinecap="round">
        <path d="M52 22l-4-12M66 18l-1-12M80 22l3-11" />
        <path d="M140 22l-3-11M154 18l1-12M168 22l4-12" />
      </g>
      <circle cx="66" cy="62" r="40" fill="#FFFFFF" stroke="#2E2250" strokeWidth="4" />
      <circle cx="154" cy="62" r="40" fill="#FFFFFF" stroke="#2E2250" strokeWidth="4" />
      <circle cx="74" cy="64" r="24" fill="#2E2250" />
      <circle cx="146" cy="64" r="24" fill="#2E2250" />
      <circle cx="82" cy="55" r="7" fill="#fff" />
      <circle cx="154" cy="55" r="7" fill="#fff" />
      <path d="M100 98h20l-10 14z" fill="#F6C85F" stroke="#F6C85F" strokeWidth="6" strokeLinejoin="round" />
    </svg>
  );
}
