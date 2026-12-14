import { countdownLabel, daysLeft, urgency } from "@/lib/dates";

const STYLE: Record<ReturnType<typeof urgency>, string> = {
  lewat: "bg-black/[.05] text-muted",
  "hari-ini": "bg-warn text-white",
  mepet: "bg-warn-soft text-warn",
  dekat: "bg-lomba-soft text-lomba-ink",
  santai: "bg-(--m-soft) text-(--m-deep)",
  tanpa: "bg-black/[.05] text-muted",
};

/** Label sisa waktu menuju deadline. */
export default function Countdown({ deadline, className = "" }: { deadline: string | null; className?: string }) {
  const d = daysLeft(deadline);
  return <span className={`chip ${STYLE[urgency(d)]} ${className}`}>{countdownLabel(d)}</span>;
}
