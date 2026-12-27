"use client";

import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeft, Calendar, CheckCircle2, Download, Radio, ShieldCheck, Smartphone, WifiOff } from "lucide-react";

export default function DownloadMobilePage() {
  const apkUrl =
    process.env.NEXT_PUBLIC_APK_DOWNLOAD_URL ||
    "https://github.com/karyaberduaofficial/IT-Workflow/releases/latest/download/nusaops-mobile-v1.1.0.apk";

  return (
    <div className="min-h-screen bg-white text-[#0D1219]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-[#0D1219]">
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Beranda Pelanggan</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-full border border-slate-300 px-3.5 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
            >
              Auto-Login 8 Role
            </Link>
            <Link
              href="/app"
              className="rounded-full bg-[#11161E] px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
            >
              Buka Workspace Web
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-10">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-700">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            <span>NusaOps Mobile v1.1.0 • Sinkron Realtime 2-Arah Web ↔ Mobile</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
            Unduh Aplikasi <span className="border-b-4 border-[#0D1219] pb-0.5">NusaOps Mobile</span> Gratis
          </h1>
          <p className="mx-auto max-w-2xl text-sm text-slate-600">
            Kini mendukung <strong>2 Hak Akses (Pelanggan/Akun Tamu &amp; Auto-Login 8 Role)</strong>, daftar akun &amp;
            login Google, scan QR kabel Blast Radius, catatan cepat Google Keep, serta tombol langsung Google Meet &amp;
            Calendar.
          </p>
        </div>

        {/* Perforated Boarding-Pass Ticket */}
        <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_56px_rgba(13,18,25,0.08)] md:grid-cols-12">
          <div className="flex flex-col justify-between p-7 sm:p-9 md:col-span-8 md:border-r-2 md:border-dashed md:border-slate-300">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0D1219] via-blue-700 to-cyan-500 text-2xl font-black text-white shadow-lg">
                N
              </div>
              <div>
                <h2 className="text-2xl font-black">NusaOps Mobile v1.1.0</h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Pelanggan, Mode Tamu, Auto-Login 8 Role, QR Blast &amp; Ekosistem Google
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={apkUrl}
                className="inline-flex items-center gap-2 rounded-full bg-blue-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-800"
              >
                <Download className="h-4 w-4" />
                <span>Unduh Android APK v1.1.0 (Gratis)</span>
              </a>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50"
              >
                <Smartphone className="h-4 w-4 text-blue-600" />
                <span>Buka Web / PWA</span>
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-slate-100 pt-5 text-xs">
              <div>
                <div className="text-slate-500">Lisensi</div>
                <strong className="text-sm">Gratis &amp; Bebas</strong>
              </div>
              <div>
                <div className="text-slate-500">Platform</div>
                <strong className="text-sm">Android APK &amp; PWA</strong>
              </div>
              <div>
                <div className="text-slate-500">Integrasi</div>
                <strong className="text-sm">8 Aplikasi Google</strong>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-3 bg-slate-50/70 p-7 text-center md:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <QRCodeSVG value={apkUrl} size={156} level="M" />
            </div>
            <div className="text-sm font-extrabold">Scan dari Kamera HP Android</div>
            <p className="text-xs text-slate-500">Unduh langsung file APK resmi rilis terbaru tanpa registrasi.</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {[
            {
              icon: CheckCircle2,
              title: "2 Hak Akses & Auto-Login 8 Role",
              desc: "Klik chip role di layar masuk HP untuk langsung mengisi email & sandi demo, atau masuk sebagai Akun Tamu.",
            },
            {
              icon: Calendar,
              title: "Ekosistem Google Lengkap",
              desc: "Aksi langsung ke Google Calendar, Meet War Room, Keep catatan lapangan, Gmail, Docs, Sheets & Slides.",
            },
            {
              icon: WifiOff,
              title: "Siap Mode Offline Ruang Server",
              desc: "Data rak, kabel QR, dan checklist Work Order tersimpan lokal agar tetap aktif saat tanpa sinyal.",
            },
            {
              icon: ShieldCheck,
              title: "Aman & Audit SHA-384",
              desc: "Kontrol Relay IoT wajib konfirmasi Step-Up 2FA dan seluruh aksi tercatat di Audit Hash-Chain.",
            },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 space-y-2">
                <Icon className="h-5 w-5 text-blue-700" />
                <h3 className="text-sm font-extrabold">{f.title}</h3>
                <p className="text-xs leading-relaxed text-slate-600">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
