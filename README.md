# Simpanin — panduan setup

Simpanin menyimpan info **lomba, beasiswa, dan magang** dari screenshot. AI (Gemini) membaca gambarnya, memilih folder, mengambil tanggal, link, dan detailnya, lalu Uli mengingatkan kamu H-5, H-3, dan H-1 sebelum deadline. Bisa dipakai di Android, iPhone, dan laptop dengan data yang sama.

Stack: **Next.js 16** · **Tailwind CSS 4** · **Supabase** (login, database, gambar) · **Gemini API** · **Web Push** (notifikasi) · font **Plus Jakarta Sans**, **Newsreader**, dan **Caveat** · maskot **Uli**.

---

## A. Kalau sudah pernah setup (pindah dari versi lama)

1. Ekstrak proyek ini ke folder baru.
2. Buka `.env.local` di proyek baru. Hampir semuanya sudah terisi. Isi **dua baris yang masih kosong**, salin dari `.env.local` lamamu:
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `GEMINI_API_KEY`
3. Di terminal (folder proyek baru): `npm install`, lalu `npm run dev`.
4. Di Supabase → **SQL Editor** → **New query**, tempel seluruh isi `supabase/setup.sql`, lalu **Run**. Aman dijalankan ulang: tabel yang sudah ada tidak dihapus, hanya yang belum ada yang dibuat.
5. Buka http://localhost:3000. Data lamamu tetap ada.

