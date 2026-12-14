"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { Check, ImagePlus, LoaderCircle, PencilLine, TriangleAlert } from "lucide-react";
import Maskot from "./Maskot";
import { FolderArt, Sparkle } from "./Decor";
import { CATEGORIES, type CategoryKey } from "@/lib/categories";
import { formatDate } from "@/lib/dates";
import { playJingle } from "@/lib/sound";

type Result = { id: string; category: CategoryKey; title: string; deadline: string | null; reviewed: boolean };
type Job = {
  key: string;
  preview: string;
  status: "antri" | "baca" | "selesai" | "cek" | "gagal";
  result?: Result;
  error?: string;
};

/** Perkecil gambar sebelum upload (hemat kuota & lebih cepat). */
async function compress(file: Blob): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const max = 2000;
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale);
    const h = Math.round(bmp.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bmp, 0, 0, w, h);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

async function scanOne(file: Blob): Promise<Result> {
  const small = await compress(file);
  const fd = new FormData();
  fd.append("image", small, "screenshot.jpg");
  // quick=1: kalau AI yakin, langsung disimpan ke folder tanpa harus dicek dulu
  const res = await fetch("/api/scan?quick=1", { method: "POST", body: fd });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.id) throw new Error(json.error || "Gagal memproses gambar.");
  return json as Result;
}

function JobList({ jobs }: { jobs: Job[] }) {
  return (
    <ul className="mt-4 space-y-2 text-left">
      {jobs.map((j) => {
        const c = j.result ? CATEGORIES[j.result.category] : null;
        return (
          <li key={j.key} className="glass-strong flex items-center gap-3 rounded-[18px] p-2 pr-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={j.preview} alt="" className="h-14 w-11 shrink-0 rounded-[10px] object-cover object-top" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{j.result?.title ?? (j.status === "gagal" ? "Gagal dibaca" : "Menunggu...")}</p>
              <p className="text-xs font-medium text-muted">
                {j.status === "selesai" && c
                  ? `Masuk ${c.label}`
                  : j.status === "cek"
                    ? "Perlu kamu cek"
                    : j.status === "gagal"
                      ? j.error
                      : j.status === "baca"
                        ? "Sedang dibaca"
                        : "Antri"}
              </p>
            </div>
            {j.status === "baca" && <LoaderCircle className="size-5 shrink-0 animate-spin text-muted" />}
            {j.status === "selesai" && <Check className="size-5 shrink-0 text-ok" strokeWidth={3} />}
            {j.status === "cek" && j.result && (
              <Link href={`/item/${j.result.id}`} className="chip shrink-0 bg-lomba-soft text-lomba-ink">
                Cek
              </Link>
            )}
            {j.status === "gagal" && <TriangleAlert className="size-5 shrink-0 text-warn" />}
          </li>
        );
      })}
    </ul>
  );
}

const MESSAGES = ["Uli lagi baca posternya...", "Nyari tanggal deadline...", "Nentuin masuk folder mana...", "Dikit lagi..."];

