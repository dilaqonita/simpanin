import Maskot from "@/components/Maskot";

/** Tampil sebentar saat pindah halaman, supaya terasa langsung merespons. */
export default function Loading() {
  return (
    <main className="grid min-h-dvh place-items-center" aria-busy="true" aria-label="Memuat">
      <div className="flex flex-col items-center">
        <div className="animate-bounce">
          <Maskot size={96} />
        </div>
        <p className="mt-1 font-hand text-[22px] text-muted">sebentar ya...</p>
      </div>
    </main>
  );
}
