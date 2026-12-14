import Link from "next/link";
import { ArrowLeft, LogOut } from "lucide-react";
import { IcBell, IcBolt, IcLaptop, IcPhone, Sparkle } from "@/components/Decor";
import NotifToggle from "@/components/NotifToggle";
import Maskot from "@/components/Maskot";
import BottomNav from "@/components/BottomNav";
import TokenPanel from "@/components/TokenPanel";
import { createClient } from "@/lib/supabase/server";
import { nameFromEmail } from "@/lib/data";
import { signOut } from "@/app/actions";

export const metadata = { title: "Pengaturan — Simpanin" };

function Steps({ items }: { items: React.ReactNode[] }) {
  return (
    <ol className="space-y-2.5">
      {items.map((it, i) => (
        <li key={i} className="flex gap-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-(--m-soft) text-sm font-bold text-(--m-deep)">{i + 1}</span>
          <span className="pt-0.5 text-[15px] font-medium leading-snug">{it}</span>
        </li>
      ))}
    </ol>
  );
}

function Card({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="glass rounded-[28px] p-5 lg:p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/80">{icon}</span>
        <h2 className="text-[19px] font-bold leading-tight">{title}</h2>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

const code = "rounded-md bg-(--m-soft) px-1.5 py-0.5 font-mono text-[13px]";

export default async function PengaturanPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: token } = await supabase.from("api_tokens").select("user_id").maybeSingle();
  const { count } = await supabase.from("opportunities").select("id", { count: "exact", head: true }).eq("reviewed", false);
  const name = typeof user?.user_metadata?.name === "string" ? user.user_metadata.name : nameFromEmail(user?.email);

  return (
    <main className="safe-top mx-auto max-w-6xl px-5 pb-36 lg:px-10">
      <Link href="/" aria-label="Kembali ke beranda" className="icon-btn">
        <ArrowLeft className="size-5" strokeWidth={2.2} />
      </Link>

      <div className="glass mt-5 flex items-center gap-4 rounded-[28px] p-4">
        <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-white">
          <Maskot size={56} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[22px] font-bold">{name}</p>
          <p className="truncate text-sm font-medium text-muted">{user?.email}</p>
        </div>
        <form action={signOut}>
          <button aria-label="Keluar" className="icon-btn">
            <LogOut className="size-5" />
          </button>
        </form>
      </div>

      <div className="mt-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-[36px] font-medium leading-[1.05] lg:text-[52px]">Kirim screenshot lebih cepat</h1>
          <p className="mt-2 max-w-xl font-medium text-muted">Pilih cara yang cocok untuk perangkatmu.</p>
        </div>
        <Sparkle className="mb-2 hidden size-8 shrink-0 sm:block" />
      </div>

      <div className="mt-6">
        <Card icon={<IcBell />} title="Pengingat deadline">
          <p className="mb-4 text-[15px] font-medium leading-snug">
            Uli kirim notifikasi <b>H-5</b>, <b>H-3</b>, dan <b>H-1</b> sebelum pendaftaran tutup, untuk info yang belum kamu tandai
            &quot;Sudah daftar&quot;.
          </p>
          <NotifToggle />
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2 lg:items-start">
        <Card icon={<IcPhone />} title="Android: lewat Bagikan">
          <Steps
            items={[
              <>Buka Simpanin di <b>Chrome</b>, lalu menu ⋮ → <b>Instal aplikasi</b>.</>,
              <>Begitu screenshot, ketuk ikon <b>Bagikan</b> di pratinjau kecil yang muncul di pojok layar → <b>Simpanin</b>.</>,
              <>Uli langsung membaca dan menyimpannya ke folder yang tepat. Mau banyak sekaligus? Pilih beberapa screenshot di galeri lalu bagikan bersamaan.</>,
            ]}
          />
        </Card>

        <Card icon={<IcLaptop />} title="Laptop">
          <Steps
            items={[
              <>Buka alamat yang sama dan masuk dengan email yang sama.</>,
              <>Tekan <b>Win+Shift+S</b>, pilih area, lalu buka <b>Scan info baru</b> dan tekan <b>Ctrl+V</b>.</>,
            ]}
          />
        </Card>

        <Card icon={<IcBolt />} title="Token untuk mode otomatis">
          <p className="mb-4 text-[15px] font-medium leading-snug">
            Mode otomatis butuh alamat dan token pribadi ini. Screenshot yang bukan info lomba, beasiswa, atau magang akan
            dibuang otomatis.
          </p>
          <TokenPanel hasToken={!!token} />
        </Card>

        <Card icon={<IcPhone />} title="iPhone: ketuk belakang 3x">
          <Steps
            items={[
              <>App <b>Pintasan</b> → <b>+</b> → <b>Ambil Jepretan Layar</b>.</>,
              <><b>Ubah Ukuran Gambar</b> (lebar 1200) → <b>Konversi Gambar</b> ke JPEG.</>,
              <>
                <b>Dapatkan Isi URL</b>: URL otomatis di atas, metode POST, header <span className={code}>Authorization</span> ={" "}
                <span className={code}>Bearer TOKENMU</span>, isi <b>File</b> = gambar tadi.
              </>,
              <><b>Dapatkan Nilai Kamus</b> kunci <span className={code}>message</span> → <b>Tampilkan Pemberitahuan</b>.</>,
              <>Pengaturan → Aksesibilitas → Sentuh → <b>Ketuk Belakang</b> → Ketuk Tiga Kali → pilih pintasannya.</>,
            ]}
          />
        </Card>

        <Card icon={<IcPhone />} title="Android: otomatis setelah screenshot">
          <Steps
            items={[
              <>Pasang <b>Tap, Tap</b> (gratis) dan atur ketuk dua kali di belakang HP = <b>Screenshot</b>.</>,
              <>Pasang <b>Automate</b> (gratis), buat flow: <b>File monitor</b> folder Screenshots → <b>Delay</b> 2 detik.</>,
              <>
                Lanjut <b>HTTP request</b>: URL otomatis di atas, metode POST, header <span className={code}>Authorization: Bearer TOKENMU</span>,
                content type <span className={code}>image/jpeg</span>, content path = file dari File monitor.
              </>,
              <>Jalankan flow-nya. Setiap screenshot info baru langsung masuk ke folder yang tepat.</>,
            ]}
          />
        </Card>
      </div>

      <BottomNav inboxCount={count ?? 0} />
    </main>
  );
}
