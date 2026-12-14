"use client";

import { useEffect, useState } from "react";
import { BellOff, BellRing, LoaderCircle, Volume2 } from "lucide-react";
import { playJingle } from "@/lib/sound";

type State = "cek" | "tidak-didukung" | "ditolak" | "mati" | "nyala";

function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

/** Tombol nyalakan/matikan pengingat deadline (H-5, H-3, H-1) di perangkat ini. */
export default function NotifToggle() {
  const [state, setState] = useState<State>("cek");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        setState("tidak-didukung");
        return;
      }
      if (Notification.permission === "denied") return setState("ditolak");
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      setState(sub ? "nyala" : "mati");
    })();
  }, []);

  async function turnOn() {
    setBusy(true);
    setMsg(null);
    try {
      const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!key) throw new Error("Kunci notifikasi (VAPID) belum diisi di .env");
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        setState(perm === "denied" ? "ditolak" : "mati");
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(key) }));
      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(sub.toJSON()),
      });
      if (!res.ok) throw new Error("Gagal menyimpan izin notifikasi");
      setState("nyala");
      playJingle();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Gagal menyalakan notifikasi");
    } finally {
      setBusy(false);
    }
  }

  async function turnOff() {
    setBusy(true);
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      await fetch("/api/push/subscribe", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ endpoint: sub.endpoint }),
      });
      await sub.unsubscribe();
    }
    setState("mati");
    setBusy(false);
  }

  async function test() {
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/push/test", { method: "POST" });
    const json = await res.json().catch(() => ({}));
    setMsg(res.ok ? "Notifikasi percobaan dikirim. Cek bar notifikasi ya." : json.error || "Gagal mengirim");
    setBusy(false);
  }

  if (state === "cek") return <LoaderCircle className="size-5 animate-spin text-muted" />;

  return (
    <div className="space-y-3">
      {state === "tidak-didukung" && (
        <p className="text-[15px] font-semibold">
          Browser ini belum mendukung notifikasi. Di iPhone, pasang Simpanin ke layar utama dulu lalu buka dari sana.
        </p>
      )}
      {state === "ditolak" && (
        <p className="text-[15px] font-semibold">
          Notifikasi diblokir. Buka pengaturan situs di browser, izinkan notifikasi untuk Simpanin, lalu muat ulang.
        </p>
      )}
      {state === "mati" && (
        <button type="button" onClick={turnOn} disabled={busy} className="btn btn-primary h-14 w-full text-base">
          {busy ? <LoaderCircle className="size-5 animate-spin" /> : <BellRing className="size-5" />}
          Nyalakan pengingat deadline
        </button>
      )}
      {state === "nyala" && (
        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" onClick={test} disabled={busy} className="btn btn-primary">
            <BellRing className="size-[18px]" /> Coba notifikasi
          </button>
          <button type="button" onClick={turnOff} disabled={busy} className="btn btn-outline">
            <BellOff className="size-[18px]" /> Matikan
          </button>
        </div>
      )}
      <button type="button" onClick={playJingle} className="inline-flex items-center gap-1.5 text-sm font-extrabold underline underline-offset-4">
        <Volume2 className="size-4" /> Dengar nada khas Simpanin
      </button>
      {msg && <p className="text-sm font-bold">{msg}</p>}
    </div>
  );
}
