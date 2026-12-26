"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Download,
  ExternalLink,
  Layers,
  Lock,
  Network,
  Radio,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

const LAYERS = [
  { code: "L1 • IOT-RCKB-01", name: "Sensor Suhu & PDU Rack B", metric: "26,4°C • 2,4 kW", ok: true },
  { code: "L2 • #CBL-042", name: "Kabel UTP Cat6A (Switch P14 ↔ Node-2)", metric: "10 Gbps Full-Duplex", ok: true },
  { code: "L3 • HW-DELL-02", name: "Server Dell PowerEdge R740 (Rack B U20)", metric: "RAID-10 • 420 Watt", ok: true },
  { code: "L4 • VM-PROD-DB", name: "VM prod-db-01 (Proxmox HA Cluster)", metric: "CPU 34% • RAM 62%", ok: true },
  { code: "L5 • DB-PG-ERP", name: "PostgreSQL Transaksi Utama (Primary)", metric: "Backup 02:00 Valid", ok: true },
  { code: "L6 • SW-ERP", name: "Web ERP & API Pembayaran Kantor", metric: "Uptime 99,94%", ok: true },
];

const ROLE_TABS = [
  {
    id: "sysadmin",
    label: "SysAdmin & Jaringan",
    title: "Peta 6 Lapisan, Visual Rack 42U & Pelacak Kabel QR",
    desc: "Simulasikan Blast Radius sebelum mencabut kabel, pantau port switch via SNMPv3/LLDP, dan cek peta IPAM tanpa spreadsheet.",
  },
  {
    id: "helpdesk",
    label: "IT Support / Helpdesk",
    title: "Portal Client Ramah Non-IT & Kokpit Tiket Terhubung Aset",
    desc: "Karyawan melapor cukup dengan klik perangkat miliknya; teknisi langsung melihat garansi, riwayat servis, dan saran AI Knowledge Base.",
  },
  {
    id: "devops",
    label: "Developer & DevOps",
    title: "Observability Crosshair Sinkron & Verifikasi Backup DB",
    desc: "Korelasi suhu ruang server, latensi API, dan validasi otomatis ukuran & checksum backup database harian dalam satu layar.",
  },
  {
    id: "maintenance",
    label: "Teknisi Perawatan",
    title: "Work Order Preventif, QR Check-In & Stok Sparepart",
    desc: "Jadwal perawatan rutin maupun berbasis kondisi IoT, bukti foto sebelum–sesudah, dan alarm stok baterai UPS/SSD menipis.",
  },
  {
    id: "executive",
    label: "Manajemen & FinOps",
    title: "True Cost IT Termasuk Listrik Ruang Server IoT",
    desc: "Ringkasan Uptime SLA, MTTR, biaya Cloud + Lisensi + listrik PLN real-time dari sensor PDU, serta kotak persetujuan 1-klik.",
  },
  {
    id: "personal",
    label: "Individu & MSP",
    title: "Skalabel dari Homelab Solo hingga Multi-Klien Enterprise",
    desc: "Gratis untuk freelancer/homelab, atau kelola banyak perusahaan klien sekaligus dalam 1 dashboard MSP berisolasi PostgreSQL RLS.",
  },
];

