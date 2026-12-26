"use client";

import { useMemo, useState } from "react";
import { BookOpen, CheckCircle2, Laptop, MessageSquare, Plus, Send, ShieldCheck, Wrench } from "lucide-react";
import type { Ticket } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

const KB_ARTICLES = [
  { title: "Cara Reset Profil VPN WireGuard di Windows & macOS", views: "342x dibantu", tag: "Jaringan" },
  { title: "Mengatasi Printer Lantai 3 Tidak Terdeteksi", views: "218x dibantu", tag: "Hardware" },
  { title: "Panduan Aktivasi Passkey & 2FA di HP Baru", views: "194x dibantu", tag: "Keamanan" },
];

export function ClientPortalView({
  tickets,
  onCreateTicket,
  onReplyTicket,
}: {
  tickets: Ticket[];
  onCreateTicket: (input: {
    subject: string;
    description: string;
    category: string;
    reporterName: string;
    ciCode?: string;
    ciName?: string;
    priority: Ticket["priority"];
  }) => Promise<Ticket | null>;
  onReplyTicket: (ticket: Ticket, text: string, internal: boolean) => Promise<void>;
}) {
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState("Jaringan & VPN");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [deviceCode, setDeviceCode] = useState("AST-LPT-089");
  const [submitting, setSubmitting] = useState(false);
  const [replyText, setReplyText] = useState("");

  const activeTicket = tickets[0] ?? null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;
    setSubmitting(true);
    try {
      await onCreateTicket({
        subject: subject.trim(),
        description: description.trim() || subject.trim(),
        category,
        reporterName: "Rina Putri",
        ciCode: deviceCode,
        ciName: deviceCode === "AST-LPT-089" ? "MacBook Pro 14 (Garansi Aktif)" : "Monitor Dell 27 UltraSharp",
        priority: category === "Server & IoT" ? "high" : "medium",
      });
      setSubject("");
      setDescription("");
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  const stepIndex =
    activeTicket?.status === "resolved"
      ? 4
      : activeTicket?.status === "in_progress" || activeTicket?.status === "waiting_user"
        ? 3
        : 2;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-center">
        <h1 className="text-xl font-bold tracking-tight">Halo Rina, ada yang bisa tim IT bantu hari ini?</h1>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Tanpa istilah teknis rumit — klik perangkat Anda atau buat laporan, progres langsung terpantau realtime.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-4">
          {[
            { label: "Laporkan Kerusakan", desc: "Laptop, Wi-Fi, atau printer", cat: "Hardware Kantor", icon: Wrench },
            { label: "Minta Akses & VPN", desc: "Lisensi aplikasi, VPN, email", cat: "Jaringan & VPN", icon: ShieldCheck },
            { label: "Pinjam Perangkat", desc: "Proyektor, laptop cadangan", cat: "Peminjaman Aset", icon: Laptop },
            { label: "Panduan Mandiri", desc: "Solusi cepat tanpa menunggu", cat: "Panduan", icon: BookOpen },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.label}
                type="button"
                onClick={() => {
                  if (card.cat !== "Panduan") {
                    setCategory(card.cat);
                    setShowForm(true);
                  }
                }}
                className="flex flex-col items-start rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 text-left transition-colors hover:border-blue-600"
              >
                <Icon className="h-4 w-4 text-blue-600" />
                <div className="mt-2 text-xs font-bold">{card.label}</div>
                <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">{card.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="rounded-[10px] border border-blue-600/40 bg-[var(--bg-surface)] p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Buat Laporan Baru (Langsung Terkirim ke Helpdesk &amp; HP Teknisi)</h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              Tutup
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs">
              <span className="font-semibold">Kategori</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2"
              >
                <option>Jaringan &amp; VPN</option>
                <option>Hardware Kantor</option>
                <option>Akses &amp; Akun</option>
                <option>Peminjaman Aset</option>
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-semibold">Perangkat Terkait</span>
              <select
                value={deviceCode}
                onChange={(e) => setDeviceCode(e.target.value)}
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2"
              >
                <option value="AST-LPT-089">MacBook Pro 14 (AST-LPT-089)</option>
                <option value="AST-MON-112">Monitor Dell 27 (AST-MON-112)</option>
              </select>
            </label>
          </div>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold">Ringkasan Kendala *</span>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Contoh: Wi-Fi ruang rapat lantai 3 tidak bisa konek"
              className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2"
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-semibold">Detail Tambahan</span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ceritakan singkat apa yang terjadi..."
              className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2"
            />
          </label>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{submitting ? "Mengirim..." : "Kirim Laporan Realtime"}</span>
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Active Ticket Visual Stepper */}
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Pelacak Tiket Aktif Saya</h2>
            <span className="font-mono text-xs text-[var(--text-muted)]">{tickets.length} tiket tercatat</span>
          </div>

          {activeTicket ? (
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                    #{activeTicket.ticket_code}
                  </span>
                  <h3 className="text-sm font-bold">{activeTicket.subject}</h3>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Teknisi: {activeTicket.assignee_name} • Estimasi SLA: {activeTicket.sla_remaining}
                  </div>
                </div>
                <StatusBadge
                  variant={activeTicket.status === "resolved" ? "healthy" : "info"}
                  label={
                    activeTicket.status === "resolved"
                      ? "Selesai"
                      : activeTicket.status === "in_progress"
                        ? "Sedang Dikerjakan"
                        : "Diterima"
                  }
                />
              </div>

              {/* 4-Step Visual Progress Stepper */}
              <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                {["1. Diterima", "2. Ditugaskan", "3. Dikerjakan", "4. Selesai"].map((st, idx) => {
                  const done = idx + 1 <= stepIndex;
                  return (
                    <div key={st} className="space-y-1.5">
                      <div className={`h-1.5 rounded-full ${done ? "bg-blue-600" : "bg-[var(--border-hairline)]"}`} />
                      <div className={done ? "font-semibold text-[var(--text-primary)]" : "text-[var(--text-muted)]"}>
                        {st}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Kirim pesan ke teknisi (sinkron realtime)..."
                  className="flex-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!replyText.trim()) return;
                    await onReplyTicket(activeTicket, replyText, false);
                    setReplyText("");
                  }}
                  className="inline-flex items-center gap-1 rounded-md bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Kirim</span>
                </button>
              </div>
            </div>
          ) : null}

          <div className="space-y-2">
            <div className="text-xs font-bold text-[var(--text-muted)]">Panduan Mandiri Populer (Knowledge Base)</div>
            <div className="grid gap-2 sm:grid-cols-3">
              {KB_ARTICLES.map((kb) => (
                <div
                  key={kb.title}
                  className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2.5 text-xs"
                >
                  <div className="font-semibold leading-snug">{kb.title}</div>
                  <div className="mt-1 text-[10.5px] text-[var(--text-muted)]">{kb.views}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* My Devices */}
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:col-span-4 space-y-3">
          <h2 className="text-sm font-bold">Perangkat yang Saya Pegang</h2>
          {[
            { code: "AST-LPT-089", name: "MacBook Pro 14 M3", status: "Normal • Garansi Aktif" },
            { code: "AST-MON-112", name: "Monitor Dell 27 UltraSharp", status: "Normal • BAST Digital Valid" },
          ].map((dev) => (
            <div
              key={dev.code}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 space-y-2"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-bold">{dev.name}</div>
                  <div className="font-mono text-[11px] text-[var(--text-muted)]">{dev.code}</div>
                </div>
                <StatusBadge variant="healthy" label="Normal" />
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">{dev.status}</div>
              <button
                type="button"
                onClick={() => {
                  setDeviceCode(dev.code);
                  setCategory("Hardware Kantor");
                  setSubject(`Kendala pada ${dev.name} (${dev.code})`);
                  setShowForm(true);
                }}
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-1.5 text-xs font-semibold hover:border-blue-600"
              >
                Laporkan Masalah Perangkat Ini
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HelpdeskCockpitView({
  tickets,
  searchQuery,
  onReplyTicket,
  onUpdateStatus,
  onCreateTicket,
}: {
  tickets: Ticket[];
  searchQuery: string;
  onReplyTicket: (ticket: Ticket, text: string, internal: boolean) => Promise<void>;
  onUpdateStatus: (ticket: Ticket, status: Ticket["status"]) => Promise<void>;
  onCreateTicket: (input: {
    subject: string;
    description: string;
    category: string;
    reporterName: string;
    priority: Ticket["priority"];
  }) => Promise<Ticket | null>;
}) {
  const [filter, setFilter] = useState<"all" | "critical" | "open">("all");
  const [selectedId, setSelectedId] = useState<string | null>(tickets[0]?.id ?? null);
  const [replyMode, setReplyMode] = useState<"public" | "internal">("public");
  const [replyText, setReplyText] = useState("");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      if (filter === "critical" && t.priority !== "critical" && t.priority !== "high") return false;
      if (filter === "open" && t.status === "resolved") return false;
      if (q && !`${t.ticket_code} ${t.subject} ${t.reporter_name} ${t.ci_code ?? ""}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [tickets, filter, searchQuery]);

  const activeTicket = tickets.find((t) => t.id === selectedId) ?? filtered[0] ?? null;
  const openCount = tickets.filter((t) => t.status !== "resolved").length;
  const critCount = tickets.filter((t) => t.priority === "critical" && t.status !== "resolved").length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight">Service Desk &amp; Helpdesk Cockpit</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Tiket terhubung otomatis ke inventaris aset &amp; graf 6 lapisan • Balasan sinkron realtime Web ↔ Mobile.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onCreateTicket({
              subject: "Permintaan Pengecekan Port Jaringan Lantai 2",
              description: "Kabel wall-jack ruang finance tidak mendapatkan DHCP.",
              category: "Jaringan & VPN",
              reporterName: "Budi Santoso (IT)",
              priority: "medium",
            })
          }
          className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Buat Tiket Cepat</span>
        </button>
      </div>

      {/* 4 KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
          <div className="text-xs text-[var(--text-muted)]">Tiket Terbuka</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums">{openCount}</div>
        </div>
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
          <div className="text-xs text-[var(--text-muted)]">Prioritas Kritis (&lt; 1 Jam)</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-red-600 dark:text-red-400">{critCount}</div>
        </div>
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
          <div className="text-xs text-[var(--text-muted)]">Rata-rata Respon</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums">12 mnt</div>
        </div>
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
          <div className="text-xs text-[var(--text-muted)]">Kepatuhan SLA Bulan Ini</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            96,8%
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        {/* Left: Enterprise Ticket Table */}
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] xl:col-span-7 overflow-hidden">
          <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] px-4 py-2.5 text-xs">
            {[
              { id: "all", label: `Semua (${tickets.length})` },
              { id: "open", label: `Aktif (${openCount})` },
              { id: "critical", label: "Kritis / Tinggi" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id as typeof filter)}
                className={`rounded-md px-2.5 py-1 font-semibold ${
                  filter === f.id
                    ? "bg-blue-600/15 text-blue-700 dark:text-blue-300"
                    : "text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="table-region" tabIndex={0} role="region" aria-label="Antrean tiket helpdesk">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[10.5px] uppercase text-[var(--text-muted)]">
                  <th className="px-3.5 py-2.5">ID</th>
                  <th className="px-3 py-2.5">Subjek &amp; Pelapor</th>
                  <th className="px-3 py-2.5">Aset</th>
                  <th className="px-3 py-2.5">SLA</th>
                  <th className="px-3.5 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => {
                  const sel = activeTicket?.id === t.id;
                  return (
                    <tr
                      key={t.id}
                      onClick={() => setSelectedId(t.id)}
                      className={`cursor-pointer border-b border-[var(--border-hairline)]/60 ${
                        sel ? "bg-blue-600/10" : "hover:bg-[var(--bg-subtle)]/70"
                      }`}
                    >
                      <td className="px-3.5 py-2.5 font-mono font-bold text-blue-600 dark:text-blue-400">
                        #{t.ticket_code}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="font-semibold">{t.subject}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {t.reporter_name} • {t.category}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[11px] text-[var(--text-secondary)]">
                        {t.ci_code ?? "-"}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[11px] tabular-nums">{t.sla_remaining}</td>
                      <td className="px-3.5 py-2.5">
                        <StatusBadge
                          variant={
                            t.status === "resolved"
                              ? "healthy"
                              : t.priority === "critical"
                                ? "critical"
                                : t.status === "waiting_user"
                                  ? "warning"
                                  : "info"
                          }
                          label={
                            t.status === "resolved"
                              ? "Selesai"
                              : t.status === "waiting_user"
                                ? "Menunggu User"
                                : t.status === "in_progress"
                                  ? "Dikerjakan"
                                  : "Terbuka"
                          }
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Docked Slide-Over Ticket Drawer */}
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 xl:col-span-5 flex flex-col">
          {activeTicket ? (
            <div className="flex flex-1 flex-col space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                    #{activeTicket.ticket_code} • {activeTicket.sla_remaining}
                  </div>
                  <h2 className="text-sm font-bold">{activeTicket.subject}</h2>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(activeTicket, "waiting_user")}
                    className="rounded border border-[var(--border-hairline)] px-2 py-1 text-[11px] font-semibold hover:bg-[var(--bg-subtle)]"
                  >
                    Pause SLA
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(activeTicket, "resolved")}
                    className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3 w-3" /> Selesai
                  </button>
                </div>
              </div>

              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2.5 text-xs">
                <div className="font-semibold">
                  Aset Terkait: <span className="font-mono">{activeTicket.ci_code ?? "Umum"}</span> —{" "}
                  {activeTicket.ci_name ?? "Perangkat Kerja"}
                </div>
              </div>

              {activeTicket.kb_suggestion ? (
                <div className="rounded-lg border border-blue-500/35 bg-blue-500/10 p-2.5 text-xs text-blue-800 dark:text-blue-200">
                  <div className="font-bold">Saran Solusi AI (Knowledge Base):</div>
                  <p className="mt-0.5">{activeTicket.kb_suggestion}</p>
                </div>
              ) : null}

              <div className="flex gap-3 border-b border-[var(--border-hairline)] text-xs">
                <button
                  type="button"
                  onClick={() => setReplyMode("public")}
                  className={`pb-2 font-semibold border-b-2 ${
                    replyMode === "public"
                      ? "border-blue-600 text-blue-600 dark:text-blue-400"
                      : "border-transparent text-[var(--text-muted)]"
                  }`}
                >
                  Balas User (Sync Portal/Mobile)
                </button>
                <button
                  type="button"
                  onClick={() => setReplyMode("internal")}
                  className={`pb-2 font-semibold border-b-2 ${
                    replyMode === "internal"
                      ? "border-amber-600 text-amber-700 dark:text-amber-300"
                      : "border-transparent text-[var(--text-muted)]"
                  }`}
                >
                  Catatan Internal IT
                </button>
              </div>

              <div className="flex-1 max-h-48 space-y-2 overflow-y-auto pr-1 text-xs">
                {(activeTicket.messages ?? []).map((m, idx) => (
                  <div
                    key={`${m.time}-${idx}`}
                    className={`rounded-lg border p-2.5 ${
                      m.internal
                        ? "border-amber-500/40 bg-amber-500/10"
                        : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10.5px] text-[var(--text-muted)]">
                      <span className="font-bold text-[var(--text-primary)]">
                        {m.sender} ({m.role}) {m.internal ? "• Internal" : ""}
                      </span>
                      <span className="font-mono">{m.time}</span>
                    </div>
                    <p className="mt-1 text-[var(--text-secondary)]">{m.text}</p>
                  </div>
                ))}
                {(activeTicket.messages ?? []).length === 0 ? (
                  <div className="flex items-center gap-2 py-6 justify-center text-[var(--text-muted)]">
                    <MessageSquare className="h-4 w-4" />
                    <span>Belum ada percakapan di tiket ini.</span>
                  </div>
                ) : null}
              </div>

              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={replyMode === "internal" ? "Tulis catatan internal tim IT..." : "Tulis balasan ke user..."}
                  className="flex-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!replyText.trim()) return;
                    await onReplyTicket(activeTicket, replyText, replyMode === "internal");
                    setReplyText("");
                  }}
                  className="rounded-md bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Kirim
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
