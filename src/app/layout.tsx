import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/caveat";
import "./globals.css";
import SwRegister from "@/components/SwRegister";
import { Sky } from "@/components/Decor";

/** Pilih suasana warna sebelum halaman tampil: berganti setiap aplikasi dibuka (per sesi). */
const MOOD_SCRIPT = `(function(){try{var T=["langit","lavender","embun","sakura"];var t=sessionStorage.getItem("simpanin:mood");if(T.indexOf(t)<0){var i=parseInt(localStorage.getItem("simpanin:mood-i")||"-1",10);i=(isNaN(i)?0:i+1)%T.length;localStorage.setItem("simpanin:mood-i",String(i));t=T[i];sessionStorage.setItem("simpanin:mood",t);}document.documentElement.dataset.mood=t;}catch(e){}})();`;

export const metadata: Metadata = {
  title: "Simpanin — simpan info lomba, beasiswa, magang",
  description:
    "Screenshot info lomba, beasiswa, atau magang, lalu biarkan AI merapikannya ke folder lengkap dengan deadline.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Simpanin",
    statusBarStyle: "default",
  },
  icons: {
    // Ikon di tab browser: Uli tanpa kotak (latar transparan)
    icon: [
      { url: "/icons/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/favicon-48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#e6f1ff",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOOD_SCRIPT }} />
      </head>
      <body className="relative min-h-full">
        <Sky />
        {children}
        <SwRegister />
      </body>
    </html>
  );
}
