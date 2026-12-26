"use client";

import { useMemo, useState } from "react";
import { Activity, Cpu, Flame, ShieldAlert, Zap } from "lucide-react";
import type { CiNode, IoTRelay, IoTRule } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";
import type { StepUpRequest } from "@/components/StepUpDialog";

const TIME_POINTS = [
  { label: "08:00", temp: 24.4, lat: 46, pdu: 2.15 },
  { label: "09:00", temp: 25.1, lat: 52, pdu: 2.28 },
  { label: "09:50", temp: 26.2, lat: 74, pdu: 2.48, event: "Rilis ERP v4.2" },
  { label: "10:11", temp: 30.9, lat: 165, pdu: 3.12, event: "Pintu Rack B Terbuka" },
  { label: "10:12", temp: 33.8, lat: 242, pdu: 3.42, event: "Puncak Anomali" },
  { label: "10:15", temp: 31.1, lat: 148, pdu: 3.55, event: "Relay Kipas ON" },
  { label: "11:00", temp: 26.8, lat: 68, pdu: 2.75 },
  { label: "12:00", temp: 25.4, lat: 54, pdu: 2.52 },
];

export function ObservabilityView({
  nodes,
  relays,
  onCreateIncident,
}: {
  nodes: CiNode[];
  relays: IoTRelay[];
  onCreateIncident: (subject: string) => Promise<void>;
}) {
  const [range, setRange] = useState("24j");
  const [hoverIdx, setHoverIdx] = useState(4);
  const [savedView, setSavedView] = useState<"all" | "anomali" | "db">("all");
  const [density, setDensity] = useState<"comfortable" | "compact">("compact");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const activePoint = TIME_POINTS[hoverIdx] ?? TIME_POINTS[4];
  const liveRelayTemp = relays[0]?.temp_c ?? 33.8;

  const filteredNodes = useMemo(() => {
    if (savedView === "anomali") return nodes.filter((n) => n.status !== "healthy");
    if (savedView === "db") return nodes.filter((n) => n.layer_type === "database" || n.layer_type === "software");
    return nodes.slice(0, 8);
  }, [nodes, savedView]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const renderSyncedSvg = (values: number[], maxVal: number, threshold: number, color: string) => {
    const w = 360;
    const h = 110;
    const stepX = w / (values.length - 1);
    const pts = values.map((v, i) => {
      const x = i * stepX;
      const y = h - 14 - ((v / maxVal) * (h - 24));
      return { x, y };
    });
    const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
    const thY = h - 14 - ((threshold / maxVal) * (h - 24));
    const cx = pts[hoverIdx]?.x ?? 0;
    const cy = pts[hoverIdx]?.y ?? 0;

    return (
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="h-28 w-full cursor-crosshair select-none"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          const idx = Math.round(relX * (values.length - 1));
          setHoverIdx(idx);
        }}
      >
        <line x1={0} y1={thY} x2={w} y2={thY} stroke="#EF4444" strokeDasharray="4 3" strokeWidth={1} />
        <line x1={pts[2].x} y1={4} x2={pts[2].x} y2={h - 14} stroke="#7C3AED" strokeDasharray="2 2" strokeWidth={1} />
        <line x1={pts[3].x} y1={4} x2={pts[3].x} y2={h - 14} stroke="#DC2626" strokeDasharray="2 2" strokeWidth={1} />
        <line x1={pts[5].x} y1={4} x2={pts[5].x} y2={h - 14} stroke="#16A34A" strokeDasharray="2 2" strokeWidth={1} />
        <line x1={cx} y1={0} x2={cx} y2={h - 12} stroke="currentColor" strokeOpacity={0.55} strokeWidth={1.5} />
        <path d={d} fill="none" stroke={color} strokeWidth={2.2} />
        <circle cx={cx} cy={cy} r={4.5} fill={color} stroke="#FFFFFF" strokeWidth={1.5} />
      </svg>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight">Synchronized Multi-Metric Observability Workbench</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Arahkan kursor di salah satu grafik untuk menyinkronkan Crosshair lintas IoT, Latensi API/DB, dan Daya PDU.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-0.5 text-xs font-semibold">
            {["15m", "1j", "6j", "24j", "7h", "30h"].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`rounded px-2.5 py-1 transition-colors ${
                  range === r
                    ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Live 2d
          </span>
        </div>
      </div>

      {/* Inline AI Root-Cause Summary (Datadog-inspired, zero floating chatbot) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-blue-500/35 border-l-4 border-l-blue-600 bg-[var(--bg-surface)] px-4 py-3 text-xs">
        <div className="max-w-4xl leading-relaxed">
          <strong className="text-blue-700 dark:text-blue-300">Korelasi Akar Masalah (Inline AI):</strong> Pada{" "}
          <span className="font-mono font-bold">{activePoint.label} WIB</span>, suhu Rack B tercatat{" "}
          <span className="font-mono font-bold">{activePoint.temp}°C</span> (live saat ini:{" "}
          <span className="font-mono font-bold">{liveRelayTemp.toFixed(1)}°C</span>), berkorelasi dengan latensi API Kasir{" "}
          <span className="font-mono font-bold">{activePoint.lat} ms</span> dan anomali backup MongoDB (-68%).
        </div>
        <button
          type="button"
          onClick={() => onCreateIncident(`Anomali Korelasi ${activePoint.label} WIB (Suhu ${activePoint.temp}°C / API ${activePoint.lat}ms)`)}
          className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold hover:bg-blue-600 hover:text-white"
        >
          Buat Tiket Insiden
        </button>
      </div>

      {/* Synchronized 3-Chart Grid */}
      <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-bold">
            <Activity className="h-4 w-4 text-blue-600" />
            <span>
              Crosshair Sinkron:{" "}
              <span className="font-mono text-blue-600 dark:text-blue-400">{activePoint.label} WIB</span>
              {activePoint.event ? ` • Event: ${activePoint.event}` : ""}
            </span>
          </div>
          <div className="flex flex-wrap gap-3 text-[11px] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-violet-600" /> 09:50 Rilis ERP v4.2
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-red-600" /> 10:11 Pintu Rack Terbuka
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-emerald-600" /> 10:15 Relay Kipas ON
            </span>
          </div>
        </div>

        <div className="grid gap-3 lg:grid-cols-3">
          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3">
            <div className="mb-1 flex items-baseline justify-between">
              <span className="text-xs font-semibold">1. Suhu IoT Rack B</span>
              <span className="font-mono text-sm font-bold tabular-nums text-red-600 dark:text-red-400">
                {activePoint.temp.toFixed(1)}°C
              </span>
            </div>
            {renderSyncedSvg(
              TIME_POINTS.map((p) => p.temp),
              38,
              30,
              "#1D4ED8"
            )}
          </div>

          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3">
            <div className="mb-1 flex items-baseline justify-between">
              <span className="text-xs font-semibold">2. Latensi API &amp; DB (p95)</span>
              <span className="font-mono text-sm font-bold tabular-nums text-amber-700 dark:text-amber-300">
                {activePoint.lat} ms
              </span>
            </div>
            {renderSyncedSvg(
              TIME_POINTS.map((p) => p.lat),
              280,
              200,
              "#D97706"
            )}
          </div>

          <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3">
            <div className="mb-1 flex items-baseline justify-between">
              <span className="text-xs font-semibold">3. Beban Daya PDU Rack B</span>
              <span className="font-mono text-sm font-bold tabular-nums text-blue-600 dark:text-blue-400">
                {activePoint.pdu.toFixed(2)} kW
              </span>
            </div>
            {renderSyncedSvg(
              TIME_POINTS.map((p) => p.pdu),
              4.5,
              4.0,
              "#0284C7"
            )}
          </div>
        </div>
      </div>

      {/* Saved Views + Inline Sparklines Data Table */}
      <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="mr-1 text-[11px] font-semibold text-[var(--text-muted)]">Saved Views:</span>
            {[
              { id: "all", label: "Semua Objek" },
              { id: "anomali", label: "Kritis & Anomali" },
              { id: "db", label: "Database & Watchdog SSL" },
            ].map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setSavedView(v.id as typeof savedView)}
                className={`rounded-md border px-2.5 py-1 font-semibold ${
                  savedView === v.id
                    ? "border-blue-600/40 bg-blue-600/10 text-blue-700 dark:text-blue-300"
                    : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-[11px] text-[var(--text-muted)]">Kepadatan:</span>
            <button
              type="button"
              onClick={() => setDensity((d) => (d === "compact" ? "comfortable" : "compact"))}
              className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1 font-semibold"
            >
              {density === "compact" ? "Padat (NOC)" : "Nyaman"}
            </button>
          </div>
        </div>

        <div className="table-region" tabIndex={0} role="region" aria-label="Tabel metrik dan sparkline">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[10.5px] uppercase text-[var(--text-muted)]">
                <th className="w-10 px-4 py-2.5">Pilih</th>
                <th className="px-3 py-2.5">Objek &amp; Lapisan</th>
                <th className="px-3 py-2.5">Lokasi / Host</th>
                <th className="px-3 py-2.5">Tren 24 Jam (Sparkline)</th>
                <th className="px-3 py-2.5 text-right">Metrik / Verifikasi</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredNodes.map((n) => {
                const checked = selectedIds.includes(n.id);
                const pad = density === "compact" ? "py-2" : "py-3.5";
                const stroke =
                  n.status === "critical" ? "#DC2626" : n.status === "warning" ? "#D97706" : "#16A34A";
                const sparkPath =
                  n.status === "critical"
                    ? "M2 7 L24 8 L48 7 L72 9 L96 18"
                    : n.status === "warning"
                      ? "M2 16 L24 15 L48 13 L68 5 L96 10"
                      : "M2 14 L26 13 L50 12 L74 11 L96 11";
                return (
                  <tr
                    key={n.id}
                    className={`border-b border-[var(--border-hairline)]/60 ${
                      checked ? "bg-blue-600/10" : "hover:bg-[var(--bg-subtle)]/70"
                    }`}
                  >
                    <td className={`px-4 ${pad}`}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSelect(n.id)}
                        aria-label={`Pilih ${n.name}`}
                        className="h-3.5 w-3.5 accent-blue-700"
                      />
                    </td>
                    <td className={`px-3 ${pad}`}>
                      <div className="font-semibold">{n.name}</div>
                      <div className="font-mono text-[10.5px] text-[var(--text-muted)]">
                        {n.code} • {n.layer_type.toUpperCase()}
                      </div>
                    </td>
                    <td className={`px-3 ${pad} font-mono text-[11.5px] text-[var(--text-secondary)]`}>
                      {n.ip_address ?? n.location}
                    </td>
                    <td className={`px-3 ${pad}`}>
                      <svg width={98} height={22} viewBox="0 0 98 22" aria-hidden="true">
                        <path d={sparkPath} fill="none" stroke={stroke} strokeWidth={1.8} />
                      </svg>
                    </td>
                    <td className={`px-3 ${pad} text-right font-mono font-semibold tabular-nums`}>
                      {n.metric_value ?? "-"}
                    </td>
                    <td className={`px-4 ${pad}`}>
                      <StatusBadge
                        variant={n.status}
                        label={n.status === "healthy" ? "Sehat" : n.status === "warning" ? "Pantau" : "Kritis"}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedIds.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-700 bg-[#0F172A] px-4 py-2.5 text-xs text-white shadow-lg">
          <span className="font-mono font-bold">{selectedIds.length} objek dipilih</span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                await onCreateIncident(`Investigasi Massal (${selectedIds.length} Objek Observability)`);
                setSelectedIds([]);
              }}
              className="rounded-md bg-blue-600 px-3 py-1.5 font-semibold hover:bg-blue-700"
            >
              Buat Tiket Insiden Gabungan
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="rounded-md border border-slate-600 px-3 py-1.5 hover:bg-slate-800"
            >
              Batalkan Pilihan
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function IoTAutomationView({
  rules,
  relays,
  onToggleRule,
  onToggleRelay,
  onSimulateSpike,
  onRequestStepUp,
}: {
  rules: IoTRule[];
  relays: IoTRelay[];
  onToggleRule: (rule: IoTRule) => Promise<void>;
  onToggleRelay: (relay: IoTRelay, reason: string) => Promise<void>;
  onSimulateSpike: (relay: IoTRelay) => Promise<void>;
  onRequestStepUp: (req: StepUpRequest) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight">IoT Ruang Server, Rule Engine Anti-Flapping &amp; Smart Relay</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Setiap perubahan status relay atau simulasi lonjakan suhu langsung tersinkron realtime ke Aplikasi Mobile.
          </p>
        </div>
        {relays[0] ? (
          <button
            type="button"
            onClick={() => onSimulateSpike(relays[0])}
            className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-500/25"
          >
            <Flame className="h-3.5 w-3.5" />
            <span>Simulasikan Lonjakan / Pemulihan Suhu IoT</span>
          </button>
        ) : null}
      </div>

      {/* Live ESP32 Relay & Sensor Cards */}
      <div className="grid gap-3.5 md:grid-cols-3">
        {relays.map((r) => (
          <div
            key={r.id}
            className="flex flex-col rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-mono text-[11px] font-bold text-blue-600 dark:text-blue-400">{r.device_code}</div>
                <div className="text-sm font-bold">{r.name}</div>
                <div className="text-[11px] text-[var(--text-muted)]">{r.location} • MQTT TLS 1.3</div>
              </div>
              <StatusBadge variant={r.is_on ? "healthy" : "neutral"} label={r.is_on ? "ON" : "OFF"} />
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2.5 text-center">
              <div>
                <div className="text-[10px] text-[var(--text-muted)]">Suhu</div>
                <div
                  className={`font-mono text-sm font-bold tabular-nums ${
                    r.temp_c >= 30 ? "text-red-600 dark:text-red-400" : ""
                  }`}
                >
                  {r.temp_c.toFixed(1)}°C
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[var(--text-muted)]">Daya</div>
                <div className="font-mono text-sm font-bold tabular-nums">{Number(r.power_kw).toFixed(2)} kW</div>
              </div>
              <div>
                <div className="text-[10px] text-[var(--text-muted)]">Anti-Replay</div>
                <div className="font-mono text-sm font-bold tabular-nums">#{r.seq_counter}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onRequestStepUp({
                  title: `Konfirmasi Step-Up 2FA: ${r.device_code}`,
                  actionSummary: `${r.is_on ? "Matikan" : "Nyalakan"} ${r.name} (Monotonic Seq #${r.seq_counter + 1})`,
                  blastRadiusWarning:
                    r.device_code === "PDU-RCKB-P04"
                      ? "PERHATIAN TINGGI: Port PDU 04 menyuplai Dell Node-2 → PostgreSQL & Web ERP (~145 User)!"
                      : "Aman (0 Downtime): Hanya mengubah pendinginan cadangan dan mencatat Audit Log SHA-384.",
                  requiresFourEyes: r.device_code === "PDU-RCKB-P04",
                  onConfirm: async (reason) => {
                    await onToggleRelay(r, reason);
                  },
                })
              }
              className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-md bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>{r.is_on ? "Matikan Relay (Step-Up 2FA)" : "Aktifkan Relay (Step-Up 2FA)"}</span>
            </button>
          </div>
        ))}
      </div>

      {/* Anti-Flapping IF-THEN Rules */}
      <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Cpu className="h-4 w-4 text-blue-600" />
            <span>Aturan Otomasi IoT (IF-THEN + Hysteresis Anti-Flapping)</span>
          </div>
          <span className="font-mono text-xs text-[var(--text-muted)]">{rules.filter((x) => x.is_active).length} Aktif</span>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {rules.map((rule) => (
            <div
              key={rule.id}
              className="flex flex-col justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5 text-xs space-y-2.5"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-[13px]">{rule.name}</strong>
                  <button
                    type="button"
                    onClick={() => onToggleRule(rule)}
                    className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                      rule.is_active ? "bg-blue-700 text-white" : "bg-slate-400/30 text-[var(--text-muted)]"
                    }`}
                  >
                    {rule.is_active ? "AKTIF" : "NONAKTIF"}
                  </button>
                </div>
                <div className="rounded bg-[var(--bg-surface)] p-2 font-medium text-[var(--text-primary)]">
                  {rule.condition_text}
                </div>
                <div className="rounded bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)]">
                  {rule.action_text}
                </div>
              </div>
              <div className="flex items-center justify-between pt-1 text-[10.5px] text-[var(--text-muted)]">
                <span>{rule.hysteresis_note}</span>
                {rule.requires_stepup ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-300">
                    <ShieldAlert className="h-3 w-3" /> Step-Up
                  </span>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
