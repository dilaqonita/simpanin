"use client";

import { useEffect } from "react";
import { playJingle } from "@/lib/sound";

/**
 * Mendaftarkan service worker (install, menu Bagikan, notifikasi),
 * memutar nada saat notifikasi masuk, dan menyamakan warna bar status dengan suasana sesi.
 */
export default function SwRegister() {
  useEffect(() => {
    const top = getComputedStyle(document.documentElement).getPropertyValue("--m-top").trim();
    const meta = document.querySelector('meta[name="theme-color"]');
    if (top && meta) meta.setAttribute("content", top);

    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
    const onMsg = (e: MessageEvent) => {
      if (e.data?.type === "simpanin:jingle") playJingle();
    };
    navigator.serviceWorker.addEventListener("message", onMsg);
    return () => navigator.serviceWorker.removeEventListener("message", onMsg);
  }, []);
  return null;
}