export default function HomePage() {
  const [activeRole, setActiveRole] = useState(ROLE_TABS[0].id);
  const [simBlast, setSimBlast] = useState(false);
  const figmaUrl = process.env.NEXT_PUBLIC_FIGMA_PROTOTYPE_URL || "";
  const currentTab = ROLE_TABS.find((t) => t.id === activeRole) ?? ROLE_TABS[0];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700 text-sm font-extrabold text-white">
              N
            </div>
            <span className="text-base font-bold tracking-tight">NusaOps</span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[var(--text-secondary)]">
            <a href="#fitur" className="hover:text-[var(--text-primary)]">6 Lapisan</a>
            <a href="#role" className="hover:text-[var(--text-primary)]">Solusi per Role</a>
            <a href="#keamanan" className="hover:text-[var(--text-primary)]">Keamanan</a>
            <a href="#harga" className="hover:text-[var(--text-primary)]">Harga SaaS</a>
            <Link href="/download" className="hover:text-blue-600">Unduh App Mobile</Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {figmaUrl ? (
              <a
                href={figmaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold hover:bg-[var(--bg-subtle)]"
              >
                <span>Prototype Figma</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : null}
            <Link
              href="/app"
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              <span>Buka Live Workspace</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-600/30 bg-blue-600/10 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              <span>Realtime Sync Web ↔ Aplikasi Mobile Android &amp; PWA</span>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">
              Satu Peta Hidup untuk Seluruh Infrastruktur IT &amp; IoT Anda
            </h1>

            <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Hubungkan sensor IoT ruang server, jalur kabel QR, perangkat keras, server, database, hingga aplikasi
              bisnis beserta Helpdesk, Perawatan, dan FinOps dalam satu platform realtime untuk Individu, Tim Kantor,
              dan Enterprise/MSP.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/app"
                className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <span>Jelajahi Live Workspace</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/download"
                className="inline-flex items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold hover:bg-[var(--bg-subtle)]"
              >
                <Download className="h-4 w-4 text-blue-600" />
                <span>Unduh Aplikasi Mobile Gratis</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-medium text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" /> Outbound-Only Agent
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-emerald-600" /> PostgreSQL RLS &amp; SHA-384
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="h-4 w-4 text-emerald-600" /> Mobile Offline-First QR
              </span>
            </div>
          </div>

          {/* Interactive Hero Preview: Live 6-Layer Dependency Chain */}
          <div id="fitur" className="lg:col-span-6">
            <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <div>
                  <div className="text-xs font-bold">Live 6-Layer Dependency Chain • Rack B</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Uji simulasi dampak jika Kabel #CBL-042 terputus
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSimBlast((v) => !v)}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    simBlast
                      ? "border-red-500 bg-red-600 text-white"
                      : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:border-blue-600"
                  }`}
                >
                  {simBlast ? "Reset Simulasi" : "Uji Blast Radius #CBL-042"}
                </button>
              </div>

              <div className="space-y-2">
                {LAYERS.map((l, idx) => {
                  const impacted = simBlast && idx >= 1;
                  return (
                    <div
                      key={l.code}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-xs transition-colors ${
                        impacted
                          ? "border-red-500/60 bg-red-500/10"
                          : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-[10.5px] font-bold text-blue-600 dark:text-blue-400">
                          {l.code}
                        </div>
                        <div className="truncate font-semibold">{l.name}</div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="hidden sm:inline font-mono text-[11px] text-[var(--text-muted)]">
                          {l.metric}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                            impacted
                              ? "bg-red-600 text-white"
                              : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          }`}
                        >
                          {impacted ? (idx === 1 ? "Dicabut" : "Terdampak") : "Sehat"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Role Showcase Tabs */}
      <section id="role" className="border-y border-[var(--border-hairline)] bg-[var(--bg-surface)] py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Dirancang Nyaman untuk Setiap Role</h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Menu, dashboard, dan izin akses otomatis beradaptasi bagi Client non-IT hingga SysAdmin dan Direksi.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {ROLE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveRole(tab.id)}
                className={`rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  activeRole === tab.id
                    ? "border-blue-600 bg-blue-700 text-white"
                    : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6">
            <div className="max-w-2xl space-y-2">
              <h3 className="text-base font-bold">{currentTab.title}</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{currentTab.desc}</p>
            </div>
            <Link
              href={`/app?role=${currentTab.id}`}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              <span>Buka Tampilan {currentTab.label}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Security & Zero-Trust */}
      <section id="keamanan" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-6">
          <h2 className="text-xl font-bold tracking-tight">Keamanan 7 Lapis Berbasis Zero-Trust</h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Dibangun untuk melindungi aset infrastruktur kritis dengan isolasi multi-tenant dan audit permanen.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: Network,
              title: "Outbound-Only Agent (Zero Open Port)",
              desc: "Agen lokal hanya membuka koneksi keluar terenkripsi TLS. Firewall jaringan kantor tetap tertutup rapat dari luar.",
            },
            {
              icon: Layers,
              title: "Isolasi Multi-Tenant & Step-Up 2FA",
              desc: "PostgreSQL Row-Level Security mencegah kebocoran lintas kantor, ditambah verifikasi 2FA untuk kontrol Relay IoT & Remote Wipe.",
            },
            {
              icon: Cpu,
              title: "Audit Log Hash-Chain SHA-384",
              desc: "Setiap aksi dari Website maupun Aplikasi Mobile dicatat append-only dengan rantai hash kriptografis anti-manipulasi.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-2"
              >
                <Icon className="h-5 w-5 text-blue-600" />
                <h3 className="text-sm font-bold">{item.title}</h3>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing Summary */}
      <section id="harga" className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Paket SaaS Transparan untuk Setiap Skala</h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Mulai gratis untuk individu &amp; homelab, tingkatkan sesuai pertumbuhan tim kantor atau klien MSP.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: "Solo / Homelab", price: "Gratis", desc: "1 user • 25 objek • QR & 1 IoT • Aplikasi Mobile gratis", cta: "Mulai Gratis" },
              { name: "Team / Kantor", price: "Rp 499rb/bln", desc: "10 staf IT • 300 objek • Helpdesk SLA • Rack & 10 IoT", cta: "Coba Workspace", primary: true },
              { name: "Business / Pro", price: "Rp 2,5jt/bln", desc: "Staf unlimited • 2.000 objek • SNMPv3 • FinOps & Audit", cta: "Lihat Demo" },
              { name: "Enterprise / MSP", price: "Kustom", desc: "Multi-client portal • White-label • SSO/SAML • SLA 99,9%", cta: "Buka MSP View" },
            ].map((p) => (
              <div
                key={p.name}
                className={`flex flex-col rounded-[10px] border p-5 space-y-3 ${
                  p.primary
                    ? "border-blue-600 bg-blue-600/5"
                    : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
                }`}
              >
                <div className="text-xs font-bold text-blue-600 dark:text-blue-400">{p.name}</div>
                <div className="font-mono text-2xl font-extrabold tabular-nums">{p.price}</div>
                <p className="flex-1 text-xs leading-relaxed text-[var(--text-secondary)]">{p.desc}</p>
                <Link
                  href="/app"
                  className={`inline-flex items-center justify-center rounded-md px-3 py-2 text-xs font-semibold ${
                    p.primary
                      ? "bg-blue-700 text-white hover:bg-blue-800"
                      : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--border-hairline)] py-6 text-center text-xs text-[var(--text-muted)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> NusaOps — Karya Berdua Official
          </span>
          <div className="flex gap-4">
            <Link href="/app" className="hover:text-[var(--text-primary)]">Live Workspace</Link>
            <Link href="/download" className="hover:text-[var(--text-primary)]">Unduh Mobile App</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
