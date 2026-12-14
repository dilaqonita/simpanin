import { NextResponse, type NextRequest } from "next/server";

/**
 * Normalnya request "Bagikan" dari Android ditangkap service worker (public/sw.js).
 * Route ini hanya cadangan kalau service worker belum aktif.
 */
export async function POST(req: NextRequest) {
  return NextResponse.redirect(new URL("/tambah?share=gagal", req.url), 303);
}

export async function GET(req: NextRequest) {
  return NextResponse.redirect(new URL("/tambah", req.url), 303);
}