export default function UploadZone() {
  const router = useRouter();
  const params = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [msgIdx, setMsgIdx] = useState(0);
  const [dragging, setDragging] = useState(false);

  const busy = jobs.some((j) => j.status === "antri" || j.status === "baca");

  const handleFiles = useCallback(
    async (input: (Blob | null | undefined)[]) => {
      const files = input.filter((f): f is Blob => !!f && f.type.startsWith("image/")).slice(0, 10);
      if (files.length === 0) {
        if (input.length) setError("File-nya harus gambar ya (PNG atau JPG).");
        return;
      }
      setError(null);
      const list: Job[] = files.map((f, i) => ({
        key: `${Date.now()}-${i}`,
        preview: URL.createObjectURL(f),
        status: "antri",
      }));
      setJobs(list);

      for (let i = 0; i < files.length; i++) {
        setJobs((js) => js.map((j, k) => (k === i ? { ...j, status: "baca" } : j)));
        try {
          const result = await scanOne(files[i]);
          setJobs((js) => js.map((j, k) => (k === i ? { ...j, status: result.reviewed ? "selesai" : "cek", result } : j)));
          if (files.length === 1 && result.reviewed) playJingle();
          // Satu gambar dan AI ragu → langsung buka halaman cek
          if (files.length === 1 && !result.reviewed) {
            router.push(`/item/${result.id}?baru=1`);
            return;
          }
        } catch (e) {
          setJobs((js) =>
            js.map((j, k) => (k === i ? { ...j, status: "gagal", error: e instanceof Error ? e.message : "Gagal" } : j)),
          );
        }
      }
      if (files.length > 1) playJingle();
      router.refresh();
    },
    [router],
  );

  // Gambar dari menu "Bagikan" Android (dititipkan service worker), bisa lebih dari satu
  useEffect(() => {
    if (params.get("share") !== "1" || !("caches" in window)) return;
    (async () => {
      const cache = await caches.open("simpanin-share");
      const keys = await cache.keys();
      const blobs: Blob[] = [];
      for (const req of keys) {
        const res = await cache.match(req);
        if (res) blobs.push(await res.blob());
        await cache.delete(req);
      }
      if (blobs.length) handleFiles(blobs);
    })();
  }, [params, handleFiles]);

  // Ctrl+V / Cmd+V di laptop
  useEffect(() => {
    function onPaste(e: ClipboardEvent) {
      const files = Array.from(e.clipboardData?.items ?? [])
        .filter((i) => i.type.startsWith("image/"))
        .map((i) => i.getAsFile());
      if (files.length) handleFiles(files);
    }
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [handleFiles]);

  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setMsgIdx((i) => (i + 1) % MESSAGES.length), 1800);
    return () => clearInterval(t);
  }, [busy]);

  const reset = () => {
    setJobs([]);
    setError(null);
  };

  const doneCount = jobs.filter((j) => j.status !== "antri" && j.status !== "baca").length;
  const current = Math.min(jobs.length, doneCount + 1);

  /* ---------- Sedang dibaca (satu atau banyak) ---------- */
  if (busy) {
    return (
      <div className="glass rounded-[30px] p-5 text-center" aria-live="polite">
        <div className="relative mx-auto grid h-[260px] max-w-[320px] place-items-center">
          <div className="absolute size-[240px] rounded-full bg-gradient-to-b from-white/80 to-(--m-soft) shadow-[inset_0_2px_18px_rgba(255,255,255,.9)]" />
          <motion.div
            className="absolute size-[210px] rounded-full border-[8px] border-white/60"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          />
          <div className="absolute bottom-6 h-12 w-[250px] rounded-[50%] border-[5px] border-white/70 bg-(--m-soft)/40" />
          {jobs.slice(0, 2).map((j, i) => (
            <motion.div
              key={j.key}
              className={`absolute top-6 rounded-2xl bg-white/90 p-1.5 shadow-sm ${i === 0 ? "left-0 -rotate-[10deg]" : "right-0 rotate-[8deg]"}`}
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.5 }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={j.preview} alt="" className="h-20 w-14 rounded-xl object-cover object-top" />
            </motion.div>
          ))}
          <motion.div className="relative" animate={{ y: [0, -6, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
            <Maskot size={150} />
          </motion.div>
        </div>
        <motion.p key={msgIdx} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-1 text-[18px] font-semibold">
          {MESSAGES[msgIdx]}
        </motion.p>
        <p className="text-[56px] font-extrabold leading-none tracking-[-0.04em]">
          {current}/{jobs.length}
        </p>
        <p className="mt-1 text-[13.5px] font-medium text-muted">Biasanya selesai dalam 10 detik per gambar</p>
        {jobs.length > 1 && <JobList jobs={jobs} />}
      </div>
    );
  }

  /* ---------- Satu gambar: berhasil disimpan ---------- */
  if (jobs.length === 1 && jobs[0].status === "selesai" && jobs[0].result) {
    const r = jobs[0].result;
    const c = CATEGORIES[r.category];
    return (
      <motion.div initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass rounded-[30px] p-6 text-center" aria-live="polite">
        <div className="relative mx-auto w-fit">
          <Sparkle className="absolute -left-7 top-4 size-4" />
          <Sparkle className="absolute -right-6 top-12 size-3" color="var(--m-a1)" />
          <motion.div initial={{ y: 20 }} animate={{ y: [20, -10, 0] }} transition={{ duration: 0.6 }}>
            <Maskot size={130} mood="wink" />
          </motion.div>
        </div>
        <p className="mt-2 text-[24px] font-bold">Tersimpan di {c.label}!</p>
        <p className="font-hand text-[21px] text-muted">Uli jagain deadlinenya ♡</p>
        <Link href={`/item/${r.id}`} className="glass-strong mt-4 flex items-center gap-3 rounded-[22px] p-3 text-left">
          <FolderArt kind={r.category} className="!w-16 shrink-0" />
          <span className="min-w-0">
            <span className="line-clamp-2 font-bold leading-snug">{r.title}</span>
            <span className={`text-sm font-semibold ${c.ink}`}>{r.deadline ? `Tutup ${formatDate(r.deadline)}` : "Tanpa deadline"}</span>
          </span>
        </Link>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <Link href={`/item/${r.id}`} className="btn btn-outline">
            <PencilLine className="size-4" /> Lihat detail
          </Link>
          <button type="button" onClick={reset} className="btn btn-primary">
            Scan lagi
          </button>
        </div>
        <Link href="/" className="mt-4 inline-block text-sm font-bold text-muted underline underline-offset-4">
          Ke beranda
        </Link>
      </motion.div>
    );
  }

  /* ---------- Banyak gambar: selesai ---------- */
  if (jobs.length > 1) {
    const done = jobs.filter((j) => j.status === "selesai").length;
    return (
      <div className="glass rounded-[30px] p-5" aria-live="polite">
        <div className="flex items-center gap-3">
          <Maskot size={64} mood="wink" />
          <div>
            <p className="text-xl font-bold">Selesai!</p>
            <p className="text-sm font-medium text-muted">
              {done} dari {jobs.length} screenshot langsung tersimpan
            </p>
          </div>
        </div>
        <JobList jobs={jobs} />
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button type="button" onClick={reset} className="btn btn-outline">
            Scan lagi
          </button>
          <Link href="/" className="btn btn-primary">
            Lihat beranda
          </Link>
        </div>
      </div>
    );
  }

  /* ---------- Belum ada gambar ---------- */
  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(Array.from(e.dataTransfer.files ?? []));
        }}
        className={`glass relative flex min-h-[430px] flex-col rounded-[30px] p-5 transition lg:min-h-[480px] lg:p-7 ${dragging ? "ring-4 ring-(--m-a1)" : ""}`}
      >
        <p className="text-[18px] font-semibold lg:text-[21px]">{dragging ? "Lepas di sini ya" : "Info apa yang mau kamu simpan?"}</p>
        <p className="mt-1.5 text-[14.5px] font-medium leading-snug text-faint">
          Pilih screenshot poster atau postingan. Bisa sampai 10 sekaligus.
          <span className="hidden lg:inline"> Bisa juga seret gambar ke sini atau tekan Ctrl+V.</span>
        </p>

        <button type="button" onClick={() => inputRef.current?.click()} className="flex flex-1 flex-col items-center justify-center py-6" aria-label="Pilih screenshot">
          <span className="relative">
            <Sparkle className="absolute -left-8 top-2 size-4" />
            <Sparkle className="absolute -right-6 top-10 size-3" color="var(--m-a1)" />
            <Sparkle className="absolute -left-4 bottom-8 size-3" color="var(--m-a1)" />
            <Sparkle className="absolute -right-10 bottom-2 size-4" />
            <Maskot size={130} mood="wink" className="lg:size-[160px]" />
          </span>
          <span className="mt-2 -rotate-[5deg] font-hand text-[22px] leading-none text-muted">
            Uli siap baca
            <br />
            tanggalnya ♡
          </span>
        </button>

        <button type="button" onClick={() => inputRef.current?.click()} className="btn btn-primary h-14 w-full text-base">
          <ImagePlus className="size-5" /> Pilih dari galeri
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          handleFiles(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
      {!error && params.get("share") === "gagal" && (
        <p role="alert" className="glass-strong mt-3 rounded-[18px] px-4 py-3 text-sm font-semibold text-warn">
          Gambar dari menu Bagikan belum tertangkap. Pilih gambarnya lewat tombol di atas.
        </p>
      )}
      {error && (
        <p role="alert" className="glass-strong mt-3 rounded-[18px] px-4 py-3 text-sm font-semibold text-warn">
          {error}
        </p>
      )}
    </div>
  );
}
