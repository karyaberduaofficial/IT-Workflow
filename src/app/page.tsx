"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  Mail,
  ShieldCheck,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import {
  buildGmailComposeUrl,
  buildGoogleCalendarUrl,
  GOOGLE_WORKSPACE_APPS,
  loadSession,
  MANAGED_SERVICES,
  saveSession,
  SHOWCASE_DIVISIONS,
  type ManagedService,
  type UserSession,
} from "@/lib/nusaops-v3-data";

const PAIN_NOTES = [
  {
    id: "n1",
    bg: "#BDF4C8",
    rot: "-rotate-3",
    text: "Kabel ruang server semrawut, salah cabut satu port langsung bikin ERP mati...",
    fix: "Solusi NusaOps: Audit Kabel QR + Peta Blast Radius 6 Lapisan (0 Kasus Salah Cabut).",
  },
  {
    id: "n2",
    bg: "#D4C4FF",
    rot: "rotate-2",
    text: "Suhu ruang server naik malam-malam, baru tahu besok pagi pas server hang...",
    fix: "Solusi NusaOps: Sensor IoT ESP32 Outbound-Only + Kipas Cadangan ON < 3 Detik + Alert Gmail.",
  },
  {
    id: "n3",
    bg: "#FFAB9E",
    rot: "-rotate-2",
    text: "Jadwal maintenance, rapat insiden & laporan bulanan tercecer di banyak aplikasi...",
    fix: "Solusi NusaOps: Sinkron otomatis ke Google Calendar, Meet, Gmail, Keep, Docs, Sheets & Slides.",
  },
  {
    id: "n4",
    bg: "#FFE08A",
    rot: "rotate-3",
    text: "Karyawan resign tapi akses VPN, Gmail & laptop belum jelas sudah dicabut...",
    fix: "Solusi NusaOps: HR Offboarding Gate mengunci penutupan tiket sebelum 100% akses & aset selesai.",
  },
  {
    id: "n5",
    bg: "#B3F4FA",
    rot: "-rotate-1",
    text: "Tidak punya bukti audit SHA-384 & laporan SLA rapi saat rapat Direksi...",
    fix: "Solusi NusaOps: Audit Hash-Chain SHA-384 + Deck QBR bulanan siap buka di Google Slides.",
  },
  {
    id: "n6",
    bg: "#FFC599",
    rot: "rotate-2",
    text: "Tim lapangan kesulitan catat temuan kabel & kirim foto bukti tanpa sinyal...",
    fix: "Solusi NusaOps: Aplikasi Android APK Offline-First + catatan Google Keep sinkron otomatis.",
  },
];

