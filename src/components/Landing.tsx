"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Maskot, { UliFace } from "./Maskot";
import { Cloud, Scene, Sparkle } from "./Decor";
import LoginCard from "./LoginCard";

type Step = "splash" | "welcome" | "name" | "login";

const NAME_KEY = "simpanin:name";
const SEEN_KEY = "simpanin:onboarded";

function readStore(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

const fade = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -16 },
  transition: { duration: 0.35 },
};

/** Layar pembuka untuk yang belum login: splash → sambutan → kenalan → masuk. */
export default function Landing({ loginFailed = false }: { loginFailed?: boolean }) {
  const [step, setStep] = useState<Step>(loginFailed ? "login" : "splash");
  const [name, setName] = useState("");

  function afterSplash() {
    const saved = readStore(NAME_KEY);
    if (saved) setName(saved);
    setStep(readStore(SEEN_KEY) ? "login" : "welcome");
  }

  // Splash tampil sebentar lalu lanjut sendiri
  useEffect(() => {
    if (step !== "splash") return;
    const t = setTimeout(afterSplash, 1800);
    return () => clearTimeout(t);
  }, [step]);

  function saveName(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    try {
      localStorage.setItem(NAME_KEY, n);
      localStorage.setItem(SEEN_KEY, "1");
    } catch {}
    setStep("login");
  }

  return (
    <AnimatePresence mode="wait">
      {step === "splash" && (
        <motion.button
          key="splash"
          type="button"
          onClick={afterSplash}
          aria-label="Lanjut"
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 overflow-hidden"
          style={{ background: "linear-gradient(180deg, var(--m-a1), var(--m-a2))" }}
        >
          <Cloud className="absolute -left-10 top-24 w-[160px] lg:left-[10%] lg:w-[240px]" opacity={0.35} />
          <Cloud className="absolute -right-12 bottom-32 w-[170px] lg:right-[10%] lg:w-[260px]" opacity={0.3} />
          <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 12 }}>
            <UliFace size={190} />
          </motion.div>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="font-serif text-[54px] font-medium leading-none text-white"
          >
            Simpanin
          </motion.p>
        </motion.button>
      )}

      {step === "welcome" && (
        <motion.main key="welcome" {...fade} className="relative flex min-h-dvh flex-col items-center overflow-hidden px-8 pt-[14vh] text-center">
          <h1 className="font-serif text-[58px] font-medium leading-none tracking-[-0.01em] lg:text-[84px]">Simpanin</h1>
          <p className="mt-4 max-w-xs text-[15.5px] font-medium leading-snug text-muted lg:max-w-md lg:text-lg">
            Tempat aman buat info lomba, beasiswa, dan magang yang kamu screenshot.
          </p>
          <p className="mt-3 -rotate-3 font-hand text-[23px] text-(--m-deep) lg:text-[28px]">nggak ada lagi deadline kelewat ♡</p>
          <button type="button" onClick={() => setStep("name")} className="btn btn-primary relative z-10 mt-7 h-14 w-44 text-base">
            Mulai
          </button>
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[44vh] min-h-[300px]"
            style={{ maskImage: "linear-gradient(180deg, transparent 0%, #000 30%)", WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 30%)" }}
          >
            <Scene />
          </div>
          <motion.div
            initial={{ y: 200 }}
            animate={{ y: 0 }}
            transition={{ type: "spring", stiffness: 120, damping: 14, delay: 0.15 }}
            className="pointer-events-none absolute bottom-[6vh] left-1/2 -translate-x-1/2"
          >
            <Maskot size={230} className="lg:size-[300px]" />
          </motion.div>
        </motion.main>
      )}

      {step === "name" && (
        <motion.main key="name" {...fade} className="flex min-h-dvh items-center justify-center px-6 py-10">
          <form onSubmit={saveName} className="flex w-full max-w-sm flex-col items-center text-center">
            <motion.div className="relative" animate={{ rotate: [0, -6, 6, 0] }} transition={{ duration: 1.2, delay: 0.4 }}>
              <Sparkle className="absolute -left-6 top-6 size-4" />
              <Sparkle className="absolute -right-5 top-16 size-3" color="var(--m-a1)" />
              <Maskot size={180} />
            </motion.div>
            <p className="mt-3 text-[25px] font-bold leading-tight tracking-[-0.02em]">
              Hai! Aku Uli.
              <br />
              Nama kamu siapa?
            </p>
            <label htmlFor="nama" className="sr-only">
              Nama kamu
            </label>
            <input
              id="nama"
              autoFocus
              autoComplete="given-name"
              className="input mt-6"
              placeholder="Ketik nama kamu"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={30}
            />
            <button className="btn btn-primary mt-3 h-14 w-full text-base" disabled={!name.trim()}>
              Lanjut
            </button>
            <button type="button" onClick={() => setStep("login")} className="mt-5 text-sm font-bold text-(--m-deep) underline underline-offset-4">
              Sudah punya akun? Langsung masuk
            </button>
          </form>
        </motion.main>
      )}

      {step === "login" && (
        <motion.main key="login" {...fade} className="flex min-h-dvh items-center justify-center px-6 py-10">
          <div className="w-full max-w-md">
            <Maskot size={120} mood="wink" className="mx-auto" />
            <div className="mt-3">
              <LoginCard loginFailed={loginFailed} name={name.trim()} />
            </div>
          </div>
        </motion.main>
      )}
    </AnimatePresence>
  );
}
