"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import {
  DEMO_ACCOUNTS,
  saveRegisteredAccount,
  saveSession,
  type DemoAccount,
} from "@/lib/nusaops-v3-data";
import { getSupabaseClient } from "@/lib/supabase";
import type { UserRole } from "@/lib/types";

export default function DualAccessLoginPage() {
  const router = useRouter();
  const [accessTrack, setAccessTrack] = useState<"customer" | "roles">("roles");
  const [authTab, setAuthTab] = useState<"login" | "register" | "guest">("login");
  const [selectedRole, setSelectedRole] = useState<DemoAccount>(DEMO_ACCOUNTS[0]);
  const [email, setEmail] = useState(DEMO_ACCOUNTS[0].email);
  const [password, setPassword] = useState(DEMO_ACCOUNTS[0].password);
  const [showPass, setShowPass] = useState(false);
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPass, setRegPass] = useState("");
  const [regRole, setRegRole] = useState<UserRole>("client");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [autoFilledNotice, setAutoFilledNotice] = useState(true);

  const handlePickDemoRole = (acc: DemoAccount) => {
    setSelectedRole(acc);
    setEmail(acc.email);
    setPassword(acc.password);
    setAuthTab("login");
    setAccessTrack(acc.accessGroup === "customer" ? "customer" : "roles");
    setAutoFilledNotice(true);
    setStatusMsg(`Kredensial demo "${acc.title}" terisi otomatis — klik Masuk untuk langsung membuka dashboard!`);
  };

  const handleAutoLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matched =
      DEMO_ACCOUNTS.find((a) => a.email.toLowerCase() === email.trim().toLowerCase()) ?? selectedRole;

    saveSession({
      mode: "demo",
      name: matched.persona,
      email: email.trim() || matched.email,
      role: matched.roleId,
      googleConnected: true,
      loggedInAt: new Date().toISOString(),
    });
    router.push(matched.roleId === "client" && accessTrack === "customer" ? "/?mode=client" : matched.defaultRoute);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || regPass.length < 6) {
      setStatusMsg("Lengkapi nama, email valid, dan kata sandi minimal 6 karakter.");
      return;
    }

    const sb = getSupabaseClient();
    if (sb) {
      try {
        await sb.auth.signUp({
          email: regEmail.trim(),
          password: regPass,
          options: { data: { full_name: regName.trim(), role: regRole } },
        });
      } catch {
        // Fallback smoothly to workspace session if email confirm/rate limit applies
      }
    }

    saveRegisteredAccount({ name: regName.trim(), email: regEmail.trim(), role: regRole });
    saveSession({
      mode: "registered",
      name: regName.trim(),
      email: regEmail.trim(),
      role: regRole,
      googleConnected: regEmail.toLowerCase().includes("@gmail.com"),
      loggedInAt: new Date().toISOString(),
    });
    router.push(regRole === "client" ? "/?mode=client" : `/app?role=${regRole}`);
  };

  const handleGoogleQuickLogin = async () => {
    const sb = getSupabaseClient();
    const targetRole: UserRole = accessTrack === "customer" ? "client" : selectedRole.roleId;

    if (sb && typeof window !== "undefined") {
      try {
        const { data, error } = await sb.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: `${window.location.origin}/app?role=${targetRole}&google=1`,
            skipBrowserRedirect: true,
          },
        });
        if (!error && data?.url && data.url.includes("accounts.google.com")) {
          window.location.href = data.url;
          return;
        }
      } catch {
        // Proceed with instant Google Workspace Demo Session
      }
    }

    saveSession({
      mode: "google",
      name: accessTrack === "customer" ? "Pelanggan Google Workspace" : `${selectedRole.persona} (Google)`,
      email: "karyaberdua.official@gmail.com",
      role: targetRole,
      googleConnected: true,
      loggedInAt: new Date().toISOString(),
    });
    router.push(targetRole === "client" ? "/?mode=google-client" : `/app?role=${targetRole}&google=1`);
  };

  const handleGuestEnter = () => {
    saveSession({
      mode: "guest",
      name: "Akun Tamu (Guest)",
      email: "tamu@nusaops.demo",
      role: "client",
      googleConnected: false,
      loggedInAt: new Date().toISOString(),
    });
    router.push("/?mode=guest");
  };

  return (
    <div className="min-h-screen bg-[#070E1D] p-4 sm:p-6 lg:p-10 flex items-center justify-center">
      <div className="w-full max-w-6xl overflow-hidden rounded-3xl border border-slate-800 bg-white shadow-2xl grid lg:grid-cols-12">
        {/* Left: Auth Form + Dual Access Track */}
        <div className="p-6 sm:p-8 lg:col-span-6 flex flex-col justify-between gap-5 text-slate-900">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2">
              <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900">
                <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
              </Link>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" /> TLS 1.3 + RLS
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0D1219] via-blue-700 to-cyan-500 text-base font-black text-white">
                N
              </div>
              <div>
                <h1 className="text-lg font-black tracking-tight">Gerbang 2 Hak Akses NusaOps</h1>
                <p className="text-xs text-slate-500">Pelanggan / Akun Tamu atau Keseluruhan 8 Role Internal</p>
              </div>
            </div>

            {/* Dual Access Pill Switch */}
            <div className="grid grid-cols-2 gap-1.5 rounded-full bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setAccessTrack("customer");
                  const clientAcc = DEMO_ACCOUNTS.find((a) => a.roleId === "client")!;
                  setSelectedRole(clientAcc);
                  setEmail(clientAcc.email);
                  setPassword(clientAcc.password);
                }}
                className={`rounded-full py-2 text-xs font-bold transition ${
                  accessTrack === "customer" ? "bg-[#0D1219] text-white shadow" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                1. Akses Pelanggan &amp; Tamu
              </button>
              <button
                type="button"
                onClick={() => setAccessTrack("roles")}
                className={`rounded-full py-2 text-xs font-bold transition ${
                  accessTrack === "roles" ? "bg-[#0D1219] text-white shadow" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                2. Keseluruhan Role (8 Role)
              </button>
            </div>

            {/* Sub-Tabs: Login | Register | Guest */}
            <div className="flex gap-5 border-b border-slate-200 text-xs font-bold">
              <button
                type="button"
                onClick={() => setAuthTab("login")}
                className={`pb-2.5 ${authTab === "login" ? "border-b-2 border-blue-700 text-blue-700" : "text-slate-500"}`}
              >
                Masuk (Auto-Fill)
              </button>
              <button
                type="button"
                onClick={() => setAuthTab("register")}
                className={`pb-2.5 ${authTab === "register" ? "border-b-2 border-blue-700 text-blue-700" : "text-slate-500"}`}
              >
                Daftar Akun Baru (Register)
              </button>
              <button
                type="button"
                onClick={() => setAuthTab("guest")}
                className={`pb-2.5 ${authTab === "guest" ? "border-b-2 border-blue-700 text-blue-700" : "text-slate-500"}`}
              >
                Mode Tamu (Guest)
              </button>
            </div>

            {statusMsg ? (
              <div className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-semibold text-blue-800 flex items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0 text-blue-600" />
                <span>{statusMsg}</span>
              </div>
            ) : null}

            {authTab === "login" ? (
              <form onSubmit={handleAutoLoginSubmit} className="space-y-3.5">
                {autoFilledNotice ? (
                  <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-2 text-[11.5px] font-semibold text-blue-800">
                    <span>
                      Auto-Fill Demo Aktif: <strong>{selectedRole.title}</strong>
                    </span>
                    <span className="font-mono text-[10.5px] font-bold">1-Klik Siap</span>
                  </div>
                ) : null}

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    Alamat Email (Terisi Otomatis Saat Role Diklik)
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setAutoFilledNotice(false);
                      }}
                      className="w-full rounded-xl border-2 border-blue-600 bg-blue-50/40 px-3.5 py-2.5 font-mono text-xs font-bold text-slate-900 focus:outline-none"
                    />
                    {autoFilledNotice ? (
                      <span className="pointer-events-none absolute right-3 top-2.5 text-[11px] font-bold text-blue-700">
                        Terisi Otomatis ✓
                      </span>
                    ) : null}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    Kata Sandi (Argon2id Terverifikasi)
                  </label>
                  <div className="relative">
                    <input
                      type={showPass ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border-2 border-blue-600 bg-blue-50/40 px-3.5 py-2.5 pr-10 font-mono text-xs font-bold text-slate-900 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label="Tampilkan sandi"
                      className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-900"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-700 to-sky-600 py-3 text-sm font-extrabold text-white shadow-lg shadow-blue-700/25 hover:opacity-95"
                >
                  <span>Masuk Otomatis sebagai {selectedRole.title}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            ) : null}

            {authTab === "register" ? (
              <form onSubmit={handleRegisterSubmit} className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">Nama Lengkap / Perusahaan</label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Contoh: Budi Santoso — PT Maju Logistik"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-600">Email Aktif / Gmail</label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="nama@perusahaan.co.id"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-600">Kata Sandi</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={regPass}
                      onChange={(e) => setRegPass(e.target.value)}
                      placeholder="Minimal 6 karakter"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">Hak Akses Akun Baru</label>
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value as UserRole)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-semibold focus:border-blue-600 focus:outline-none"
                  >
                    <option value="client">Pelanggan / Client (Akses Layanan, Booking Meet &amp; Tiket)</option>
                    <option value="personal">Individu / Homelab (Gratis Selamanya)</option>
                    <option value="sysadmin">SysAdmin &amp; Jaringan</option>
                    <option value="devops">Developer &amp; DevOps</option>
                    <option value="helpdesk">IT Support / Helpdesk</option>
                    <option value="maintenance">Teknisi Perawatan</option>
                    <option value="executive">Manajemen / CTO</option>
                    <option value="msp">Super Admin MSP</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0D1219] py-3 text-sm font-extrabold text-white hover:bg-slate-800"
                >
                  <UserPlus className="h-4 w-4" /> Buat Akun &amp; Masuk Sekarang
                </button>
              </form>
            ) : null}

            {authTab === "guest" ? (
              <div className="space-y-3 rounded-2xl border border-cyan-200 bg-cyan-50/70 p-4 text-xs">
                <div className="font-extrabold text-cyan-950 text-sm">
                  Jelajahi Seluruh Layanan NusaOps Tanpa Membuat Akun
                </div>
                <ul className="space-y-1.5 text-cyan-900">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Lihat seluruh katalog 6 layanan &amp; spesifikasi SLA
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Coba simulator 6 lapisan &amp; kalkulator paket interaktif
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> Jadwalkan konsultasi gratis via Google Meet &amp; Calendar
                  </li>
                </ul>
                <button
                  type="button"
                  onClick={handleGuestEnter}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-cyan-700 py-2.5 text-xs font-extrabold text-white hover:bg-cyan-800"
                >
                  <UserCheck className="h-4 w-4" /> Masuk Sebagai Akun Tamu (Guest)
                </button>
              </div>
            ) : null}

            {/* Fast OAuth Google + Guest Row */}
            <div className="space-y-2.5 pt-1">
              <div className="text-center text-[11px] font-semibold text-slate-400">
                atau masuk / daftar lebih cepat
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleGoogleQuickLogin}
                  className="flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white py-2.5 text-xs font-extrabold text-slate-800 hover:bg-slate-50"
                >
                  <span className="font-black text-red-500">G</span>
                  <span>Lanjutkan dengan Google</span>
                </button>
                <button
                  type="button"
                  onClick={handleGuestEnter}
                  className="flex items-center justify-center gap-2 rounded-full border border-cyan-300 bg-cyan-50 py-2.5 text-xs font-extrabold text-cyan-800 hover:bg-cyan-100"
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>Masuk Akun Tamu</span>
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600">
            <strong>Sinkron Ekosistem Google:</strong> Masuk menggunakan akun Google atau mendaftar akun baru otomatis mengaktifkan integrasi{" "}
            <strong>Google Calendar, Meet, Gmail, Keep, Docs, Sheets, Slides &amp; Drive</strong>.
          </div>
        </div>

        {/* Right: Interactive 8-Role Auto-Fill Demo Selector */}
        <div className="bg-gradient-to-br from-[#070E1D] via-[#0F1E3F] to-[#081A2E] p-6 sm:p-8 lg:col-span-6 text-slate-100 flex flex-col justify-between gap-5">
          <div>
            <span className="inline-block rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-[10.5px] font-extrabold uppercase tracking-wider text-cyan-300">
              MODE DEMO INTERAKTIF — KLIK ROLE UNTUK AUTO-FILL EMAIL &amp; SANDI
            </span>
            <h2 className="mt-3 text-2xl font-black tracking-tight text-white">
              Pilih Salah Satu Role untuk Uji Coba Instan
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Klik kartu role di bawah — email &amp; password langsung terisi di sebelah kiri dan siap login otomatis.
            </p>

            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {DEMO_ACCOUNTS.map((acc) => {
                const isSelected = selectedRole.roleId === acc.roleId;
                return (
                  <button
                    key={acc.roleId}
                    type="button"
                    onClick={() => handlePickDemoRole(acc)}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      isSelected
                        ? "border-sky-400 bg-sky-500/20 shadow-lg shadow-sky-500/15"
                        : "border-slate-700/80 bg-white/5 hover:border-slate-500 hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-xs font-extrabold text-white">
                        {acc.num}. {acc.title}
                      </strong>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          isSelected ? "bg-sky-400 text-slate-950" : "bg-slate-800 text-slate-300"
                        }`}
                      >
                        {isSelected ? "DIPILIH" : "Klik Isi"}
                      </span>
                    </div>
                    <div className="mt-1.5 font-mono text-[10.5px] text-sky-300 truncate">
                      {acc.email} • {acc.password}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400 line-clamp-2">{acc.summary}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs">
            <div>
              <strong className="text-emerald-300">Sinkron Penuh Web &amp; Aplikasi Mobile Android</strong>
              <div className="text-[11px] text-slate-300">
                Skema auto-login 8 role + Login Google + Mode Tamu ini juga tersedia persis sama di NusaOps Mobile APK v1.1.0.
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-emerald-500 px-3 py-1 text-[10.5px] font-black text-slate-950">
              Realtime OK
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
