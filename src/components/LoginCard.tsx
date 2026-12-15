"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Mail, RotateCw } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_LOGIN === "true";

/**
 * Login tanpa password: kirim link ke email → klik link → langsung masuk.
 * (Kalau nanti pakai SMTP sendiri dan template berisi {{ .Token }},
 *  kode angka juga bisa diketik di sini.)
 */
export default function LoginCard({ loginFailed = false, name = "" }: { loginFailed?: boolean; name?: string }) {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "sent">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(
    loginFailed ? "Link login gagal. Buka link dari email di browser yang sama dengan tempat kamu minta link, atau minta link baru." : null,
  );

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Email-nya belum valid.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error } = await createClient().auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setBusy(false);
    if (error) {
      setError(
        error.status === 429
          ? "Terlalu sering minta email. Tunggu sekitar 1 jam lalu coba lagi."
          : "Gagal kirim email. Coba lagi sebentar lagi.",
      );
    } else setStep("sent");
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (code.trim().length < 6) {
      setError("Masukkan kode dari email.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error } = await createClient().auth.verifyOtp({ email, token: code.trim(), type: "email" });
    setBusy(false);
    if (error) setError("Kodenya salah atau sudah kedaluwarsa.");
    else router.refresh();
  }

  async function google() {
    setBusy(true);
    await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  }

  return (
    <div className="w-full text-center">
      <h1 className="text-[25px] font-bold leading-tight tracking-[-0.02em] lg:text-[30px]">
        {step === "email" ? (name ? `Senang kenalan, ${name}!` : "Masuk ke Simpanin") : "Cek email kamu"}
      </h1>
      <p className="mt-1.5 text-[14.5px] font-medium leading-snug text-muted">
        {step === "email"
          ? "Masuk pakai email supaya info kamu tersimpan di HP dan laptop. Tanpa password."
          : "Kodenya ada di email yang barusan dikirim."}
      </p>

      {step === "email" ? (
        <form onSubmit={sendLink} className="mt-6 space-y-3 text-left">
          <label htmlFor="email" className="sr-only">
            Email
          </label>
          <input
            id="email"
            className="input"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError(null);
            }}
          />
          <button className="btn btn-primary h-14 w-full text-base" disabled={busy}>
            {busy ? <LoaderCircle className="size-5 animate-spin" /> : <Mail className="size-5" />}
            Kirim kode masuk
          </button>
          <p className="pt-2 text-center font-hand text-[20px] text-muted">cek inbox, ketik kodenya, beres ♡</p>
        </form>
      ) : (
        <div className="mt-6 space-y-3 text-left">
          {/* Cara utama: ketik kode dari email. Paling aman di HP karena login terjadi di aplikasi ini juga. */}
          <form onSubmit={verify} className="space-y-3">
            <label htmlFor="kode" className="ml-1 block text-[14px] font-semibold">
              Ketik kode angka dari email
            </label>
            <input
              id="kode"
              className="input text-center text-2xl font-bold tracking-[0.4em]"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              maxLength={10}
              placeholder="••••••"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, ""));
                setError(null);
              }}
            />
            <button className="btn btn-primary h-14 w-full text-base" disabled={busy || code.length < 6}>
              {busy && <LoaderCircle className="size-5 animate-spin" />}
              Masuk
            </button>
          </form>

          <div className="glass rounded-[20px] p-4 text-[14px] font-medium leading-snug">
            <p>
              Email dikirim ke <b>{email}</b>. Belum ada? Cek folder <b>Spam</b> atau <b>Promosi</b>.
            </p>
            <p className="mt-2 text-muted">
              Lebih suka klik link? Boleh, tapi buka link-nya di browser yang sama dengan halaman ini. Di HP, link dari
              aplikasi Gmail sering terbuka di browser lain, jadi pakai kode lebih aman.
            </p>
            <button type="button" onClick={() => router.refresh()} className="mt-3 inline-flex items-center gap-1.5 font-bold text-(--m-deep)">
              <RotateCw className="size-4" /> Sudah klik link? Muat ulang
            </button>
          </div>

          <button
            type="button"
            className="w-full text-sm font-semibold text-muted underline"
            onClick={() => {
              setStep("email");
              setCode("");
            }}
          >
            Ganti email
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 rounded-[16px] bg-warn-soft px-4 py-3 text-sm font-semibold text-warn">
          {error}
        </p>
      )}

      {googleEnabled && step === "email" && (
        <>
          <div className="my-4 flex items-center gap-3 text-xs font-semibold text-muted">
            <span className="h-px flex-1 bg-black/10" /> atau <span className="h-px flex-1 bg-black/10" />
          </div>
          <button onClick={google} disabled={busy} className="btn btn-outline h-[52px] w-full">
            <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
              <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
              <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
              <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 38.2 44 33 44 24c0-1.3-.1-2.4-.4-3.5z" />
            </svg>
            Masuk dengan Google
          </button>
        </>
      )}
    </div>
  );
}
