import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

/** Kepala halaman: tombol kembali, judul serif, keterangan, dan hiasan di kanan. */
export default function PageHeader({
  title,
  subtitle,
  art,
  action,
  back = "/",
}: {
  title: string;
  subtitle?: ReactNode;
  art?: ReactNode;
  action?: ReactNode;
  back?: string;
}) {
  return (
    <header>
      <div className="flex items-center justify-between">
        <Link href={back} aria-label="Kembali" className="icon-btn">
          <ArrowLeft className="size-5" strokeWidth={2.2} />
        </Link>
        {action}
      </div>
      <div className="mt-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-serif text-[40px] font-medium leading-none tracking-[-0.01em] lg:text-[58px]">{title}</h1>
          {subtitle && <p className="mt-2 text-[14.5px] font-medium text-muted lg:text-base">{subtitle}</p>}
        </div>
        {art && <div className="shrink-0">{art}</div>}
      </div>
    </header>
  );
}
