"use client";

import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeft, CheckCircle2, Download, Radio, ShieldCheck, Smartphone, WifiOff } from "lucide-react";

export default function DownloadMobilePage() {
  const apkUrl =
    process.env.NEXT_PUBLIC_APK_DOWNLOAD_URL ||
    "https://github.com/karyaberduaofficial/IT-Workflow/releases/latest/download/nusaops-mobile-v1.0.0.apk";

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Beranda</span>
          </Link>
          <Link
            href="/app"
            className="rounded-md bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            Buka Live Workspace Web
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-8">
        <div className="grid gap-8 lg:grid-cols-12 items-center">
          <div className="space-y-4 lg:col-span-7">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              <span>Data 100% Sinkron Realtime dengan Website</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">Unduh NusaOps Mobile Gratis</h1>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Pendamping lapangan resmi untuk Android &amp; iOS/PWA. Scan QR kabel di ruang server, lihat peringatan
              Blast Radius sebelum mencabut kabel, isi checklist perawatan saat offline, kendalikan Relay IoT dengan
              Step-Up 2FA, dan setujui pengajuan manajemen dari mana saja.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={apkUrl}
                className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <Download className="h-4 w-4" />
                <span>Unduh Android APK (Gratis)</span>
              </a>
              <Link
                href="/app"
                className="inline-flex items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold hover:bg-[var(--bg-subtle)]"
              >
                <Smartphone className="h-4 w-4 text-blue-600" />
                <span>Buka Versi Web / PWA (iOS &amp; Desktop)</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="flex flex-col items-center rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-center space-y-3">
              <div className="rounded-lg border border-[var(--border-hairline)] bg-white p-4">
                <QRCodeSVG value={apkUrl} size={172} level="M" />
              </div>
              <div className="text-sm font-bold">Scan QR dari Kamera HP Android</div>
              <p className="text-xs text-[var(--text-muted)]">
                Unduh langsung file APK resmi rilis terbaru tanpa registrasi dan bebas dipakai siapa saja.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: CheckCircle2,
              title: "Realtime 2 Arah Web ↔ Mobile",
              desc: "Buat tiket, centang checklist Work Order, ubah Relay IoT, atau setujui pengajuan di HP — perubahan langsung muncul di Website dalam hitungan detik.",
            },
            {
              icon: WifiOff,
              title: "Siap Mode Offline Ruang Server",
              desc: "Data rak, kabel, dan checklist tersimpan lokal di perangkat agar tetap dapat dibuka saat berada di ruang server tanpa sinyal.",
            },
            {
              icon: ShieldCheck,
              title: "Aman & Terverifikasi SHA-384",
              desc: "Setiap aksi dari Aplikasi Mobile tercatat pada Audit Log Hash-Chain dengan penanda kanal Mobile App.",
            },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-2"
              >
                <Icon className="h-5 w-5 text-blue-600" />
                <h2 className="text-sm font-bold">{f.title}</h2>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
