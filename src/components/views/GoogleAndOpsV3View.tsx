"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Lock,
  Mail,
  Plus,
  Presentation,
  RefreshCw,
  ShieldAlert,
  StickyNote,
  Video,
  Wrench,
} from "lucide-react";
import {
  buildGmailComposeUrl,
  buildGoogleCalendarUrl,
  GOOGLE_WORKSPACE_APPS,
} from "@/lib/nusaops-v3-data";

interface ScheduleItem {
  id: string;
  timeLabel: string;
  title: string;
  meta: string;
  critical?: boolean;
  meetReady: boolean;
}

interface KeepNote {
  id: string;
  author: string;
  title: string;
  lines: string[];
  tone: "yellow" | "blue";
}

const INITIAL_SCHEDULES: ScheduleItem[] = [
  {
    id: "sch-1",
    timeLabel: "10:30 WIB",
    title: "War Room Insiden Kritis: Suhu Rack B 33,8°C & API Kasir",
    meta: "SysAdmin + DevOps • Undangan Gmail terkirim • Auto-Draft Post-Mortem Docs",
    critical: true,
    meetReady: true,
  },
  {
    id: "sch-2",
    timeLabel: "13:30 WIB",
    title: "Konsultasi Pelanggan Baru: Pemasangan Smart IoT & Audit Kabel",
    meta: "PT Maju Logistik Tbk • Presentasi Google Slides siap dibagikan",
    meetReady: true,
  },
  {
    id: "sch-3",
    timeLabel: "22:00 WIB",
    title: "Change Window: Rilis ERP v4.2 + Restore Drill PostgreSQL (#WO-313)",
    meta: "Blast Radius Sedang • Pengingat otomatis H-1 jam via Gmail & Google Tasks",
    meetReady: false,
  },
  {
    id: "sch-4",
    timeLabel: "05 Jan 09:00",
    title: "Pengingat Watchdog: Perpanjangan SSL api.perusahaan.co.id (9 Hari Lagi)",
    meta: "Auto-Event Google Calendar + Tugas Google Tasks untuk Rizal (DevOps)",
    meetReady: false,
  },
];

const INITIAL_NOTES: KeepNote[] = [
  {
    id: "k-1",
    author: "Andi Teknisi",
    title: "Catatan Rack B (Andi Teknisi)",
    lines: [
      "Kabel #CBL-042 di Port 14 agak kencang",
      "Filter kipas atas sudah dibersihkan 09:46",
      "Pesan 4 baterai UPS 12V 9Ah minggu ini",
    ],
    tone: "yellow",
  },
  {
    id: "k-2",
    author: "Dimas On-Call",
    title: "Catatan Piket On-Call (Dimas)",
    lines: [
      "Backup MongoDB turun -68%, cek disk log",
      "Node ESP32 Rack C siap pairing VLAN 20",
      "Link Meet War Room disematkan di Calendar",
    ],
    tone: "blue",
  },
];