export default function CustomerDashboardHomePage() {
  const apkUrl =
    process.env.NEXT_PUBLIC_APK_DOWNLOAD_URL ||
    "https://github.com/karyaberduaofficial/IT-Workflow/releases/latest/download/nusaops-mobile-v1.1.0.apk";

  const [session, setSession] = useState<UserSession | null>(null);
  const [activeDivId, setActiveDivId] = useState(SHOWCASE_DIVISIONS[0].id);
  const [activeTab, setActiveTab] = useState<"live" | "services" | "reviews" | "security">("live");
  const [activeNote, setActiveNote] = useState(PAIN_NOTES[0]);
  const [simScenario, setSimScenario] = useState<"thermal" | "cable" | "ssl">("thermal");
  const [assetScale, setAssetScale] = useState(35);
  const [selectedService, setSelectedService] = useState<ManagedService | null>(null);
  const [bookingName, setBookingName] = useState("");
  const [bookingEmail, setBookingEmail] = useState("");
  const [bookingSlot, setBookingSlot] = useState("Sen, 29 Des • 13:30 WIB");
  const [bookingDone, setBookingDone] = useState(false);

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSession(loadSession());
  }, []);

  // Fallback for browsers without native CSS Scroll-Driven Animations (Modern Web Guidance)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    const supportsScroll = typeof CSS !== "undefined" && CSS.supports("animation-timeline", "scroll()");
    const supportsView =
      typeof CSS !== "undefined" &&
      CSS.supports("(animation-timeline: view()) and (animation-range: entry)");

    let onScroll: (() => void) | null = null;
    if (!supportsScroll && progressRef.current) {
      onScroll = () => {
        const el = progressRef.current;
        if (!el) return;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        el.style.transform = `scaleX(${pct})`;
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    let observer: IntersectionObserver | null = null;
    if (!supportsView) {
      document.documentElement.classList.add("io-fallback-ready");
      const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-scroll-anim]"));
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in-view");
            } else if (entry.boundingClientRect.top > window.innerHeight) {
              entry.target.classList.remove("is-in-view");
            }
          }
        },
        { threshold: 0.12 }
      );
      targets.forEach((el) => observer?.observe(el));
    }

    return () => {
      if (onScroll) window.removeEventListener("scroll", onScroll);
      if (observer) observer.disconnect();
      document.documentElement.classList.remove("io-fallback-ready");
    };
  }, []);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (selectedService && !dlg.open) {
      dlg.showModal();
    } else if (!selectedService && dlg.open) {
      dlg.close();
    }
  }, [selectedService]);

  const activeDiv = SHOWCASE_DIVISIONS.find((d) => d.id === activeDivId) ?? SHOWCASE_DIVISIONS[0];
  const relatedServices = MANAGED_SERVICES.filter((s) => activeDiv.relatedServiceIds.includes(s.id));

  const recommendedTier =
    assetScale <= 20
      ? { name: "Individu / Homelab", price: "Gratis Selamanya" }
      : assetScale <= 50
        ? { name: "Team / Kantor", price: "Rp 499.000 / bln" }
        : assetScale <= 150
          ? { name: "Business / Pro", price: "Rp 2.500.000 / bln" }
          : { name: "Enterprise / MSP", price: "Kustom Multi-Tenant" };

  const activateGuestMode = () => {
    const g: UserSession = {
      mode: "guest",
      name: "Akun Tamu (Guest)",
      email: "tamu@nusaops.demo",
      role: "client",
      googleConnected: false,
      loggedInAt: new Date().toISOString(),
    };
    saveSession(g);
    setSession(g);
    document.getElementById("showcase")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const svcTitle = selectedService?.title ?? "Konsultasi Layanan NusaOps IT Workflow";
    const calUrl = buildGoogleCalendarUrl({
      title: `[NusaOps Meet] ${svcTitle} — ${bookingName || "Pelanggan"}`,
      details: `Slot pilihan: ${bookingSlot}\nPemohon: ${bookingName || "Pelanggan"} (${bookingEmail || "Akun Tamu"})\nLayanan: ${svcTitle}\n\nTautan Google Meet instan: https://meet.google.com/new`,
    });
    window.open(calUrl, "_blank", "noopener,noreferrer");
    setBookingDone(true);
  };

  return (
    <div className="min-h-screen bg-white text-[#0D1219] selection:bg-blue-600 selection:text-white">
      {/* Scroll Progress Indicator (Native CSS scroll(root) + fallback) */}
      <div ref={progressRef} className="scroll-progress-beam" aria-hidden="true" />

      {/* 0. TOP LIVE TELEMETRY & ANDROID APK STRIP */}
      <div className="bg-[#0D1219] px-4 py-2 text-center font-mono text-[11.5px] text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10B981]" />
            <strong className="text-white">NusaOps IT Workflow v3</strong> • Seluruh 6 Lapisan Normal (99,94% SLA)
          </span>
          <span className="hidden sm:inline text-slate-600">|</span>
          <Link href="/download" className="font-bold text-cyan-300 hover:underline">
            Aplikasi Android APK v1.1.0 Gratis Tersedia • Unduh Sekarang →
          </Link>
        </div>
      </div>

      {/* 1. FLOATING FROSTED GLASS PILL NAVBAR */}
      <div className="sticky top-3 z-40 px-4">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-full border border-slate-200/90 bg-white/90 px-4 py-2.5 shadow-[0_10px_30px_rgba(13,18,25,0.06)] backdrop-blur-md">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#0D1219] via-blue-700 to-cyan-500 text-sm font-black text-white">
              N
            </span>
            <span className="text-sm font-black tracking-tight text-[#0D1219]">
              NusaOps <span className="hidden sm:inline font-medium text-xs text-slate-500">by Karya Berdua</span>
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-6 text-xs font-semibold text-slate-600">
            <a href="#showcase" className="font-bold text-[#0D1219] hover:text-blue-700 whitespace-nowrap">
              Showcase Layanan
            </a>
            <a href="#simulator" className="hover:text-[#0D1219] whitespace-nowrap">
              Simulator &amp; Tiket
            </a>
            <a href="#google-ops" className="hover:text-[#0D1219] whitespace-nowrap">
              Ekosistem Google
            </a>
            <a href="#mobile-ticket" className="hover:text-[#0D1219] whitespace-nowrap">
              Mobile APK
            </a>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {session ? (
              <Link
                href={session.mode === "guest" ? "/login" : `/app?role=${session.role}`}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-cyan-300 bg-cyan-50 px-3 py-1.5 text-[11.5px] font-bold text-cyan-800 whitespace-nowrap"
              >
                <span className="h-2 w-2 rounded-full bg-cyan-500" />
                {session.mode === "guest" ? "Mode Tamu Aktif" : session.name}
              </Link>
            ) : (
              <button
                type="button"
                onClick={activateGuestMode}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-cyan-300 bg-cyan-50 px-3 py-1.5 text-[11.5px] font-bold text-cyan-800 hover:bg-cyan-100 whitespace-nowrap"
              >
                <span className="h-2 w-2 rounded-full bg-cyan-500" />
                Mode Tamu
              </button>
            )}
            <Link
              href="/login"
              className="rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-[11.5px] font-bold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              G Masuk / Daftar
            </Link>
            <Link
              href="/login"
              className="rounded-full bg-[#11161E] px-4 py-1.5 text-[11.5px] font-bold text-white hover:bg-slate-800 whitespace-nowrap"
            >
              Demo 8 Role →
            </Link>
          </div>
        </nav>
      </div>

      {/* 2. ORBITAL DEVOPS HERO (FASTWORK-INSPIRED AIRY CENTER + 4 FLOATING TELEMETRY CARDS) */}
      <section
        className="relative overflow-hidden py-16 sm:py-24 px-4"
        style={{
          backgroundImage: "radial-gradient(#E5E7EB 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      >
        <div className="relative mx-auto max-w-7xl">
          {/* 4 Floating Orbital DevOps Cards (Desktop XL) with Smooth Scroll Parallax */}
          <div className="pointer-events-none hidden xl:block">
            <div className="orbital-parallax-left absolute -left-2 top-2 w-56 -rotate-3 rounded-2xl border border-slate-800 bg-[#0D1219] p-3 text-white shadow-xl">
              <div className="rounded-xl border border-cyan-500/40 bg-gradient-to-br from-[#0B1C3A] to-[#083344] p-3 font-mono">
                <div className="text-[9.5px] text-cyan-300">L1 • SENSOR IOT LIVE</div>
                <div className="mt-1 text-lg font-black tabular-nums">26,4°C • 2,4 kW</div>
                <div className="mt-0.5 text-[10px] text-emerald-300">● Rack B Terkendali 24/7</div>
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cyan-600 text-[10px] font-black">IoT</span>
                <div>
                  <div className="text-[11px] font-bold">Smart Server Room</div>
                  <div className="text-[10px] text-slate-400">ESP32 • MQTT TLS</div>
                </div>
              </div>
            </div>

            <div className="orbital-parallax-left absolute left-6 bottom-0 w-56 rotate-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 font-mono text-blue-950">
                <div className="text-[9.5px] font-extrabold">L2 • KABEL QR #CBL-042</div>
                <div className="mt-1 text-xs font-black">Switch P14 ↔ Dell R740</div>
                <div className="mt-0.5 text-[10px] text-emerald-700">✓ 0 Kasus Salah Cabut</div>
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-black text-white">QR</span>
                <div>
                  <div className="text-[11px] font-bold">Audit Kabel &amp; Rack 42U</div>
                  <div className="text-[10px] text-slate-500">SNMPv3 • Blast Radius</div>
                </div>
              </div>
            </div>

            <div className="orbital-parallax-right absolute -right-2 top-2 w-56 rotate-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 font-mono">
                <div className="text-[9.5px] font-extrabold text-emerald-700">KEANDALAN 90 HARI</div>
                <div className="mt-1 text-xl font-black text-emerald-950 tabular-nums">99,94% SLA</div>
                <div className="mt-1.5 grid grid-cols-12 gap-0.5 h-2.5">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <span key={i} className={`rounded-sm ${i === 5 ? "bg-amber-500" : "bg-emerald-500"}`} />
                  ))}
                </div>
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-black text-white">DB</span>
                <div>
                  <div className="text-[11px] font-bold">DevOps &amp; Watchdog</div>
                  <div className="text-[10px] text-slate-500">MTTR 12 mnt • SHA-384</div>
                </div>
              </div>
            </div>

            <div className="orbital-parallax-right absolute right-6 bottom-0 w-56 -rotate-3 rounded-2xl border border-slate-800 bg-[#0D1219] p-3 text-white shadow-xl">
              <div className="rounded-xl border border-emerald-500/40 bg-gradient-to-br from-emerald-950 to-blue-950 p-3">
                <div className="font-mono text-[9.5px] text-emerald-300">GOOGLE WORKSPACE SYNC</div>
                <div className="mt-1 text-xs font-extrabold">War Room Meet • 11:00 WIB</div>
                <div className="mt-0.5 text-[10px] text-sky-200">Calendar + Gmail + Keep + Docs</div>
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-[10px] font-black">GW</span>
                <div>
                  <div className="text-[11px] font-bold">8 Aplikasi Google Aktif</div>
                  <div className="text-[10px] text-slate-400">Sinkron Web ↔ Android</div>
                </div>
              </div>
            </div>
          </div>

          {/* Center Airy Stage */}
          <div className="mx-auto max-w-3xl rounded-3xl bg-white/90 px-4 py-8 text-center backdrop-blur-[2px]">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/70 px-3.5 py-1 font-mono text-[11px] font-bold text-blue-700">
              <span>● ZERO-TRUST IT &amp; DEVOPS PLATFORM • AP-SOUTHEAST-1</span>
            </div>
            <h1 className="mt-5 text-4xl font-black tracking-tight text-[#0D1219] sm:text-6xl leading-[1.12]">
              Tunjukkan kendali penuh{" "}
              <span className="inline-block bg-gradient-to-r from-blue-700 via-cyan-500 to-emerald-500 bg-clip-text pl-[0.04em] pr-[0.18em] pb-[0.06em] italic text-transparent">
                DevOps
              </span>{" "}
              infrastruktur Anda
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Di era operasional serba cepat, bukti nyata lebih berharga dari janji. NusaOps menyatukan IoT, Kabel QR,
              Server, Database, Aplikasi &amp; Google Workspace dalam satu pengalaman transparan untuk pelanggan, akun tamu,
              dan seluruh 8 role tim IT.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={activateGuestMode}
                className="rounded-full bg-[#11161E] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/15 hover:bg-slate-800"
              >
                Jelajahi Mode Tamu (Gratis)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedService(MANAGED_SERVICES[0]);
                  setBookingDone(false);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400"
              >
                <Video className="h-4 w-4" /> Jadwalkan Google Meet
              </button>
              <Link
                href="/login"
                className="rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50"
              >
                Uji Auto-Login 8 Role →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SIGNATURE FASTWORK #SHOWCASE ADAPTED TO NUSAOPS DEVOPS DIVISIONS */}
      <section id="showcase" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12 items-start">
          {/* Left Sticky Division Switcher */}
          <aside data-scroll-anim="left" className="scroll-from-left lg:col-span-3 lg:sticky lg:top-24 space-y-2">
            <div className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-blue-700 pb-2">
              PILIH LAYANAN &amp; DIVISI
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
              {SHOWCASE_DIVISIONS.map((div) => {
                const on = div.id === activeDiv.id;
                return (
                  <button
                    key={div.id}
                    type="button"
                    onClick={() => {
                      setActiveDivId(div.id);
                      setActiveTab("live");
                    }}
                    className={`flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2 text-left text-base sm:text-xl font-bold tracking-tight transition ${
                      on ? "text-[#0D1219] font-black bg-slate-100/80 lg:bg-transparent" : "text-slate-400 hover:text-slate-700"
                    }`}
                  >
                    {on ? (
                      <span className="hidden lg:inline-block h-6 w-1.5 rounded-full bg-gradient-to-b from-blue-700 to-cyan-400" />
                    ) : null}
                    <span>{div.navLabel}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Elevated App Window */}
          <div data-scroll-anim="up" className="scroll-scale-up lg:col-span-9 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-[0_24px_56px_rgba(13,18,25,0.07)]">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 font-mono text-[11.5px] text-slate-400">
              <span>nusaops.showcase // profil layanan terkelola &amp; bukti operasional</span>
              <span className="rounded-full bg-emerald-50 px-3 py-0.5 font-sans text-[11px] font-bold text-emerald-700">
                ● Online • Siap Google Meet
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-12">
              <div className="md:col-span-7 space-y-4">
                <div className="flex items-start gap-4">
                  <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0D1219] via-blue-700 to-cyan-500 text-xl font-black text-white">
                    {activeDiv.avatarCode}
                    <span className="absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-white bg-emerald-500" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight">{activeDiv.name}</h2>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-bold text-[#0D1219] underline">{activeDiv.handle}</span>
                      <span>•</span>
                      <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-emerald-700">
                        {activeDiv.badge}
                      </span>
                      <span>•</span>
                      <span>{activeDiv.clients}</span>
                    </div>
                    <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-slate-600">{activeDiv.bio}</p>
                  </div>
                </div>

                {/* 4-Column KPI Trust Bar */}
                <div className="grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 font-mono sm:grid-cols-4">
                  {activeDiv.kpis.map((k) => (
                    <div key={k.label}>
                      <strong className="block text-sm sm:text-base font-black text-[#0D1219] tabular-nums">{k.value}</strong>
                      <span className="font-sans text-[11px] text-slate-500">{k.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Kinetic DevOps Banner + Protocol Pills */}
              <div className="md:col-span-5 flex flex-col justify-between gap-3">
                <div
                  className="flex h-40 flex-col items-center justify-center rounded-2xl p-4 text-center overflow-hidden"
                  style={{
                    backgroundImage: `linear-gradient(90deg, rgba(56,189,248,0.14) 1px, transparent 1px), linear-gradient(rgba(56,189,248,0.14) 1px, transparent 1px), ${activeDiv.bannerGradient}`,
                    backgroundSize: "20px 20px, 20px 20px, 100% 100%",
                  }}
                >
                  <div className="text-lg sm:text-xl font-black tracking-tight text-cyan-200/60">{activeDiv.bannerTop}</div>
                  <div className="text-xl sm:text-2xl font-black tracking-tight text-white drop-shadow">{activeDiv.bannerMid}</div>
                  <div className="text-xs sm:text-sm font-extrabold tracking-wider text-cyan-200/75 mt-1">{activeDiv.bannerBot}</div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeDiv.protocols.map((p) => (
                    <span
                      key={p}
                      className="rounded-full border border-slate-200 bg-white px-2.5 py-1 font-mono text-[10.5px] font-semibold text-slate-700"
                    >
                      {p}
                    </span>
                  ))}
                  <span className="ml-auto text-[11px] text-slate-500">● {activeDiv.location}</span>
                </div>
              </div>
            </div>

            {/* 4 Internal Underline Tabs */}
            <div className="mt-6 flex gap-6 overflow-x-auto border-b border-slate-200 text-xs sm:text-sm font-semibold text-slate-500">
              {[
                { id: "live", label: "Bukti Live & Arsitektur" },
                { id: "services", label: "Layanan Kami (6)" },
                { id: "reviews", label: "Ulasan & SLA (99,94%)" },
                { id: "security", label: "Keamanan & Google Hub" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id as typeof activeTab)}
                  className={`whitespace-nowrap pb-3 transition ${
                    activeTab === t.id ? "border-b-2 border-[#0D1219] font-extrabold text-[#0D1219]" : "hover:text-slate-800"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab 1: Live Bento + Docked Services Column */}
            {activeTab === "live" ? (
              <div className="mt-5 grid gap-5 lg:grid-cols-12">
                <div className="grid gap-3 sm:grid-cols-3 lg:col-span-8">
                  <div className="flex flex-col justify-between rounded-2xl border border-blue-900 bg-[#0B1221] p-4 text-white">
                    <div>
                      <div className="font-mono text-[10px] font-extrabold text-sky-400">LIVE STREAM // RACK B</div>
                      <div className="mt-1 text-sm font-extrabold">{activeDiv.telemetryTitle}</div>
                      <div className="mt-3 space-y-1 font-mono text-[10.5px]">
                        {activeDiv.telemetryLines.map((line) => (
                          <div key={line.label} className="flex justify-between gap-2">
                            <span className="text-slate-400">{line.label}:</span>
                            <span style={{ color: line.color }}>{line.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="mt-4 font-mono text-[10px] text-emerald-400">● Sync Web ↔ Android APK</div>
                  </div>

                  <div className="flex flex-col justify-between rounded-2xl border border-sky-200 bg-gradient-to-br from-blue-50 to-cyan-50 p-4">
                    <div>
                      <div className="font-mono text-[10px] font-extrabold text-blue-700">BLAST RADIUS ENGINE</div>
                      <div className="mt-1 text-sm font-extrabold text-[#0D1219]">{activeDiv.blastTitle}</div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">{activeDiv.blastBody}</p>
                    </div>
                    <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-2.5 py-2 text-[10.5px] font-bold text-red-800">
                      {activeDiv.blastBadge}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 flex flex-col justify-between">
                      <span className="font-mono text-[9.5px] font-extrabold text-emerald-700">90-DAY SLA BARS</span>
                      <div className="my-2 grid grid-cols-12 gap-0.5 h-5">
                        {Array.from({ length: 12 }).map((_, i) => (
                          <span key={i} className={`rounded-sm ${i === 5 ? "bg-amber-500" : i === 10 ? "bg-cyan-500" : "bg-emerald-500"}`} />
                        ))}
                      </div>
                      <strong className="font-mono text-xs">0 Downtime Kritis</strong>
                    </div>
                    <div className="flex-1 rounded-2xl bg-[#0D1219] p-3.5 text-white flex flex-col items-center justify-center text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-emerald-400 font-mono text-[11px] font-black text-emerald-300">
                        2FA
                      </div>
                      <div className="mt-1.5 text-[11px] font-bold">Step-Up IoT Control</div>
                    </div>
                  </div>
                </div>

                {/* Docked Services Column */}
                <div className="lg:col-span-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <strong className="text-sm">Layanan Terkait</strong>
                    <button
                      type="button"
                      onClick={() => setActiveTab("services")}
                      className="text-xs font-bold text-blue-700 hover:underline"
                    >
                      Lihat semua →
                    </button>
                  </div>
                  {relatedServices.map((svc) => (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => {
                        setSelectedService(svc);
                        setBookingDone(false);
                      }}
                      className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-2.5 text-left transition hover:border-blue-500 hover:shadow-sm"
                    >
                      <span
                        className="flex h-12 w-14 shrink-0 flex-col items-center justify-center rounded-xl text-xs font-black text-white"
                        style={{ background: `linear-gradient(135deg, ${svc.accentFrom}, ${svc.accentTo})` }}
                      >
                        {svc.code}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-extrabold text-[#0D1219]">{svc.title}</div>
                        <div className="font-mono text-[11px] font-bold text-slate-900">
                          {svc.priceLabel} <span className="font-sans font-normal text-slate-500">• {svc.clientsCount}</span>
                        </div>
                        <div className="text-[10.5px] font-bold text-amber-500">
                          ★ {svc.rating} <span className="font-normal text-slate-500">• Klik Detail &amp; Meet</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Tab 2: Full 6 Services Grid */}
            {activeTab === "services" ? (
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {MANAGED_SERVICES.map((svc) => (
                  <div
                    key={svc.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 p-4 transition hover:border-blue-500"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="rounded-lg px-2.5 py-1 font-mono text-xs font-black text-white"
                          style={{ background: `linear-gradient(135deg, ${svc.accentFrom}, ${svc.accentTo})` }}
                        >
                          {svc.code}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-emerald-700">{svc.sla}</span>
                      </div>
                      <h3 className="mt-3 text-sm font-extrabold">{svc.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{svc.shortDesc}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <strong className="font-mono text-xs">{svc.priceLabel}</strong>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedService(svc);
                          setBookingDone(false);
                        }}
                        className="rounded-full bg-[#0D1219] px-3 py-1 text-[11px] font-bold text-white hover:bg-blue-700"
                      >
                        Detail &amp; Booking
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            {/* Tab 3: Client Reviews & SLA Breakdown */}
            {activeTab === "reviews" ? (
              <div className="mt-5 grid gap-5 md:grid-cols-12">
                <div className="md:col-span-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                  <div className="font-mono text-3xl font-black text-[#0D1219]">4.9 <span className="text-sm font-semibold text-slate-500">/ 5.0</span></div>
                  <div className="text-amber-500 text-sm font-bold">★★★★★ Luar Biasa (Terverifikasi)</div>
                  <div className="space-y-1.5 text-xs text-slate-600">
                    <div className="flex justify-between"><span>Kecepatan Respon</span><strong className="font-mono">4.9</strong></div>
                    <div className="flex justify-between"><span>Kualitas Rekayasa DevOps</span><strong className="font-mono">5.0</strong></div>
                    <div className="flex justify-between"><span>Integrasi Google Workspace</span><strong className="font-mono">4.9</strong></div>
                  </div>
                </div>
                <div className="md:col-span-8 space-y-3">
                  {activeDiv.reviews.map((r) => (
                    <div key={r.author} className="rounded-2xl border border-slate-200 p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <strong className="text-sm">{r.author}</strong>
                          <div className="text-xs text-slate-500">{r.company}</div>
                        </div>
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-mono text-xs font-extrabold text-amber-600">
                          ★ {r.rating}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-700">&ldquo;{r.comment}&rdquo;</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Tab 4: Zero-Trust Security & 8 Google Apps */}
            {activeTab === "security" ? (
              <div className="mt-5 space-y-4">
                <div className="grid gap-2.5 sm:grid-cols-4">
                  {GOOGLE_WORKSPACE_APPS.map((g) => (
                    <a
                      key={g.id}
                      href={g.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-2.5 hover:border-blue-500"
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-black text-white"
                        style={{ backgroundColor: g.color }}
                      >
                        {g.code}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold">{g.name}</div>
                        <div className="truncate text-[10.5px] text-slate-500">{g.role}</div>
                      </div>
                    </a>
                  ))}
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong>Standar Keamanan Enterprise:</strong> TLS 1.3 • Argon2id • PostgreSQL RLS • Outbound-Only IoT • Step-Up 2FA • Audit SHA-384.
                  </span>
                  <Link href="/app?role=sysadmin" className="font-bold text-blue-700 underline">
                    Buka Pusat Google Hub di Workspace →
                  </Link>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Floating Social-Proof Auto-Login Capsule */}
        <div data-scroll-anim="up" className="scroll-rise mx-auto mt-10 flex w-fit flex-wrap items-center justify-center gap-3 rounded-full border border-slate-200 bg-white py-2 pl-4 pr-2.5 shadow-[0_12px_30px_rgba(13,18,25,0.08)]">
          <div className="flex -space-x-2">
            {["SA", "DO", "HD", "CL"].map((c, idx) => (
              <span
                key={c}
                className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[10px] font-black text-white"
                style={{ backgroundColor: ["#1D4ED8", "#0891B2", "#10B981", "#F59E0B"][idx] }}
              >
                {c}
              </span>
            ))}
          </div>
          <span className="text-xs font-semibold text-slate-600">
            <strong className="text-[#0D1219]">8 Role Auto-Login + Mode Tamu</strong> siap diuji coba seketika
          </span>
          <Link href="/login" className="rounded-full bg-[#11161E] px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-700">
            Coba Auto-Login
          </Link>
        </div>
      </section>

      {/* 3B. INTERACTIVE CLIENT CONSOLE: LIVE TICKET STEPPER + 6-LAYER SIMULATOR + COST CALCULATOR */}
      <section id="simulator" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Interactive 3-Scenario 6-Layer Simulator */}
          <div data-scroll-anim="left" className="scroll-from-left rounded-3xl bg-[#0B1221] p-6 text-white lg:col-span-7 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-mono text-[10.5px] font-extrabold text-sky-400">SIMULATOR INTERAKTIF PELANGGAN</div>
                <h3 className="mt-1 text-lg font-black">Uji Skenario Gangguan 6 Lapisan Secara Langsung</h3>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "thermal", label: "Suhu Rack B 33,8°C" },
                  { id: "cable", label: "Cabut #CBL-042" },
                  { id: "ssl", label: "SSL Hampir Habis" },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSimScenario(s.id as typeof simScenario)}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                      simScenario === s.id ? "bg-red-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-700 bg-slate-900/70 p-4 text-xs space-y-2">
              {simScenario === "thermal" ? (
                <>
                  <div className="font-bold text-red-300">Pemicu L1 IoT: Suhu Rack B mencapai 33,8°C (batas 32°C)</div>
                  <div className="text-slate-300">
                    Respon otomatis (&lt; 3 dtk): Relay Kipas Cadangan ON → Alert terkirim ke Gmail → Tautan Google Meet War Room &amp; Draft Post-Mortem Docs terbuat otomatis.
                  </div>
                </>
              ) : simScenario === "cable" ? (
                <>
                  <div className="font-bold text-amber-300">Pemicu L2 Kabel QR: Scan #CBL-042 sebelum dicabut teknisi</div>
                  <div className="text-slate-300">
                    Blast Radius memperingatkan 2 aplikasi kritis (Web ERP &amp; API Kasir • 145 user) terdampak → pencabutan dibatalkan, 0 downtime!
                  </div>
                </>
              ) : (
                <>
                  <div className="font-bold text-sky-300">Pemicu L6 Watchdog: Sertifikat SSL api.perusahaan.co.id tersisa 9 hari</div>
                  <div className="text-slate-300">
                    Otomatis membuat event perpanjangan di Google Calendar, tugas di Google Tasks DevOps, &amp; notifikasi pengingat di Gmail.
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs">
              <span className="text-emerald-200">
                <strong>Pelacak Tiket Aktif Anda:</strong> #INC-2048 (Tahap 3/4 Dikerjakan Budi IT • Target 11:30 WIB)
              </span>
              <a
                href="https://meet.google.com/new"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-emerald-500 px-3.5 py-1 text-[11px] font-black text-slate-950 hover:bg-emerald-400"
              >
                Gabung Meet Remote
              </a>
            </div>
          </div>

          {/* Right: Live Cost Estimator + Instant Meet Booking */}
          <div data-scroll-anim="right" className="scroll-from-right rounded-3xl border border-slate-200 bg-slate-50/70 p-6 lg:col-span-5 flex flex-col justify-between gap-4">
            <div>
              <div className="font-mono text-[10.5px] font-extrabold text-blue-700">KALKULATOR ESTIMASI PAKET</div>
              <h3 className="mt-1 text-lg font-black">Sesuaikan Skala Aset &amp; Sensor Kantor Anda</h3>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span>Jumlah Perangkat &amp; Sensor IoT</span>
                  <span className="font-mono text-blue-700 tabular-nums">{assetScale} Aset + IoT</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={220}
                  step={5}
                  value={assetScale}
                  onChange={(e) => setAssetScale(Number(e.target.value))}
                  aria-label="Skala jumlah aset"
                  className="w-full accent-blue-700"
                />
                <div className="flex justify-between text-[10.5px] text-slate-500 font-mono">
                  <span>10 (Solo)</span>
                  <span>50 (Team)</span>
                  <span>150 (Business)</span>
                  <span>220+ (MSP)</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#0D1219] p-4 text-white flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-mono text-[10.5px] text-cyan-300">REKOMENDASI: {recommendedTier.name}</div>
                <div className="font-mono text-xl font-black tabular-nums">{recommendedTier.price}</div>
                <div className="text-[11px] text-emerald-300">Termasuk Android APK + Proposal Google Slides</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedService(MANAGED_SERVICES[0]);
                  setBookingDone(false);
                }}
                className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-black text-slate-950 hover:bg-emerald-400"
              >
                Booking Meet
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. DARK PAIN-POINT BAND WITH 6 TACTILE TILTED STICKY NOTES + CURVED WHITE SHEET */}
      <section className="bg-[#0D1219] pt-16 text-white overflow-x-clip">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <div data-scroll-anim="up" className="scroll-rise">
            <h2 className="text-3xl font-black tracking-tight sm:text-5xl">
              Mengelola IT kantor itu sudah cukup rumit...
            </h2>
            <p className="mt-3 text-sm text-slate-400 sm:text-base">
              Klik catatan di bawah — biar NusaOps &amp; ekosistem Google Workspace yang membereskannya untuk Anda
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PAIN_NOTES.map((note, idx) => (
              <button
                key={note.id}
                type="button"
                data-scroll-anim="up"
                onClick={() => setActiveNote(note)}
                style={{ backgroundColor: note.bg }}
                className={`${idx % 3 === 0 ? "scroll-stagger-1" : idx % 3 === 1 ? "scroll-stagger-2" : "scroll-stagger-3"} ${note.rot} rounded-md p-5 text-left text-sm font-bold leading-relaxed text-slate-900 shadow-2xl transition hover:scale-[1.03] hover:rotate-0 ${
                  activeNote.id === note.id ? "ring-4 ring-white/80" : ""
                }`}
              >
                {note.text}
              </button>
            ))}
          </div>

          <div data-scroll-anim="up" className="scroll-rise mx-auto mt-8 max-w-2xl rounded-full border border-emerald-500/40 bg-emerald-500/15 px-5 py-2.5 text-xs font-semibold text-emerald-200">
            <Sparkles className="mr-1.5 inline h-4 w-4 text-emerald-400" />
            {activeNote.fix}
          </div>
        </div>

        {/* Rising Curved White Sheet */}
        <div data-scroll-anim="up" className="scroll-rise mt-14 rounded-t-[40px] bg-white px-4 py-16 text-[#0D1219] sm:px-8">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center text-2xl font-black tracking-tight sm:text-4xl leading-tight">
              Platform lain hanya memberi tiket kosong.
              <br />
              <span className="border-b-4 border-blue-700 pb-0.5">Kami memberi kendali nyata 6 lapisan.</span>
            </h2>

            <div className="mt-12 divide-y divide-slate-100">
              <div className="grid items-center gap-8 py-8 md:grid-cols-12">
                <div className="md:col-span-5 flex items-center justify-center gap-4">
                  <div className="font-mono text-6xl sm:text-7xl font-black italic tracking-tighter">
                    0<span className="text-4xl text-emerald-500">%</span>
                  </div>
                </div>
                <div className="md:col-span-7">
                  <h3 className="text-xl sm:text-2xl font-black">0% Insiden Salah Cabut &amp; Mode Solo Gratis Selamanya!</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Pelanggan bisa langsung menjelajahi layanan lewat <strong>Akun Tamu</strong> atau memakai paket{" "}
                    <strong>Individu/Homelab Gratis</strong>. Upgrade kapan saja ke Team, Business Pro, atau Enterprise Multi-Klien.
                  </p>
                </div>
              </div>

              <div className="grid items-center gap-8 py-8 md:grid-cols-12">
                <div className="md:col-span-5 flex justify-center">
                  <div className="rounded-2xl rounded-bl-sm border border-blue-200 bg-blue-50 p-4 text-xs text-blue-950 max-w-xs">
                    <div className="font-extrabold text-blue-700">Google Calendar + Meet Sync</div>
                    <p className="mt-1">
                      &ldquo;Halo! Jadwal konsultasi Audit Rack B &amp; link Google Meet sudah masuk otomatis di kalender &amp; Gmail Anda.&rdquo;
                    </p>
                  </div>
                </div>
                <div className="md:col-span-7">
                  <h3 className="text-xl sm:text-2xl font-black">Terhubung penuh ke 8 aplikasi Google Workspace.</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Setiap penjadwalan, rapat War Room, catatan lapangan, BAST aset, tabel FinOps, hingga presentasi Direksi otomatis terhubung ke{" "}
                    <strong>Calendar, Meet, Gmail, Keep, Docs, Sheets, Slides &amp; Drive</strong>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. DARK ALTERNATING 4-ROW ATMOSPHERIC FEATURE SHOWCASE */}
      <section id="google-ops" className="bg-[#0D1219] px-4 py-16 text-white sm:px-8 overflow-x-clip">
        <div className="mx-auto max-w-6xl space-y-16">
          <h2 data-scroll-anim="up" className="scroll-rise text-center text-3xl font-black tracking-tight sm:text-5xl">
            Satu platform untuk semua yang tim IT &amp; pelanggan butuhkan
          </h2>

          {/* Row 1 */}
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div data-scroll-anim="left" className="scroll-from-left rounded-3xl bg-gradient-to-br from-sky-200 via-indigo-100 to-emerald-100 p-6 text-slate-900 space-y-3">
              <div className="rounded-2xl bg-[#0B1221] p-4 font-mono text-xs text-white shadow-xl">
                <div className="text-[10px] text-cyan-300">LIVE 6-LAYER DEPENDENCY TRACE</div>
                <div className="mt-1">L1 IoT (33.8°C) → L2 #CBL-042 → L4 Proxmox → L6 ERP</div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-white p-3.5 shadow">
                  <div className="text-xs font-extrabold text-red-600">⚠ Blast Radius Terdeteksi</div>
                  <div className="mt-1 text-[11px] text-slate-600">145 user terlindungi kipas otomatis</div>
                </div>
                <div className="rounded-2xl bg-white p-3.5 shadow">
                  <div className="text-xs font-extrabold text-emerald-700">✓ Auto Post-Mortem Docs</div>
                  <div className="mt-1 text-[11px] text-slate-600">Draft insiden siap di Google Drive</div>
                </div>
              </div>
            </div>
            <div data-scroll-anim="right" className="scroll-from-right">
              <h3 className="text-3xl font-black leading-tight sm:text-4xl">
                Petakan seluruh 6 lapisan &amp;{" "}
                <span className="inline-block bg-gradient-to-r from-sky-400 to-emerald-400 bg-clip-text pr-[0.08em] pb-[0.04em] text-transparent">
                  Blast Radius
                </span>{" "}
                secara hidup
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">
                Pelanggan dan tim IT melihat dengan jujur kondisi sensor IoT, jalur kabel QR, rack 42U, server, database hingga aplikasi bisnis tanpa menebak-nebak saat gangguan terjadi.
              </p>
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div data-scroll-anim="left" className="scroll-from-left order-2 lg:order-1">
              <h3 className="text-3xl font-black leading-tight sm:text-4xl">
                Jadwal &amp; laporan mengalir otomatis ke{" "}
                <span className="inline-block bg-gradient-to-r from-orange-400 to-rose-400 bg-clip-text pr-[0.08em] pb-[0.04em] text-transparent">
                  Google Workspace
                </span>
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">
                Booking konsultasi atau jadwal maintenance langsung membuat event Google Calendar, link Google Meet, catatan lapangan Google Keep, dokumen BAST Docs, rekap Sheets &amp; deck QBR Slides.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <a
                  href={buildGoogleCalendarUrl({
                    title: "[NusaOps] Demo & Konsultasi Infrastruktur IT",
                    details: "Dijadwalkan dari NusaOps IT Workflow v3.",
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500"
                >
                  <Calendar className="h-3.5 w-3.5" /> Buat Event Calendar
                </a>
                <a
                  href="https://meet.google.com/new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
                >
                  <Video className="h-3.5 w-3.5" /> Buka Google Meet
                </a>
              </div>
            </div>
            <div data-scroll-anim="right" className="scroll-from-right order-1 lg:order-2 rounded-3xl bg-gradient-to-br from-slate-200 via-sky-100 to-emerald-100 p-6 text-slate-900 space-y-3">
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-white p-4 shadow">
                <div>
                  <strong className="text-xs sm:text-sm">War Room &amp; Konsultasi Klien</strong>
                  <div className="text-[11px] text-slate-500">Terjadwal di Google Calendar + Link Meet</div>
                </div>
                <span className="rounded-full bg-emerald-500 px-3 py-1 text-[11px] font-extrabold text-white">Gabung Meet</span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-extrabold">
                <div className="rounded-xl bg-white py-3 text-blue-600 shadow-sm">Calendar</div>
                <div className="rounded-xl bg-white py-3 text-red-500 shadow-sm">Gmail</div>
                <div className="rounded-xl bg-white py-3 text-amber-600 shadow-sm">Keep</div>
                <div className="rounded-xl bg-white py-3 text-emerald-600 shadow-sm">Docs/Sheets</div>
              </div>
            </div>
          </div>

          {/* Row 3: Zero-Trust Shield */}
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div data-scroll-anim="left" className="scroll-from-left flex flex-col items-center justify-center gap-5 rounded-3xl bg-gradient-to-br from-sky-100 via-blue-50 to-cyan-200 p-8 text-slate-900">
              <div className="flex items-center gap-6">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-[#0D1219] font-mono text-xs font-black text-sky-400 shadow-lg">
                  IoT
                </span>
                <div className="flex h-24 w-24 flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-blue-700 to-cyan-500 text-white shadow-[0_0_0_12px_rgba(37,99,235,0.12),0_0_0_24px_rgba(6,182,212,0.08)]">
                  <ShieldCheck className="h-7 w-7" />
                  <span className="font-mono text-[10px] font-black mt-0.5">SHA-384</span>
                </div>
                <span className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-emerald-600 text-xs font-black text-white shadow-lg">
                  Klien
                </span>
              </div>
              <div className="flex flex-wrap justify-center gap-2 font-mono text-[10.5px] font-extrabold">
                <span className="rounded-full bg-white px-3 py-1 shadow-sm">PostgreSQL RLS</span>
                <span className="rounded-full bg-white px-3 py-1 shadow-sm">Step-Up 2FA</span>
                <span className="rounded-full bg-white px-3 py-1 shadow-sm">ISO 27001 Ready</span>
              </div>
            </div>
            <div data-scroll-anim="right" className="scroll-from-right">
              <h3 className="text-3xl font-black leading-tight sm:text-4xl">
                Keamanan{" "}
                <span className="inline-block bg-gradient-to-r from-sky-400 via-emerald-400 to-amber-300 bg-clip-text pr-[0.08em] pb-[0.04em] text-transparent">
                  Zero-Trust
                </span>{" "}
                yang siap diaudit kapan saja
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">
                Sensor IoT bekerja secara Outbound-Only tanpa membuka port firewall, data tiap klien terisolasi penuh lewat PostgreSQL RLS, dan seluruh perubahan tercatat dalam rantai hash SHA-384 anti-manipulasi.
              </p>
            </div>
          </div>

          {/* Row 4: Organized Tickets/Assets */}
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div data-scroll-anim="left" className="scroll-from-left order-2 lg:order-1">
              <h3 className="text-3xl font-black leading-tight sm:text-4xl">
                Jaga setiap tiket, aset &amp; SLA tetap{" "}
                <span className="inline-block bg-gradient-to-r from-sky-400 via-purple-400 to-amber-300 bg-clip-text pr-[0.08em] pb-[0.04em] text-transparent">
                  Terorganisir
                </span>
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">
                Dari pelacakan tiket 4 tahap, kunci offboarding anti akun hantu, hingga rekap biaya listrik FinOps — semua tersinkron realtime antara Website dan HP Android Anda.
              </p>
            </div>
            <div data-scroll-anim="right" className="scroll-from-right order-1 lg:order-2 rounded-3xl bg-gradient-to-br from-rose-200 via-orange-100 to-emerald-100 p-6 text-slate-900 space-y-2.5">
              {[
                { title: "#INC-2048 • Pemulihan VPN Finance", sub: "Budi IT • Target 11:30 WIB", pill: "Dikerjakan", cls: "bg-blue-100 text-blue-800" },
                { title: "#AST-LPT-019 • BAST ThinkPad X1", sub: "Tersimpan di Google Docs & Drive", pill: "Terverifikasi", cls: "bg-emerald-100 text-emerald-800" },
                { title: "#WO-313 • Restore Drill PostgreSQL", sub: "Terjadwal 22:00 di Google Calendar", pill: "Siap Eksekusi", cls: "bg-amber-100 text-amber-800" },
              ].map((it) => (
                <div key={it.title} className="flex items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 shadow">
                  <div>
                    <strong className="text-xs sm:text-sm">{it.title}</strong>
                    <div className="text-[11px] text-slate-500">{it.sub}</div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-extrabold ${it.cls}`}>{it.pill}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. PERFORATED BOARDING-PASS MOBILE APP DOWNLOAD TICKET */}
      <section id="mobile-ticket" className="bg-white px-4 py-16 text-center sm:px-6">
        <div className="mx-auto max-w-4xl">
          <div data-scroll-anim="up" className="scroll-rise">
            <div className="text-xl font-bold text-slate-500 sm:text-2xl">Kendali IT &amp; IoT di genggaman Anda</div>
            <h2 className="mt-1 text-3xl font-black tracking-tight sm:text-5xl">
              Unduh aplikasi <span className="border-b-4 border-[#0D1219] pb-0.5">NusaOps Mobile</span>
            </h2>
          </div>

          <div data-scroll-anim="up" className="scroll-scale-up mt-10 grid overflow-hidden rounded-3xl border border-slate-200 bg-white text-left shadow-[0_24px_56px_rgba(13,18,25,0.08)] md:grid-cols-12">
            <div className="flex flex-col justify-between p-7 sm:p-9 md:col-span-8 md:border-r-2 md:border-dashed md:border-slate-300">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0D1219] via-blue-700 to-cyan-500 text-2xl font-black text-white shadow-lg">
                  N
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-black">NusaOps Mobile v1.1</h3>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Pelanggan, Akun Tamu &amp; Auto-Login 8 Role • Realtime Sync 2-Arah
                  </p>
                </div>
              </div>
              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-slate-100 pt-5 text-xs">
                <div>
                  <div className="text-slate-500">Biaya Unduh</div>
                  <strong className="text-sm">Gratis (Bebas)</strong>
                </div>
                <div>
                  <div className="text-slate-500">Tersedia di</div>
                  <strong className="text-sm">Android APK &amp; Web</strong>
                </div>
                <div>
                  <div className="text-slate-500">Integrasi</div>
                  <strong className="text-sm">QR • Keep • Meet</strong>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center gap-3 bg-slate-50/60 p-7 md:col-span-4">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <QRCodeSVG value={apkUrl} size={116} level="M" />
              </div>
              <div className="text-xs font-semibold text-slate-500">Scan QR untuk unduh APK</div>
              <a
                href={apkUrl}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#11161E] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                <Download className="h-3.5 w-3.5" /> Unduh Android APK
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 7. DRAMATIC DARK VIGNETTE MOSAIC FOOTER */}
      <footer className="relative overflow-hidden bg-[#0D1219] px-4 py-14 text-white sm:px-8">
        <div className="pointer-events-none absolute inset-0 grid grid-cols-3 gap-3 p-4 opacity-15 blur-[1px] sm:grid-cols-6 font-mono text-[10px]">
          {[
            "RACK B • 26.4°C",
            "#CBL-042 10Gbps",
            "SLA 99.94%",
            "POSTGRESQL RLS",
            "GOOGLE MEET READY",
            "ANDROID APK SYNC",
            "BAST GOOGLE DOCS",
            "SHEETS FINOPS",
            "GOOGLE KEEP SYNC",
            "SNMPv3 IPAM",
            "RESTORE DRILL",
            "STEP-UP 2FA",
          ].map((item) => (
            <div key={item} className="h-28 rounded-2xl border border-slate-700 bg-slate-800/80 p-3 text-slate-300">
              {item}
            </div>
          ))}
        </div>

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-cyan-400 text-sm font-black text-white">
                N
              </span>
              <strong className="text-base">NusaOps — IT Workflow</strong>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-1 font-mono text-[11px] font-bold text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> ALL 6 LAYERS OPERATIONAL • 99.94% SLA
            </div>
          </div>

          <div data-scroll-anim="up" className="scroll-rise mx-auto my-12 max-w-3xl text-center">
            <h2 className="text-3xl font-black leading-tight tracking-tight sm:text-5xl">
              Masa depan operasional IT sudah di sini.
              <br />
              Pastikan infrastruktur Anda selalu terkendali.
            </h2>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/login"
                className="rounded-full bg-white px-6 py-3 text-sm font-extrabold text-[#0D1219] hover:bg-slate-100"
              >
                Mulai Mode Tamu / Daftar
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSelectedService(MANAGED_SERVICES[0]);
                  setBookingDone(false);
                }}
                className="rounded-full bg-emerald-500 px-6 py-3 text-sm font-extrabold text-slate-950 hover:bg-emerald-400"
              >
                Jadwalkan Google Meet
              </button>
              <Link
                href="/login"
                className="rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20"
              >
                Coba Demo Auto-Login 8 Role
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400">
            <div>
              Dikembangkan oleh <strong className="text-white">Karya Berdua Official</strong> • Jakarta, Indonesia
            </div>
            <div className="flex flex-wrap gap-5">
              <span>© 2026 NusaOps IT Workflow</span>
              <Link href="/download" className="hover:text-white">
                Unduh Android APK
              </Link>
              <Link href="/app" className="hover:text-white">
                Workspace 8 Role
              </Link>
              <a
                href={buildGmailComposeUrl({
                  subject: "Pertanyaan Layanan NusaOps IT Workflow",
                  body: "Halo Tim Karya Berdua Official,\n\nSaya tertarik mengetahui lebih lanjut tentang NusaOps.",
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white"
              >
                karyaberdua.official@gmail.com
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* NATIVE <dialog> MODAL: SERVICE DETAIL + INSTANT GOOGLE CALENDAR / MEET BOOKING */}
      <dialog
        ref={dialogRef}
        onCancel={() => setSelectedService(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setSelectedService(null);
        }}
        className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-0 text-[#0D1219] shadow-2xl"
      >
        {selectedService ? (
          <div className="p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-mono text-[10.5px] font-extrabold text-blue-700">
                  {selectedService.sla} • RESPON {selectedService.responseTime}
                </span>
                <h3 className="mt-2 text-lg font-black">{selectedService.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                aria-label="Tutup dialog layanan"
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs leading-relaxed text-slate-600">{selectedService.shortDesc}</p>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1.5">
              <strong className="text-blue-800">Output Otomatis ke Ekosistem Google Anda:</strong>
              {selectedService.googleOutputs.map((out) => (
                <div key={out} className="flex items-start gap-2 text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>{out}</span>
                </div>
              ))}
              <div className="pt-1 font-mono text-[11px] text-slate-500">{selectedService.roadmap}</div>
            </div>

            {bookingDone ? (
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-xs text-emerald-950 space-y-2">
                <div className="font-extrabold">Event Google Calendar &amp; Meet Siap!</div>
                <p>Halaman penjadwalan Google Calendar sudah dibuka di tab baru. Anda juga bisa langsung memulai ruang rapat Google Meet atau mengirim konfirmasi Gmail.</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href="https://meet.google.com/new"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 font-bold text-white"
                  >
                    <Video className="h-3.5 w-3.5" /> Buka Google Meet
                  </a>
                  <a
                    href={buildGmailComposeUrl({
                      subject: `[Booking NusaOps] ${selectedService.title}`,
                      body: `Halo Tim Karya Berdua,\n\nSaya ${bookingName || "Pelanggan"} telah menjadwalkan sesi ${bookingSlot} untuk layanan ${selectedService.title}.`,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-800"
                  >
                    <Mail className="h-3.5 w-3.5" /> Kirim Gmail
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="space-y-3 border-t border-slate-200 pt-3">
                <div className="text-xs font-extrabold">Jadwalkan Konsultasi Gratis 30 Menit (Google Calendar + Meet)</div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={bookingName}
                    onChange={(e) => setBookingName(e.target.value)}
                    placeholder="Nama / Perusahaan Anda"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                  <input
                    type="email"
                    required
                    value={bookingEmail}
                    onChange={(e) => setBookingEmail(e.target.value)}
                    placeholder="Email Google Anda"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {["Sen, 29 Des • 10:00", "Sen, 29 Des • 13:30 WIB", "Sel, 30 Des • 15:00"].map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setBookingSlot(slot)}
                      className={`rounded-xl border px-2 py-2 text-[11px] font-bold ${
                        bookingSlot === slot
                          ? "border-emerald-600 bg-emerald-500 text-slate-950"
                          : "border-slate-200 bg-slate-50 text-slate-700"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-500 py-2.5 text-xs font-black text-slate-950 hover:bg-emerald-400"
                  >
                    <Calendar className="h-4 w-4" /> Konfirmasi &amp; Buat Event Google Meet
                  </button>
                  <a
                    href="https://slides.google.com/create"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700"
                  >
                    Proposal Slides <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </form>
            )}
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
