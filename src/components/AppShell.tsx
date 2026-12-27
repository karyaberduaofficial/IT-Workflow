"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Building2,
  CalendarClock,
  Cpu,
  Download,
  HardDrive,
  Headphones,
  Home,
  LayoutGrid,
  LogIn,
  Menu,
  Moon,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sun,
  TrendingUp,
  UserCircle2,
  Wrench,
  X,
} from "lucide-react";
import { ROLES, type NavSection, type RoleMeta, type Tenant, type UserRole } from "@/lib/types";

interface NavDef {
  id: NavSection;
  label: string;
  group: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavDef[] = [
  { id: "client_portal", label: "Portal Layanan IT", group: "Layanan", icon: Headphones },
  { id: "personal", label: "Ringkasan Personal", group: "Utama", icon: Home },
  { id: "msp", label: "Portfolio Klien (MSP)", group: "Utama", icon: Building2 },
  { id: "executive", label: "Eksekutif & FinOps", group: "Utama", icon: TrendingUp },
  { id: "topology", label: "Peta 6 Lapisan & Blast", group: "Infrastruktur", icon: Network },
  { id: "racks", label: "Rack 42U & Kabel QR", group: "Infrastruktur", icon: HardDrive },
  { id: "ipam", label: "IPAM & Auto-Discovery", group: "Infrastruktur", icon: LayoutGrid },
  { id: "observability", label: "Observability & DB", group: "Monitoring & IoT", icon: Activity },
  { id: "iot", label: "IoT & Aturan Otomasi", group: "Monitoring & IoT", icon: Cpu },
  { id: "helpdesk", label: "Helpdesk & SLA", group: "Operasional", icon: Headphones },
  { id: "maintenance", label: "Perawatan & Sparepart", group: "Operasional", icon: Wrench },
  { id: "ops_advanced", label: "War Room, HR & Vendor", group: "Operasional", icon: ShieldAlert },
  { id: "google_hub", label: "Ekosistem Google Hub", group: "Integrasi Google", icon: CalendarClock },
  { id: "governance", label: "Profil, Role & Audit", group: "Tata Kelola", icon: ShieldCheck },
];

export interface ToastItem {
  id: string;
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
}

export function AppShell({
  role,
  onRoleChange,
  section,
  onSectionChange,
  tenants,
  activeTenantId,
  onTenantChange,
  connected,
  lastSyncedAt,
  searchQuery,
  onSearchChange,
  toast,
  onDismissToast,
  previewBanner,
  onExitPreview,
  children,
}: {
  role: UserRole;
  onRoleChange: (r: UserRole) => void;
  section: NavSection;
  onSectionChange: (s: NavSection) => void;
  tenants: Tenant[];
  activeTenantId: string | null;
  onTenantChange: (id: string) => void;
  connected: boolean;
  lastSyncedAt: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  toast: ToastItem | null;
  onDismissToast: () => void;
  previewBanner?: string | null;
  onExitPreview?: () => void;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const roleMeta: RoleMeta = ROLES.find((r) => r.id === role) ?? ROLES[0];
  const isClientOnly = role === "client";
  const visibleNav = NAV_ITEMS.filter((item) => roleMeta.allowedSections.includes(item.id));
  const groups = Array.from(new Set(visibleNav.map((n) => n.group)));
  const activeTenant = tenants.find((t) => t.id === activeTenantId) ?? tenants[0];

  useEffect(() => {
    const curr = document.documentElement.getAttribute("data-theme");
    setTheme(curr === "dark" ? "dark" : "light");
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute("content", next);
    try {
      const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      if ((next === "dark") === systemDark) {
        localStorage.removeItem("nusaops-theme");
      } else {
        localStorage.setItem("nusaops-theme", next);
      }
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Unified Locked Sidebar (#0F172A Light / #070B14 Dark NOC) */}
      {!isClientOnly ? (
        <aside
          className={`hidden md:flex flex-col shrink-0 border-r border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] text-slate-300 transition-[width] duration-150 ${
            collapsed ? "w-16" : "w-60"
          }`}
        >
          <div className="flex h-14 items-center justify-between border-b border-slate-800 px-3.5">
            <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-blue-600 text-xs font-extrabold text-white">
                N
              </div>
              {!collapsed ? (
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-white tracking-tight">NusaOps</div>
                  <div className="truncate text-[10.5px] text-slate-400">
                    {activeTenant?.code?.toUpperCase() ?? "JKT-HQ"} • v3.0
                  </div>
                </div>
              ) : null}
            </Link>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4" aria-label="Navigasi utama">
            {groups.map((grp) => (
              <div key={grp}>
                {!collapsed ? (
                  <div className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {grp}
                  </div>
                ) : null}
                <div className="space-y-0.5">
                  {visibleNav
                    .filter((i) => i.group === grp)
                    .map((item) => {
                      const Icon = item.icon;
                      const active = section === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSectionChange(item.id)}
                          title={item.label}
                          className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[12.5px] font-medium transition-colors duration-150 ${
                            active
                              ? "bg-blue-600 text-white font-semibold"
                              : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                          {!collapsed ? <span className="truncate">{item.label}</span> : null}
                        </button>
                      );
                    })}
                </div>
              </div>
            ))}
          </nav>

          <div className="border-t border-slate-800 p-2.5 space-y-2">
            <Link
              href="/"
              className="flex items-center justify-center gap-2 rounded-md border border-slate-700 bg-slate-900/70 px-2.5 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-slate-800"
            >
              <Home className="h-3.5 w-3.5 shrink-0" />
              {!collapsed ? <span>Beranda Pelanggan</span> : null}
            </Link>
            <Link
              href="/login"
              className="flex items-center justify-center gap-2 rounded-md border border-slate-700 bg-slate-900/70 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-slate-800"
            >
              <LogIn className="h-3.5 w-3.5 shrink-0" />
              {!collapsed ? <span>Auto-Login / Ganti Akun</span> : null}
            </Link>
            <Link
              href="/download"
              className="flex items-center justify-center gap-2 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-blue-300 hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5 shrink-0" />
              {!collapsed ? <span>Unduh App Mobile</span> : null}
            </Link>
            {!collapsed ? (
              <div className="flex items-center gap-2.5 rounded-md px-2 py-1.5">
                <UserCircle2 className="h-6 w-6 text-blue-400 shrink-0" />
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-white">{roleMeta.personaName}</div>
                  <div className="truncate text-[10.5px] text-slate-400">{roleMeta.label}</div>
                </div>
              </div>
            ) : null}
          </div>
        </aside>
      ) : null}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && !isClientOnly ? (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="w-64 bg-[#0F172A] text-slate-200 p-4 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="font-bold text-white">NusaOps</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu"
                className="p-1 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-3 space-y-1 flex-1 overflow-y-auto">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSectionChange(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium ${
                      section === item.id ? "bg-blue-600 text-white" : "text-slate-300"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <button
            type="button"
            aria-label="Tutup overlay menu"
            className="flex-1 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      ) : null}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {previewBanner ? (
          <div className="flex items-center justify-between bg-amber-600 px-4 py-1.5 text-xs font-semibold text-white">
            <span>{previewBanner}</span>
            {onExitPreview ? (
              <button
                type="button"
                onClick={onExitPreview}
                className="rounded bg-white/20 px-2.5 py-0.5 text-[11px] hover:bg-white/30"
              >
                Kembali ke Role Asal
              </button>
            ) : null}
          </div>
        ) : null}

        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 lg:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            {!isClientOnly ? (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Buka menu navigasi"
                className="rounded-md border border-[var(--border-hairline)] p-1.5 md:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
            ) : (
              <Link href="/" className="flex items-center gap-2 font-bold text-sm">
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-700 text-xs text-white">
                  N
                </span>
                <span>Portal IT Kantor</span>
              </Link>
            )}

            {tenants.length > 0 && !isClientOnly ? (
              <label className="hidden sm:flex items-center gap-1.5">
                <span className="sr-only">Pilih Workspace</span>
                <select
                  value={activeTenantId ?? ""}
                  onChange={(e) => onTenantChange(e.target.value)}
                  className="max-w-[200px] truncate rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] focus:border-blue-600 focus:outline-none"
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            <div className="relative hidden lg:block w-64">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[var(--text-muted)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari aset, kabel QR, IP, tiket..."
                aria-label="Pencarian global"
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] py-1.5 pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Live Realtime Cloud Sync Indicator */}
            <div
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tabular-nums ${
                connected
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
              }`}
              title={`Terakhir sinkron: ${lastSyncedAt}`}
            >
              <Radio className={`h-3 w-3 ${connected ? "animate-pulse" : ""}`} />
              <span>{connected ? `Realtime • ${lastSyncedAt}` : "Menghubungkan..."}</span>
            </div>

            {/* Interactive 8-Role Switcher */}
            <label className="flex items-center gap-1.5">
              <span className="hidden xl:inline text-[11px] font-semibold text-[var(--text-muted)]">Role:</span>
              <select
                value={role}
                onChange={(e) => onRoleChange(e.target.value as UserRole)}
                aria-label="Pilih Role Pengguna"
                className="rounded-md border border-blue-600/40 bg-blue-600/10 px-2.5 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 focus:border-blue-600 focus:outline-none"
              >
                {ROLES.map((r) => (
                  <option key={r.id} value={r.id} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                    {r.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Beralih ke Mode Terang" : "Beralih ke Mode Gelap NOC"}
              title={theme === "dark" ? "Mode Terang" : "Mode Gelap NOC"}
              className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>

      {/* Accessible Live Toast Region */}
      <div role="region" aria-label="Notifikasi" aria-live="polite" className="fixed bottom-5 right-5 z-40">
        {toast ? (
          <div className="flex items-center gap-3 rounded-lg border border-[var(--border-hairline)] border-l-4 border-l-emerald-600 bg-[var(--bg-surface)] px-4 py-2.5 text-xs shadow-lg">
            <span className="font-medium text-[var(--text-primary)]">{toast.message}</span>
            {toast.undoLabel && toast.onUndo ? (
              <button
                type="button"
                onClick={toast.onUndo}
                className="font-bold text-blue-600 underline hover:text-blue-700"
              >
                {toast.undoLabel}
              </button>
            ) : null}
            <button
              type="button"
              onClick={onDismissToast}
              aria-label="Tutup notifikasi"
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
