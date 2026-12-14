import Link from "next/link";
import Maskot from "@/components/Maskot";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-md place-items-center px-5 text-center">
      <div className="flex flex-col items-center">
        <Maskot size={160} />
        <h1 className="mt-4 font-serif text-[34px] font-medium leading-tight">Info ini nggak ketemu</h1>
        <p className="mt-2 font-medium text-muted">Mungkin sudah dihapus atau alamatnya salah.</p>
        <Link href="/" className="btn btn-primary mt-6">
          Kembali ke beranda
        </Link>
      </div>
    </main>
  );
}