Kalau sudah online di Vercel: masukkan juga isi `.env.local` ke **Vercel → Settings → Environment Variables** (terutama 4 baris baru: `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `CRON_SECRET`), lalu deploy ulang.

---

## B. Setup dari nol

### 1. Siapkan alat
Node.js versi LTS (https://nodejs.org), VS Code, Git, serta akun GitHub, Supabase, Vercel, dan Google AI Studio.

### 2. Supabase
1. https://supabase.com/dashboard → **New project** (region Singapore).
2. **SQL Editor** → **New query** → tempel isi `supabase/setup.sql` → **Run**.
3. **Authentication → URL Configuration**: Site URL `http://localhost:3000`, lalu **Add URL** `http://localhost:3000/**` di Redirect URLs.
4. **Project Settings → API Keys**: ambil Project URL, Publishable key, dan Secret key.

Template email tidak perlu diubah. Login memakai link "Confirm email address" / "Log In" dari email bawaan Supabase.

### 3. Gemini
https://aistudio.google.com → **Get API key** → **Create API key**.

### 4. `.env.local`
Salin `.env.example` menjadi `.env.local` lalu isi semuanya. Kunci notifikasi dibuat dengan `npx web-push generate-vapid-keys`, dan `CRON_SECRET` diisi kata acak bebas.
File `.env.local` tidak ikut ke GitHub (sudah diatur di `.gitignore`). Jangan pernah tempel isinya di chat atau media sosial.

### 5. Jalankan
```bash
npm install
npm run dev
```

### 6. Online-kan di Vercel (wajib untuk HP dan notifikasi)
1. Push proyek ke GitHub.
2. https://vercel.com/new → pilih repo → isi **Environment Variables** dengan semua isi `.env.local` → **Deploy**.
3. Di Supabase → **URL Configuration**: Site URL = alamat Vercel, dan tambahkan Redirect URL `https://alamat-vercel-mu/**`.

`vercel.json` sudah mengatur pengecekan pengingat **setiap hari jam 07.00 WIB**.

---

## C. Memakai di HP

**Android (termasuk Vivo).** Buka alamat Vercel di **Chrome** → menu ⋮ → **Instal aplikasi**. Setelah screenshot, ketuk **Bagikan** di pratinjau kecil → **Simpanin**. Bisa juga pilih beberapa screenshot di galeri lalu bagikan bersamaan (maks. 10).

**Android otomatis setelah screenshot.** Profil → buat **token pribadi**. Pasang **Tap, Tap** (ketuk dua kali di belakang HP = Screenshot) dan **Automate**, buat flow *File monitor* folder Screenshots → *Delay* 2 detik → *HTTP request* POST ke `…/api/scan?auto=1` dengan header `Authorization: Bearer TOKENMU`, content type `image/jpeg`, content path = file dari File monitor. Screenshot yang bukan info lomba, beasiswa, atau magang dibuang otomatis.

**iPhone (ketuk belakang 3x).** Buka di Safari → Bagikan → **Tambah ke Layar Utama**. Profil → buat token. App **Pintasan**: Ambil Jepretan Layar → Ubah Ukuran Gambar (lebar 1200) → Konversi Gambar ke JPEG → Dapatkan Isi URL (POST ke URL otomatis, header `Authorization` = `Bearer TOKENMU`, isi Formulir field **File** bernama `image`) → Dapatkan Nilai Kamus `message` → Tampilkan Pemberitahuan. Lalu Pengaturan → Aksesibilitas → Sentuh → **Ketuk Belakang** → Ketuk Tiga Kali → pilih pintasannya.

**Laptop.** Buka alamat yang sama, tekan **Win+Shift+S**, lalu **Ctrl+V** di halaman Tambah info. Bisa juga seret gambar ke kotak upload.

**Notifikasi.** Profil → **Pengingat deadline** → **Nyalakan** → **Coba notifikasi**. Di iPhone, Simpanin harus dipasang ke layar utama dulu (iOS 16.4+). Nada khas "Sim-pa-nin" diputar di dalam aplikasi; suara di bar notifikasi memakai suara bawaan HP karena aplikasi web belum boleh memasang suara sendiri.

---

## D. Cara kerja singkat

- **Suasana warna** (Langit, Lavender, Embun, Sakura) berganti setiap aplikasi dibuka. Atur di `src/app/globals.css` (blok `[data-mood=...]`) dan daftar di `src/app/layout.tsx`.
- **AI yakin** (kategori jelas, ada judul dan deadline) → langsung tersimpan. **AI ragu** → masuk **Cek** untuk kamu periksa.
- **Deadline lewat** → poster jadi hitam-putih dan berlabel "Sudah ditutup", lalu **dihapus otomatis 30 hari kemudian** beserta screenshot-nya (`AUTO_DELETE_DAYS` di `src/lib/dates.ts`).

## Struktur proyek

```
supabase/setup.sql          → semua tabel, izin, bucket gambar, tabel notifikasi
src/app/globals.css         → warna, suasana, tombol, kartu kaca
src/components/Decor.tsx    → langit, awan, ilustrasi bukit, map folder, ikon bergambar
src/components/Maskot.tsx   → Uli
src/components/Landing.tsx  → layar pembuka (splash, sambutan, nama, masuk)
src/components/Board.tsx    → beranda
src/components/UploadZone.tsx → upload & proses scan
src/components/ItemForm.tsx → detail, cek, dan ubah info
src/app/api/scan/route.ts   → terima gambar → Gemini → database
src/app/api/cron/reminders  → pengingat H-5, H-3, H-1 (dipanggil Vercel Cron)
src/lib/gemini.ts           → prompt & skema data AI
src/lib/categories.ts       → kategori + kolom khusus
public/sw.js                → menu Bagikan Android + notifikasi
```

## Kalau ada masalah

- **Email login tidak datang**: cek Spam/Promosi. Email bawaan Supabase dibatasi beberapa per jam.
- **Klik link tapi kembali ke halaman masuk**: buka link di browser yang sama, dan pastikan Redirect URL sudah ditambahkan.
- **"Gagal menyimpan data" / permission denied**: jalankan ulang `supabase/setup.sql`.
- **AI belum bisa membaca**: cek `GEMINI_API_KEY`, atau ganti `GEMINI_MODEL`.
- **Simpanin tidak muncul di menu Bagikan**: install dari Chrome dan pakai alamat https (Vercel).
- **Notifikasi tidak muncul**: harus di versi online (https), izin notifikasi diizinkan, dan 4 kunci notifikasi sudah ada di Vercel.

## Sebelum dikomersialkan

Vercel Hobby hanya untuk non-komersial (pindah ke Pro). Gemini free tier boleh memakai data untuk melatih model (aktifkan billing). Supabase Free dijeda kalau seminggu tidak aktif. Pasang SMTP sendiri untuk email login, dan siapkan Kebijakan Privasi.