function downloadCsvForSheets(filename: string, rows: string[][]) {
  const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadDocHtml(filename: string, title: string, sections: { heading: string; body: string }[]) {
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>${title}</title></head><body style="font-family:Segoe UI,Arial,sans-serif;max-width:760px;margin:32px auto;line-height:1.6;"><h1>${title}</h1><p><strong>Dihasilkan otomatis oleh NusaOps IT Workflow v3 — Siap unggah ke Google Docs / Drive</strong></p><hr/>${sections
    .map((s) => `<h2>${s.heading}</h2><p>${s.body}</p>`)
    .join("")}</body></html>`;
  const blob = new Blob([html], { type: "text/html;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function GoogleWorkspaceHubView({
  actorName,
  googleEmail,
  onNotify,
}: {
  actorName: string;
  googleEmail: string;
  onNotify: (msg: string) => void;
}) {
  const [schedules, setSchedules] = useState<ScheduleItem[]>(INITIAL_SCHEDULES);
  const [notes, setNotes] = useState<KeepNote[]>(INITIAL_NOTES);
  const [newTitle, setNewTitle] = useState("");
  const [newTime, setNewTime] = useState("Besok 10:00 WIB");
  const [newNoteTitle, setNewNoteTitle] = useState("");
  const [newNoteText, setNewNoteText] = useState("");
  const [noteTone, setNoteTone] = useState<"yellow" | "blue">("yellow");

  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item: ScheduleItem = {
      id: `sch-${Date.now()}`,
      timeLabel: newTime || "Besok 10:00 WIB",
      title: newTitle.trim(),
      meta: `Dibuat oleh ${actorName} • Sinkron Google Calendar + Google Meet + Gmail`,
      meetReady: true,
    };
    setSchedules((prev) => [item, ...prev]);
    const calUrl = buildGoogleCalendarUrl({
      title: `[NusaOps] ${item.title}`,
      details: `${item.meta}\n\nTautan War Room / Rapat: https://meet.google.com/new`,
    });
    window.open(calUrl, "_blank", "noopener,noreferrer");
    setNewTitle("");
    onNotify("Jadwal ditambahkan & halaman buat event Google Calendar dibuka!");
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteTitle.trim() || !newNoteText.trim()) return;
    const next: KeepNote = {
      id: `k-${Date.now()}`,
      author: actorName,
      title: newNoteTitle.trim(),
      lines: newNoteText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
      tone: noteTone,
    };
    setNotes((prev) => [next, ...prev]);
    setNewNoteTitle("");
    setNewNoteText("");
    onNotify("Catatan lapangan disimpan & siap sinkron ke Google Keep!");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">
            Pusat Integrasi Ekosistem Google Workspace (Web &amp; Mobile)
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Setiap penjadwalan, rapat darurat, catatan lapangan, laporan, dan notifikasi otomatis terhubung ke 8 layanan Google.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span>Terhubung: {googleEmail}</span>
        </div>
      </div>

      {/* 8 Google Apps Status Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
        {GOOGLE_WORKSPACE_APPS.map((app) => (
          <a
            key={app.id}
            href={app.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-center transition hover:border-blue-500 hover:shadow-sm"
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-extrabold text-white"
              style={{ backgroundColor: app.color }}
            >
              {app.code}
            </span>
            <strong className="text-[11px] leading-tight">{app.name}</strong>
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">{app.status}</span>
          </a>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Unified Calendar + Meet + Gmail Scheduling */}
        <div className="space-y-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold">
                Jadwal Terpadu (Otomatis Sinkron Google Calendar + Meet + Gmail)
              </h2>
              <p className="text-[11.5px] text-[var(--text-muted)]">
                Maintenance, Rilis DevOps, Piket On-Call, Expiry SSL &amp; Konsultasi Pelanggan
              </p>
            </div>
            <a
              href="https://calendar.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-700 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-blue-800"
            >
              <Calendar className="h-3.5 w-3.5" /> Buka Calendar
            </a>
          </div>

          {/* Quick Schedule Creator */}
          <form onSubmit={handleAddSchedule} className="grid gap-2 sm:grid-cols-12">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Tambah jadwal baru (mis. Audit Kabel Cabang Bandung)..."
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 text-xs sm:col-span-6 focus:border-blue-600 focus:outline-none"
            />
            <input
              type="text"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              placeholder="Waktu"
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 text-xs sm:col-span-3 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white hover:bg-blue-800 sm:col-span-3"
            >
              <Plus className="h-3.5 w-3.5" /> Ke Calendar
            </button>
          </form>

          <div className="space-y-2.5">
            {schedules.map((ev) => (
              <div
                key={ev.id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 ${
                  ev.critical
                    ? "border-red-500/40 bg-red-500/10"
                    : "border-[var(--border-hairline)] bg-[var(--bg-subtle)]"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span
                    className={`shrink-0 rounded-lg px-2.5 py-2 text-center font-mono text-[11px] font-extrabold tabular-nums ${
                      ev.critical
                        ? "bg-red-600/20 text-red-700 dark:text-red-300"
                        : "bg-blue-600/15 text-blue-700 dark:text-blue-300"
                    }`}
                  >
                    {ev.timeLabel}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold">{ev.title}</div>
                    <div className="text-[11px] text-[var(--text-secondary)]">{ev.meta}</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ev.meetReady ? (
                    <a
                      href="https://meet.google.com/new"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                    >
                      <Video className="h-3 w-3" /> Gabung Meet
                    </a>
                  ) : null}
                  <a
                    href={buildGoogleCalendarUrl({ title: `[NusaOps] ${ev.title}`, details: ev.meta })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-blue-700 px-3 py-1 text-[11px] font-bold text-white hover:bg-blue-800"
                  >
                    <Calendar className="h-3 w-3" /> Calendar
                  </a>
                  <a
                    href={buildGmailComposeUrl({
                      subject: `[NusaOps Jadwal] ${ev.title}`,
                      body: `Halo Tim,\n\nJadwal: ${ev.title}\nWaktu: ${ev.timeLabel}\nDetail: ${ev.meta}\n\nDikirim dari NusaOps IT Workflow v3.`,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold hover:border-blue-500"
                  >
                    <Mail className="h-3 w-3" /> Gmail
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Google Keep Notes + Docs/Sheets/Slides/Gmail Automation */}
        <div className="space-y-4 lg:col-span-5">
          {/* Google Keep Field Notes */}
          <div className="space-y-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <StickyNote className="h-4 w-4 text-amber-500" />
                <h2 className="text-sm font-extrabold">Google Keep — Catatan Cepat Lapangan</h2>
              </div>
              <a
                href="https://keep.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300"
              >
                Buka Keep <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {notes.slice(0, 4).map((n) => (
                <div
                  key={n.id}
                  className={`rounded-xl border p-3 text-[11.5px] leading-relaxed ${
                    n.tone === "yellow"
                      ? "border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-600/40 dark:bg-amber-950/30 dark:text-amber-100"
                      : "border-sky-300 bg-sky-50 text-sky-950 dark:border-sky-600/40 dark:bg-sky-950/30 dark:text-sky-100"
                  }`}
                >
                  <strong className="block text-xs mb-1">{n.title}</strong>
                  <ul className="space-y-0.5 list-disc pl-4">
                    {n.lines.map((l, i) => (
                      <li key={i}>{l}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddNote} className="space-y-2 border-t border-[var(--border-hairline)] pt-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newNoteTitle}
                  onChange={(e) => setNewNoteTitle(e.target.value)}
                  placeholder="Judul catatan cepat (mis. Temuan Rack C)..."
                  className="flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setNoteTone((t) => (t === "yellow" ? "blue" : "yellow"))}
                  className="rounded-lg border border-[var(--border-hairline)] px-2.5 py-1.5 text-[11px] font-bold"
                >
                  {noteTone === "yellow" ? "Kuning" : "Biru"}
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  placeholder="Isi catatan lapangan..."
                  className="flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400"
                >
                  + Keep
                </button>
              </div>
            </form>
          </div>

          {/* 1-Click Docs / Sheets / Slides / Gmail Automation */}
          <div className="space-y-3 rounded-2xl bg-gradient-to-br from-[#0B1221] to-[#162647] p-5 text-slate-100">
            <div>
              <h2 className="text-sm font-extrabold text-white">
                Otomasi Dokumen, Spreadsheet, Presentasi &amp; Gmail (1-Klik)
              </h2>
              <p className="text-[11px] text-slate-400">
                Ekspor laporan resmi siap buka langsung di Google Docs, Sheets, Slides &amp; Gmail.
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-700/70 bg-white/5 px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-sky-400 shrink-0" />
                  <div>
                    <strong>Google Docs — BAST &amp; Post-Mortem</strong>
                    <div className="text-[10.5px] text-slate-400">Laporan #INC-2047 &amp; serah-terima aset</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    downloadDocHtml("NusaOps-BAST-PostMortem.html", "Laporan BAST & Post-Mortem Insiden #INC-2047", [
                      { heading: "Ringkasan Insiden", body: "Suhu Rack B sempat mencapai 33,8°C pukul 10:12 WIB. Relay kipas cadangan diaktifkan pukul 10:15 WIB dengan Step-Up 2FA (Zero Downtime)." },
                      { heading: "Tindakan Pencegahan", body: "Pembersihan filter kipas selesai, pemesanan 4 baterai UPS dijadwalkan di Google Calendar." },
                    ]);
                    window.open("https://docs.google.com/document/create", "_blank", "noopener,noreferrer");
                    onNotify("Draft dokumen diunduh & Google Docs baru dibuka!");
                  }}
                  className="shrink-0 rounded-full bg-sky-400 px-3 py-1 text-[11px] font-extrabold text-slate-950"
                >
                  Buka Docs
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-700/70 bg-white/5 px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="h-4 w-4 text-emerald-400 shrink-0" />
                  <div>
                    <strong>Google Sheets — Aset, Kabel &amp; FinOps</strong>
                    <div className="text-[10.5px] text-slate-400">Inventaris 6 lapisan + estimasi listrik PLN</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    downloadCsvForSheets("NusaOps-Inventaris-FinOps.csv", [
                      ["Kode", "Lapisan", "Nama Objek", "Status", "Metrik", "Biaya/Est"],
                      ["IOT-RCKB-01", "L1 IoT", "Sensor Suhu & PDU Rack B", "Sehat", "26.4C / 2.4kW", "Rp 1.140.000/bln"],
                      ["CBL-042", "L2 Kabel", "Patch Cord Switch P14 - Dell R740", "QR Valid", "10Gbps", "0 Downtime"],
                      ["HW-DELL-02", "L3 Hardware", "Dell PowerEdge R740 Rack B U20", "Sehat", "420W", "Garansi 2027"],
                      ["DB-PG-ERP", "L5 Database", "PostgreSQL Transaksi Utama", "Valid", "Backup 02:00", "SHA-384 OK"],
                    ]);
                    window.open("https://sheets.google.com/create", "_blank", "noopener,noreferrer");
                    onNotify("CSV FinOps diunduh & Google Sheets dibuka untuk impor 1-klik!");
                  }}
                  className="shrink-0 rounded-full bg-emerald-400 px-3 py-1 text-[11px] font-extrabold text-slate-950"
                >
                  Ekspor Sheets
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-700/70 bg-white/5 px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <Presentation className="h-4 w-4 text-amber-400 shrink-0" />
                  <div>
                    <strong>Google Slides — Board Deck &amp; QBR</strong>
                    <div className="text-[10.5px] text-slate-400">SLA 99,94% • MTTR 12 menit • Proposal</div>
                  </div>
                </div>
                <a
                  href="https://slides.google.com/create"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onNotify("Membuka Google Slides untuk Deck QBR Direksi!")}
                  className="shrink-0 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-extrabold text-slate-950"
                >
                  Buat Slides
                </a>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-700/70 bg-white/5 px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-rose-400 shrink-0" />
                  <div>
                    <strong>Gmail Digest — Ringkasan Direksi</strong>
                    <div className="text-[10.5px] text-slate-400">Kirim status SLA, insiden &amp; biaya PLN</div>
                  </div>
                </div>
                <a
                  href={buildGmailComposeUrl({
                    subject: "[NusaOps Digest] Laporan Mingguan SLA 99,94% & FinOps Ruang Server",
                    body: "Halo Direksi,\n\nBerikut ringkasan operasional NusaOps minggu ini:\n- Kepatuhan SLA: 99,94% (MTTR 12 menit)\n- Insiden Salah Cabut Kabel: 0 Kasus\n- Efisiensi Listrik IoT Rack B: Hemat 11%\n- Audit Log SHA-384: 100% Terverifikasi\n\nSalam,\nTim IT NusaOps (Karya Berdua Official)",
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-full bg-rose-300 px-3 py-1 text-[11px] font-extrabold text-slate-950"
                >
                  Kirim Gmail
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OpsAdvancedV3View({
  onNotify,
}: {
  onNotify: (msg: string) => void;
}) {
  const [offboardChecks, setOffboardChecks] = useState([
    { id: "vpn", label: "Cabut akses VPN Zero-Trust & ERP", done: true },
    { id: "gmail", label: "Suspend akun Gmail & transfer Google Drive", done: true },
    { id: "badge", label: "Nonaktifkan kartu akses ruang server", done: true },
    { id: "laptop", label: "Pengembalian Laptop #AST-LPT-052 + BAST Docs", done: false },
  ]);
  const [offboardClosed, setOffboardClosed] = useState(false);
  const [conflictResolved, setConflictResolved] = useState(false);

  const allOffboardDone = offboardChecks.every((c) => c.done);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">
            Modul Operasional Lanjutan: War Room, HR Offboarding Gate, Change Freeze &amp; Vendor
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            4 modul kelas enterprise terhubung langsung ke Google Meet, Calendar, Docs, Sheets &amp; Slides.
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* 1. Incident War Room & Auto Post-Mortem */}
        <div className="flex flex-col gap-3 rounded-2xl border border-blue-500/40 bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold">1. Incident War Room &amp; Auto Post-Mortem</h2>
            <span className="rounded-full bg-red-500/15 px-2.5 py-0.5 text-[11px] font-bold text-red-600 dark:text-red-300">
              Insiden P1 Aktif
            </span>
          </div>

          <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs">
            <div className="flex items-center justify-between font-bold text-red-700 dark:text-red-300">
              <span>#INC-2047 • Suhu Rack B 33,8°C &amp; Latensi API Kasir +184ms</span>
              <span className="font-mono tabular-nums">MTTR 18m</span>
            </div>
            <div className="mt-1 text-[11px] text-[var(--text-secondary)]">
              Timeline otomatis: 10:11 Pintu Terbuka → 10:12 Alert IoT → 10:15 Kipas Cadangan ON
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3 text-xs flex items-center justify-between">
            <div>
              <strong>Piket On-Call Hari Ini (Sync Google Calendar)</strong>
              <div className="text-[11px] text-[var(--text-muted)]">Primary: Dimas Pratama (SysAdmin) • Backup: Rizal (DevOps)</div>
            </div>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              Aktif 24/7
            </span>
          </div>

          <div className="mt-auto flex flex-wrap gap-2 pt-2">
            <a
              href="https://meet.google.com/new"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <Video className="h-3.5 w-3.5" /> Buka Google Meet War Room
            </a>
            <button
              type="button"
              onClick={() => {
                downloadDocHtml("PostMortem-INC-2047.html", "Auto Post-Mortem #INC-2047", [
                  { heading: "Kronologi", body: "10:11 Pintu Rack B terbuka -> 10:12 Suhu naik 33,8C -> 10:15 Kipas ON via 2FA." },
                  { heading: "Akar Masalah & Tindak Lanjut", body: "Filter AC kotor. Pembersihan selesai & jadwal cek rutin disinkron ke Google Calendar." },
                ]);
                window.open("https://docs.google.com/document/create", "_blank", "noopener,noreferrer");
                onNotify("Draft Post-Mortem #INC-2047 dibuat & siap di Google Docs!");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-sky-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-sky-700"
            >
              <FileText className="h-3.5 w-3.5" /> Generate Post-Mortem (Docs)
            </button>
            <a
              href={buildGmailComposeUrl({
                subject: "[War Room #INC-2047] Ringkasan Mitigasi Rack B",
                body: "Insiden #INC-2047 termitigasi dalam 18 menit tanpa downtime. Post-Mortem tersedia di Google Docs.",
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-semibold"
            >
              <Mail className="h-3.5 w-3.5" /> Kirim Gmail
            </a>
          </div>
        </div>

        {/* 2. HR Onboarding & Offboarding Gate (Interactive Lock!) */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold">2. Pelacak Onboarding &amp; Offboarding (Anti Akun Hantu)</h2>
            <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
              {offboardChecks.filter((c) => c.done).length} / {offboardChecks.length} Syarat
            </span>
          </div>

          <div className="rounded-xl border border-amber-500/35 bg-amber-500/5 p-3 text-xs space-y-2">
            <div className="flex items-center justify-between font-bold">
              <span>Offboarding: Farhan (Ex-Finance) — Kunci Penutupan Aktif</span>
              {offboardClosed ? (
                <span className="text-emerald-600">Selesai &amp; Terkunci SHA-384</span>
              ) : (
                <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                  <Lock className="h-3 w-3" /> {allOffboardDone ? "Siap Ditutup" : "Terkunci"}
                </span>
              )}
            </div>
            <div className="space-y-1.5">
              {offboardChecks.map((chk) => (
                <label key={chk.id} className="flex items-center gap-2 cursor-pointer text-[11.5px]">
                  <input
                    type="checkbox"
                    checked={chk.done}
                    disabled={offboardClosed}
                    onChange={() =>
                      setOffboardChecks((prev) =>
                        prev.map((x) => (x.id === chk.id ? { ...x, done: !x.done } : x))
                      )
                    }
                    className="h-3.5 w-3.5 accent-blue-600"
                  />
                  <span className={chk.done ? "line-through text-[var(--text-muted)]" : ""}>{chk.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="mt-auto flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              disabled={!allOffboardDone || offboardClosed}
              onClick={() => {
                setOffboardClosed(true);
                onNotify("Offboarding Farhan ditutup aman (0 akun hantu) & BAST siap di Google Docs!");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {offboardClosed ? "Offboarding Selesai" : "Tutup Offboarding Aman"}
            </button>
            <a
              href={buildGoogleCalendarUrl({
                title: "[NusaOps HR-IT] Serah Terima Laptop Nadia Kusuma (Onboarding)",
                details: "Paket Otomatis: Laptop + Akun Gmail/Drive + BAST Google Docs.",
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3 py-1.5 text-xs font-semibold"
            >
              <Calendar className="h-3.5 w-3.5" /> Jadwal Serah Terima
            </a>
          </div>
        </div>

        {/* 3. Change Management, Conflict Detector & Freeze Window */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold">3. Change Management, Detektor Bentrok &amp; Freeze Window</h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                conflictResolved
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-red-500/15 text-red-700 dark:text-red-300"
              }`}
            >
              {conflictResolved ? "Bebas Bentrok" : "1 Konflik Jalur"}
            </span>
          </div>

          <div
            className={`rounded-xl border p-3 text-xs ${
              conflictResolved
                ? "border-emerald-500/40 bg-emerald-500/10"
                : "border-red-500/40 bg-red-500/10"
            }`}
          >
            <div className="flex items-center gap-1.5 font-bold">
              {conflictResolved ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <ShieldAlert className="h-4 w-4 text-red-600" />
              )}
              <span>
                {conflictResolved
                  ? "Rilis ERP v4.2 digeser ke slot aman Besok 01:00 WIB!"
                  : "Peringatan Bentrok Jalur Infrastruktur (#CBL-042)!"}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
              {conflictResolved
                ? "Tidak lagi bertabrakan dengan Restart Switch Core (22:15). Event diperbarui di Google Calendar."
                : "Rilis ERP v4.2 (22:00) bentrok dengan jadwal Restart Switch Core (22:15) di jalur kabel #CBL-042."}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3 text-xs">
            <strong>Deployment Freeze Window: 28–31 Des (Tutup Buku Akhir Tahun)</strong>
            <div className="text-[11px] text-[var(--text-muted)]">
              Rilis produksi di tanggal ini otomatis wajib Four-Eyes Approval CTO + tercatat di Google Calendar.
            </div>
          </div>

          <div className="mt-auto flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setConflictResolved(true);
                window.open(
                  buildGoogleCalendarUrl({
                    title: "[NusaOps Change Window] Rilis ERP v4.2 (Slot Aman)",
                    details: "Dijadwalkan ulang otomatis oleh Detektor Bentrok NusaOps agar bebas konflik jalur #CBL-042.",
                  }),
                  "_blank",
                  "noopener,noreferrer"
                );
                onNotify("Slot rilis ERP v4.2 dipindah ke slot aman & dibuka di Google Calendar!");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-800"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Jadwal Ulang Aman di Calendar
            </button>
          </div>
        </div>

        {/* 4. Vendor, Warranty & Repair-vs-Replace Analyzer */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold">4. Direktori Vendor, Garansi &amp; Repair-vs-Replace Analyzer</h2>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              Hemat Anggaran
            </span>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3 text-xs space-y-2">
            <div className="flex items-center justify-between font-bold">
              <span className="inline-flex items-center gap-1.5">
                <Wrench className="h-3.5 w-3.5 text-amber-600" /> Switch Access Lt.2 (Cisco 2960)
              </span>
              <span className="font-mono text-amber-700 dark:text-amber-300">58% (Ambang 50%)</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div className="h-full w-[58%] rounded-full bg-gradient-to-r from-amber-500 to-red-500" />
            </div>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Biaya servis 12 bln Rp 8,2jt (&gt; 55% harga baru) — direkomendasikan peremajaan Q1.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3 text-xs">
            <strong>Kontrak Garansi Dell ProSupport &amp; AC Presisi Nusantara</strong>
            <div className="text-[11px] text-[var(--text-muted)]">
              Aktif s.d. 2027 • Pengingat H-30 otomatis masuk Google Calendar + email Gmail Procurement.
            </div>
          </div>

          <div className="mt-auto flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                downloadCsvForSheets("NusaOps-Repair-vs-Replace.csv", [
                  ["Aset", "Vendor", "Biaya Servis 12 Bln", "Harga Baru", "Rasio", "Rekomendasi"],
                  ["Switch Access Lt.2 Cisco 2960", "PT Jaringan Prima", "Rp 8.200.000", "Rp 14.100.000", "58%", "Ganti Baru Q1"],
                  ["Dell PowerEdge R740", "Dell ProSupport", "Rp 0 (Garansi)", "Rp 78.000.000", "0%", "Pertahankan s.d. 2027"],
                ]);
                window.open("https://sheets.google.com/create", "_blank", "noopener,noreferrer");
                onNotify("Analisa Repair-vs-Replace diekspor ke Google Sheets!");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" /> Ekspor ke Google Sheets
            </button>
            <a
              href="https://slides.google.com/create"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onNotify("Membuka Google Slides untuk Deck Pengadaan Q1!")}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              <AlertTriangle className="h-3.5 w-3.5" /> Deck Pengadaan (Slides)
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
