import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sembunyikan tombol bulat "N" (indikator Next.js) yang muncul saat npm run dev
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
