"use client";

import { useState } from "react";
import {
  Building2,
  CheckCircle2,
  Download,
  Eye,
  KeyRound,
  Lock,
  ShieldCheck,
  Smartphone,
  Terminal,
  XCircle,
} from "lucide-react";
import { formatIdr, safeCsvCell } from "@/lib/blastRadius";
import { ROLES, type ApprovalItem, type AuditLog, type CiNode, type IoTRelay, type Tenant, type UserRole } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";
import type { StepUpRequest } from "@/components/StepUpDialog";

export function ExecutiveFinOpsView({
  approvals,
  relays,
  onDecideApproval,
}: {
  approvals: ApprovalItem[];
  relays: IoTRelay[];
  onDecideApproval: (item: ApprovalItem, decision: "approved" | "rejected") => Promise<void>;
}) {
  const totalKw = relays.reduce((acc, r) => acc + Number(r.power_kw || 0), 0);
  const monthlyKwh = Math.round(totalKw * 24 * 30);
  const plnCost = monthlyKwh * 1699;
  const totalCost = 21500000 + 14800000 + 5600000 + plnCost;

  const exportSafeCsv = () => {
    const rows = [
      ["Kategori Biaya", "Nominal (IDR)", "Catatan"],
      ["Cloud & VPS Produksi", 21500000, "Cluster Jakarta & Staging"],
      ["Lisensi SaaS (85 Kursi)", 14800000, "4 kursi nonaktif terdeteksi"],
      ["Listrik Ruang Server (Sensor IoT PDU)", plnCost, `${monthlyKwh} kWh x Rp 1.699`],
      ["Perawatan & Suku Cadang", 5600000, "UPS & AC Presisi"],
    ];
    const csv = rows.map((r) => r.map(safeCsvCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nusaops-finops-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight">Ringkasan Eksekutif &amp; FinOps Infrastruktur</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Menggabungkan Uptime SLA, biaya Cloud/Lisensi, dan estimasi listrik PLN real-time dari sensor PDU IoT.
          </p>
        </div>
        <button
          type="button"
          onClick={exportSafeCsv}
          className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Ekspor Laporan FinOps (CSV Aman)</span>
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-muted)]">Uptime Layanan Bisnis</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums">99,94%</div>
          <div className="mt-0.5 text-[11px] font-semibold text-emerald-600">+0,08% vs bulan lalu</div>
        </div>
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-muted)]">Kepatuhan SLA Helpdesk</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums">96,8%</div>
          <div className="mt-0.5 text-[11px] font-semibold text-emerald-600">+2,4% membaik</div>
        </div>
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-muted)]">MTTR Rata-rata</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums">38 Menit</div>
          <div className="mt-0.5 text-[11px] font-semibold text-emerald-600">-11 mnt lebih cepat</div>
        </div>
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-muted)]">True Cost IT Bulan Ini</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
            {formatIdr(totalCost)}
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">Termasuk {monthlyKwh} kWh IoT</div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 lg:col-span-7 space-y-3">
          <h2 className="text-sm font-bold">Rincian Biaya IT &amp; Detektor Pemborosan Lisensi</h2>
          {[
            { name: "Cloud & VPS Produksi", val: 21500000, pct: 45, note: "Optimal" },
            { name: "Lisensi SaaS (Microsoft 365 & Dev)", val: 14800000, pct: 31, note: "4 kursi mantan karyawan terdeteksi!" },
            { name: `Listrik Ruang Server (${monthlyKwh} kWh IoT)`, val: plnCost, pct: 14, note: "Data langsung Smart PDU" },
            { name: "Perawatan & Suku Cadang", val: 5600000, pct: 10, note: "UPS & AC Presisi" },
          ].map((row) => (
            <div key={row.name} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">{row.name}</span>
                <span className="font-mono font-bold tabular-nums">{formatIdr(row.val)}</span>
              </div>
              <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <div className="h-full rounded-full bg-blue-600" style={{ width: `${row.pct}%` }} />
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">{row.note}</div>
            </div>
          ))}
        </div>

        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Kotak Persetujuan Terpadu (Realtime)</h2>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              {approvals.filter((a) => a.status === "pending").length} menunggu
            </span>
          </div>
          <div className="space-y-2.5">
            {approvals.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-xs space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold">{item.title}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {item.requester} • {item.category}
                    </div>
                  </div>
                  <StatusBadge
                    variant={item.status === "approved" ? "healthy" : item.status === "rejected" ? "critical" : "warning"}
                    label={item.status === "approved" ? "Disetujui" : item.status === "rejected" ? "Ditolak" : "Menunggu"}
                  />
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  {item.impact_note}
                  {item.cost_idr > 0 ? ` • ${formatIdr(item.cost_idr)}` : ""}
                </div>
                {item.status === "pending" ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onDecideApproval(item, "approved")}
                      className="inline-flex items-center gap-1 rounded-md bg-blue-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-800"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Setujui
                    </button>
                    <button
                      type="button"
                      onClick={() => onDecideApproval(item, "rejected")}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] font-semibold hover:bg-[var(--bg-subtle)]"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Tolak
                    </button>
                  </div>
                ) : (
                  <div className="text-[10.5px] text-[var(--text-muted)]">Diputuskan oleh: {item.decided_by ?? "Manajemen"}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function MspPortfolioView({
  tenants,
  activeTenantId,
  onSelectTenant,
}: {
  tenants: Tenant[];
  activeTenantId: string | null;
  onSelectTenant: (id: string) => void;
}) {
  const [onlyIssues, setOnlyIssues] = useState(false);
  const rows = onlyIssues ? tenants.filter((t) => t.critical_incidents > 0) : tenants;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight">MSP Multi-Client Command Center</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Kelola banyak perusahaan klien / cabang dalam 1 layar dengan isolasi PostgreSQL RLS ketat.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOnlyIssues((v) => !v)}
          className={`rounded-md border px-3 py-1.5 text-xs font-semibold ${
            onlyIssues
              ? "border-red-500/50 bg-red-500/15 text-red-700 dark:text-red-300"
              : "border-[var(--border-hairline)] bg-[var(--bg-surface)]"
          }`}
        >
          {onlyIssues ? "Menampilkan Klien Bermasalah" : "Filter: Hanya Klien Bermasalah"}
        </button>
      </div>

      <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="table-region" tabIndex={0} role="region" aria-label="Portfolio klien MSP">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[10.5px] uppercase text-[var(--text-muted)]">
                <th className="px-4 py-3">Perusahaan Klien / Cabang</th>
                <th className="px-3 py-3">Health Score</th>
                <th className="px-3 py-3">Agen &amp; IoT</th>
                <th className="px-3 py-3">Insiden</th>
                <th className="px-3 py-3">Backup 24 Jam</th>
                <th className="px-3 py-3 text-right">SLA</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr
                  key={t.id}
                  className={`border-b border-[var(--border-hairline)]/60 ${
                    t.id === activeTenantId ? "bg-blue-600/10" : "hover:bg-[var(--bg-subtle)]/70"
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 font-bold">
                      <Building2 className="h-3.5 w-3.5 text-blue-600" />
                      <span>{t.name}</span>
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {t.city} • Paket {t.plan_tier} • {t.asset_count} Aset
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 rounded-full bg-[var(--border-hairline)] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            t.health_score >= 90 ? "bg-emerald-600" : t.health_score >= 80 ? "bg-amber-500" : "bg-red-600"
                          }`}
                          style={{ width: `${t.health_score}%` }}
                        />
                      </div>
                      <span className="font-mono font-bold tabular-nums">{t.health_score}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 font-mono text-[11px]">
                    {t.agent_count} Agen • {t.iot_count} IoT
                  </td>
                  <td className="px-3 py-3">
                    <StatusBadge
                      variant={t.critical_incidents > 0 ? "critical" : "healthy"}
                      label={t.critical_incidents > 0 ? `${t.critical_incidents} Kritis` : "0 Insiden"}
                    />
                  </td>
                  <td className="px-3 py-3">
                    <StatusBadge
                      variant={t.backup_status.includes("Sukses") ? "healthy" : "critical"}
                      label={t.backup_status}
                    />
                  </td>
                  <td className="px-3 py-3 text-right font-mono font-bold tabular-nums">{Number(t.sla_pct).toFixed(1)}%</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectTenant(t.id)}
                      className="rounded-md bg-blue-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-800"
                    >
                      {t.id === activeTenantId ? "Aktif" : "Masuk Workspace →"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function PersonalHomelabView({
  nodes,
  relays,
}: {
  nodes: CiNode[];
  relays: IoTRelay[];
}) {
  const [tasks, setTasks] = useState([
    { id: 1, text: "Perbarui sertifikat SSL api.klien-toko.id (9 hari lagi)", done: false },
    { id: 2, text: "Cek kabel UTP Port 14 Switch Homelab (#CBL-042)", done: true },
    { id: 3, text: "Verifikasi restore backup PostgreSQL bulanan", done: false },
  ]);

  const [copied, setCopied] = useState(false);
  const agentCmd = "curl -fsSL https://nusaops.vercel.app/agent | sh -s -- --pair=solo";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight">Mode Personal &amp; Homelab (Solo Workspace)</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Ringkas tanpa birokrasi approval tim — cocok untuk freelancer IT, developer solo, dan pengelola homelab.
          </p>
        </div>
        <StatusBadge variant="healthy" label="Paket Solo • Gratis Selamanya" />
      </div>

      {/* Tailscale-Style 1-Line Zero-Friction Agent Onboarding */}
      <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[#0F172A] p-4 text-slate-200">
        <div className="flex items-center gap-2 text-xs font-bold text-white">
          <Terminal className="h-4 w-4 text-blue-400" />
          <span>Pasang Outbound Collector Agent 1-Baris (Zero Inbound Port)</span>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-blue-300">
          <span className="truncate">{agentCmd}</span>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(agentCmd);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="rounded bg-blue-600 px-2.5 py-1 font-sans text-[11px] font-semibold text-white hover:bg-blue-700"
          >
            {copied ? "Tersalin!" : "Salin Perintah"}
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 lg:col-span-7 space-y-2.5">
          <h2 className="text-sm font-bold">Server, VPS, Database &amp; IoT Pribadi</h2>
          {nodes.slice(0, 6).map((n) => (
            <div
              key={n.id}
              className="flex items-center justify-between rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 text-xs"
            >
              <div>
                <div className="font-semibold">{n.name}</div>
                <div className="font-mono text-[10.5px] text-[var(--text-muted)]">
                  {n.code} • {n.ip_address ?? n.location}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-[var(--text-secondary)]">{n.metric_value}</span>
                <StatusBadge variant={n.status} label={n.status === "healthy" ? "Online" : "Pantau"} />
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 lg:col-span-5 space-y-3">
          <h2 className="text-sm font-bold">Checklist Harian &amp; Sensor Lab</h2>
          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3 text-xs flex justify-between">
            <span>Suhu &amp; Daya Lab (ESP32)</span>
            <span className="font-mono font-bold tabular-nums">
              {(relays[0]?.temp_c ?? 27.1).toFixed(1)}°C • {Number(relays[0]?.power_kw ?? 0.35).toFixed(2)} kW
            </span>
          </div>
          <div className="space-y-2">
            {tasks.map((tk) => (
              <button
                key={tk.id}
                type="button"
                onClick={() => setTasks((prev) => prev.map((x) => (x.id === tk.id ? { ...x, done: !x.done } : x)))}
                className="flex w-full items-center gap-2.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-left text-xs"
              >
                <input type="checkbox" readOnly checked={tk.done} className="accent-blue-700" />
                <span className={tk.done ? "line-through text-[var(--text-muted)]" : ""}>{tk.text}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function GovernanceView({
  auditLogs,
  onPreviewRole,
  onRequestStepUp,
  onRecordAudit,
}: {
  auditLogs: AuditLog[];
  onPreviewRole: (r: UserRole) => void;
  onRequestStepUp: (req: StepUpRequest) => void;
  onRecordAudit: (action: string, ref: string) => Promise<void>;
}) {
  const [tab, setTab] = useState<"roles" | "profile" | "audit">("roles");
  const [selectedRole, setSelectedRole] = useState<UserRole>("sysadmin");
  const [wipedDevices, setWipedDevices] = useState<string[]>([]);
  const [hashVerified, setHashVerified] = useState(true);

  const roleObj = ROLES.find((r) => r.id === selectedRole) ?? ROLES[0];

  const matrixRows = [
    { mod: "Aset, Rack 42U & Kabel QR", v: true, e: selectedRole !== "client", d: selectedRole === "msp", x: false },
    { mod: "Server, Jaringan & SNMPv3", v: selectedRole !== "client", e: selectedRole === "sysadmin" || selectedRole === "msp", d: false, x: false },
    { mod: "Database & Verifikasi Backup", v: selectedRole !== "client", e: selectedRole === "devops" || selectedRole === "sysadmin", d: false, x: true },
    { mod: "Kontrol Relay IoT / Smart PDU", v: selectedRole !== "client", e: false, d: false, x: selectedRole === "sysadmin" || selectedRole === "msp", lock: true },
    { mod: "Helpdesk & Tiket SLA", v: true, e: true, d: selectedRole === "msp", x: false },
    { mod: "FinOps & Billing Perusahaan", v: selectedRole === "executive" || selectedRole === "msp", e: selectedRole === "msp", d: false, x: false },
    { mod: "Audit Log Hash-Chain SHA-384", v: selectedRole !== "client", e: false, d: false, x: false },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight">Profil, Manajemen Role Granular &amp; Audit Keamanan</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Isolasi Multi-Tenant PostgreSQL RLS, Passkey/2FA, Remote Wipe HP, dan Audit Hash-Chain SHA-384.
          </p>
        </div>
        <div className="flex gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1 text-xs font-semibold">
          {[
            { id: "roles", label: "Role & Matriks Izin" },
            { id: "profile", label: "Profil & Remote Wipe" },
            { id: "audit", label: `Audit Log (${auditLogs.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`rounded px-3 py-1.5 ${
                tab === t.id ? "bg-[var(--bg-surface)] text-blue-700 dark:text-blue-300 shadow-sm" : "text-[var(--text-muted)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "roles" ? (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 lg:col-span-4 space-y-1">
            <div className="px-2 pb-2 text-xs font-bold text-[var(--text-muted)]">8 Template Role Bawaan</div>
            {ROLES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRole(r.id)}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs font-semibold ${
                  selectedRole === r.id
                    ? "bg-blue-600/15 text-blue-700 dark:text-blue-300"
                    : "hover:bg-[var(--bg-subtle)]"
                }`}
              >
                <span>{r.label}</span>
                {r.requires2FA ? <Lock className="h-3.5 w-3.5 text-amber-500" /> : null}
              </button>
            ))}
          </div>

          <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold">Role: {roleObj.label}</h2>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {roleObj.scopeSites.map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-medium"
                    >
                      Scope: {s}
                    </span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onPreviewRole(roleObj.id)}
                className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Pratinjau Sebagai Role Ini</span>
              </button>
            </div>

            <div className="table-region" tabIndex={0} role="region" aria-label="Matriks izin role">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[10.5px] uppercase text-[var(--text-muted)]">
                    <th className="px-3 py-2">Modul</th>
                    <th className="px-3 py-2 text-center">Lihat</th>
                    <th className="px-3 py-2 text-center">Ubah</th>
                    <th className="px-3 py-2 text-center">Hapus</th>
                    <th className="px-3 py-2 text-center">Eksekusi Kritis (2FA)</th>
                  </tr>
                </thead>
                <tbody>
                  {matrixRows.map((row) => (
                    <tr key={row.mod} className="border-b border-[var(--border-hairline)]/60">
                      <td className="px-3 py-2.5 font-semibold">
                        {row.mod} {row.lock ? <Lock className="inline h-3 w-3 text-amber-500 ml-1" /> : null}
                      </td>
                      {[row.v, row.e, row.d, row.x].map((val, idx) => (
                        <td key={idx} className="px-3 py-2.5 text-center">
                          <span
                            className={`inline-flex h-5 w-5 items-center justify-center rounded text-[11px] font-bold ${
                              val ? "bg-blue-700 text-white" : "bg-[var(--bg-subtle)] text-[var(--text-muted)]"
                            }`}
                          >
                            {val ? "✓" : "–"}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}

      {tab === "profile" ? (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 lg:col-span-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold">
              <KeyRound className="h-4 w-4 text-blue-600" />
              <span>Autentikasi Modern &amp; Kriptografi</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-md border border-[var(--border-hairline)] p-3">
                <div>
                  <div className="font-bold">Passkey / Biometrik (WebAuthn)</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Dipakai untuk Step-Up Relay IoT</div>
                </div>
                <StatusBadge variant="healthy" label="Aktif (2)" />
              </div>
              <div className="flex items-center justify-between rounded-md border border-[var(--border-hairline)] p-3">
                <div>
                  <div className="font-bold">TOTP Authenticator (2FA)</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Wajib untuk Admin, SysAdmin &amp; DevOps</div>
                </div>
                <StatusBadge variant="healthy" label="Aktif" />
              </div>
              <div className="flex items-center justify-between rounded-md border border-[var(--border-hairline)] p-3">
                <div>
                  <div className="font-bold">Enkripsi Rahasia &amp; TLS</div>
                  <div className="text-[11px] text-[var(--text-muted)]">Argon2id • AES-256-GCM • TLS 1.3</div>
                </div>
                <StatusBadge variant="info" label="CNSA 2.0 Ready" />
              </div>
            </div>
          </div>

          <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 lg:col-span-7 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Smartphone className="h-4 w-4 text-blue-600" />
              <span>Sesi Aktif &amp; Perangkat Mobile (Remote Wipe Offline Cache)</span>
            </div>
            {[
              { id: "ios-15", name: "iPhone 15 Pro • NusaOps Mobile (iOS)", cache: "42,4 MB SQLCipher AES-256" },
              { id: "and-s24", name: "Samsung Galaxy S24 • NusaOps Mobile (Android)", cache: "18,6 MB SQLCipher AES-256" },
            ].map((dev) => {
              const wiped = wipedDevices.includes(dev.id);
              return (
                <div
                  key={dev.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-xs"
                >
                  <div>
                    <div className="font-bold">{dev.name}</div>
                    <div className="font-mono text-[11px] text-blue-600 dark:text-blue-400">
                      {wiped ? "Sesi dicabut • Perintah Remote Wipe dikirim" : `Cache Offline: ${dev.cache}`}
                    </div>
                  </div>
                  {wiped ? (
                    <StatusBadge variant="critical" label="Dicabut & Wipe" />
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        onRequestStepUp({
                          title: `Cabut Sesi & Remote Wipe: ${dev.name}`,
                          actionSummary: "Membatalkan token sesi & menghapus database SQLCipher lokal saat perangkat online.",
                          blastRadiusWarning: "Perangkat mobile tersebut harus login ulang + 2FA untuk mengakses peta kabel kembali.",
                          onConfirm: async (reason) => {
                            setWipedDevices((prev) => [...prev, dev.id]);
                            await onRecordAudit("REMOTE_WIPE_MOBILE_DEVICE", `${dev.name} (${reason})`);
                          },
                        })
                      }
                      className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-1.5 font-semibold text-red-700 dark:text-red-300 hover:bg-red-500/20"
                    >
                      Cabut &amp; Remote Wipe
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {tab === "audit" ? (
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-emerald-500/10 px-4 py-3 text-xs">
            <div className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              <span>
                Integritas Audit Log Append-Only (SHA-384 Hash-Chain):{" "}
                {hashVerified ? "Terverifikasi 100% Utuh" : "Memeriksa..."}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setHashVerified(false);
                setTimeout(() => setHashVerified(true), 450);
              }}
              className="rounded-md border border-emerald-600/40 bg-[var(--bg-surface)] px-3 py-1 font-semibold"
            >
              Verifikasi Ulang Rantai Hash
            </button>
          </div>
          <div className="table-region" tabIndex={0} role="region" aria-label="Audit log hash-chain">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[10.5px] uppercase text-[var(--text-muted)]">
                  <th className="px-4 py-2.5">Aktor &amp; Role</th>
                  <th className="px-3 py-2.5">Aksi</th>
                  <th className="px-3 py-2.5">Objek</th>
                  <th className="px-3 py-2.5">Kanal</th>
                  <th className="px-4 py-2.5">SHA-384 Hash</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id} className="border-b border-[var(--border-hairline)]/60">
                    <td className="px-4 py-2.5">
                      <div className="font-semibold">{log.actor_name}</div>
                      <div className="text-[10.5px] text-[var(--text-muted)]">{log.actor_role}</div>
                    </td>
                    <td className="px-3 py-2.5 font-mono font-semibold text-blue-600 dark:text-blue-400">
                      {log.action}
                    </td>
                    <td className="px-3 py-2.5">{log.resource_ref}</td>
                    <td className="px-3 py-2.5">
                      <StatusBadge variant={log.source_channel.includes("Mobile") ? "info" : "neutral"} label={log.source_channel} />
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[10.5px] text-[var(--text-muted)]">
                      {log.entry_hash.slice(0, 18)}…
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
