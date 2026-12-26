"use client";

import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  AlertTriangle,
  Cable,
  Cpu,
  Database,
  Flame,
  Globe,
  HardDrive,
  Printer,
  Server,
  ShieldAlert,
  Thermometer,
} from "lucide-react";
import { computeBlastRadius } from "@/lib/blastRadius";
import type { CiNode, CiRelation, IoTRelay, LayerType } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";
import type { StepUpRequest } from "@/components/StepUpDialog";

const LAYER_ORDER: { key: LayerType; label: string; clusterText: string }[] = [
  { key: "software", label: "L6 Software", clusterText: "+14 Aplikasi Internal" },
  { key: "database", label: "L5 Database", clusterText: "+9 Database Lain" },
  { key: "server", label: "L4 Server / VM", clusterText: "+26 VM & Kontainer" },
  { key: "hardware", label: "L3 Hardware", clusterText: "+18 Perangkat Rak" },
  { key: "cable", label: "L2 Kabel", clusterText: "+482 Kabel Terkelola" },
  { key: "iot", label: "L1 IoT Fisik", clusterText: "+142 Workstation" },
];

export function TopologyView({
  nodes,
  relations,
  relays,
  onRequestStepUp,
  onToggleRelay,
  onOpenRack,
}: {
  nodes: CiNode[];
  relations: CiRelation[];
  relays: IoTRelay[];
  onRequestStepUp: (req: StepUpRequest) => void;
  onToggleRelay: (relay: IoTRelay, reason: string) => Promise<void>;
  onOpenRack: () => void;
}) {
  const defaultCable = useMemo(() => nodes.find((n) => n.code === "CBL-042") ?? nodes[0] ?? null, [nodes]);
  const [selectedId, setSelectedId] = useState<string | null>(defaultCable?.id ?? null);
  const [blastMode, setBlastMode] = useState(true);
  const [focusMode, setFocusMode] = useState(true);
  const [showThermal, setShowThermal] = useState(true);
  const [expandedClusters, setExpandedClusters] = useState<Record<string, boolean>>({});

  const activeId = selectedId ?? defaultCable?.id ?? null;
  const blast = useMemo(() => computeBlastRadius(activeId, nodes, relations), [activeId, nodes, relations]);
  const fanRelay = relays.find((r) => r.device_code === "RLY-RCKB-FAN") ?? relays[0];
  const rackTemp = fanRelay?.temp_c ?? 33.8;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight">Peta 6 Lapisan &amp; Simulasi Blast Radius</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Klik kabel, sensor IoT, server, atau database untuk menelusuri dampak hulu–hilir secara realtime.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFocusMode((v) => !v)}
            className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              focusMode
                ? "border-blue-600 bg-blue-600/15 text-blue-700 dark:text-blue-300"
                : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            }`}
          >
            Focus Mode: {focusMode ? "AKTIF" : "NONAKTIF"}
          </button>
          <button
            type="button"
            onClick={() => setShowThermal((v) => !v)}
            className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              showThermal
                ? "border-orange-500/50 bg-orange-500/15 text-orange-700 dark:text-orange-300"
                : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            }`}
          >
            Overlay Termal Rack: {showThermal ? "ON" : "OFF"}
          </button>
          <button
            type="button"
            onClick={() => setBlastMode((v) => !v)}
            className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              blastMode
                ? "border-red-500/60 bg-red-500/15 text-red-700 dark:text-red-300"
                : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            }`}
          >
            Simulasi Blast Radius: {blastMode ? "AKTIF" : "OFF"}
          </button>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        {/* Interactive 6-Layer Graph Canvas */}
        <div className="topology-grid relative rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 xl:col-span-8">
          <div className="space-y-3">
            {LAYER_ORDER.map((layer) => {
              const layerNodes = nodes.filter((n) => n.layer_type === layer.key);
              const isExpanded = !!expandedClusters[layer.key];
              return (
                <div key={layer.key} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="w-28 shrink-0 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {layer.label}
                  </div>
                  <div className="flex flex-1 flex-wrap items-center gap-2.5">
                    {layerNodes.map((node) => {
                      const isOrigin = blast.origin?.id === node.id;
                      const isImpacted = blastMode && blast.impactedIds.has(node.id);
                      const isDimmed = blastMode && focusMode && !isImpacted;
                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => setSelectedId(node.id)}
                          className={`group flex min-w-[205px] flex-1 flex-col rounded-lg border p-2.5 text-left transition-all duration-150 ${
                            isOrigin
                              ? "border-2 border-red-500 bg-red-500/10"
                              : isImpacted
                                ? "border-red-500/60 bg-red-500/5"
                                : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-blue-500/60"
                          } ${isDimmed ? "opacity-30 hover:opacity-80" : "opacity-100"}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-xs font-bold text-[var(--text-primary)]">
                              {node.name}
                            </span>
                            <StatusBadge
                              variant={isOrigin ? "critical" : isImpacted ? "warning" : node.status}
                              label={isOrigin ? "Dipilih" : isImpacted ? "Terdampak" : node.status === "healthy" ? "Sehat" : node.status === "warning" ? "Pantau" : "Kritis"}
                            />
                          </div>
                          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                            <span className="font-mono">{node.code}</span>
                            <span className="font-mono tabular-nums text-[var(--text-secondary)]">
                              {node.metric_value ?? node.location}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedClusters((prev) => ({ ...prev, [layer.key]: !prev[layer.key] }))
                      }
                      className="rounded-lg border border-dashed border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 px-3 py-2 text-left text-[11px] text-[var(--text-muted)] hover:border-blue-500/50 hover:text-[var(--text-primary)]"
                    >
                      <div className="font-semibold">{layer.clusterText}</div>
                      <div className="text-[10px]">{isExpanded ? "Tutup ringkasan klaster" : "Klaster aman • Klik detail"}</div>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Enterprise Minimap */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3 text-[11px] text-[var(--text-muted)]">
            <div className="flex items-center gap-3">
              <span className="font-mono">Total Terpetakan: 1.240 Objek (6 Lapisan)</span>
              <span>•</span>
              <span className="font-mono">Relasi Aktif: {relations.length} jalur hulu–hilir</span>
            </div>
            <div className="flex items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              <span className="font-mono font-semibold text-[var(--text-primary)]">
                Minimap • {blast.impactedNodes.length} Node Terdampak
              </span>
            </div>
          </div>
        </div>

        {/* Right Docked Blast Radius Inspector + Thermal Rack Heatmap + Step-Up Guard */}
        <div className="space-y-3.5 xl:col-span-4">
          <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-mono text-[11px] font-bold text-blue-600 dark:text-blue-400">
                  ANALISIS BLAST RADIUS • {blast.origin?.code ?? "-"}
                </div>
                <h2 className="mt-0.5 text-sm font-bold">{blast.origin?.name ?? "Pilih Node"}</h2>
              </div>
              <button
                type="button"
                onClick={onOpenRack}
                className="rounded-md border border-[var(--border-hairline)] px-2.5 py-1 text-[11px] font-semibold hover:bg-[var(--bg-subtle)]"
              >
                Buka Rack 42U
              </button>
            </div>

            {blast.impactedApps.length > 0 ? (
              <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>JANGAN CABUT / MATIKAN SEBELUM FAILOVER!</span>
                </div>
                <p className="mt-1 leading-relaxed">
                  Memengaruhi <strong>{blast.impactedApps.length} Aplikasi Kritis</strong> (~{blast.estimatedUsers} user aktif),{" "}
                  <strong>{blast.impactedDbs.length} Database</strong>, dan{" "}
                  <strong>{blast.impactedServers.length} Server/Hardware</strong>.
                </p>
              </div>
            ) : (
              <div className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300">
                <strong>Jalur Terisolasi Aman:</strong> Tidak ada aplikasi kritis tambahan di atas node ini.
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2">
                <div className="text-[10.5px] text-[var(--text-muted)]">Server/HW</div>
                <div className="mt-0.5 font-mono text-base font-bold tabular-nums">{blast.impactedServers.length}</div>
              </div>
              <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2">
                <div className="text-[10.5px] text-[var(--text-muted)]">Database</div>
                <div className="mt-0.5 font-mono text-base font-bold tabular-nums">{blast.impactedDbs.length}</div>
              </div>
              <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-2">
                <div className="text-[10.5px] text-[var(--text-muted)]">Aplikasi</div>
                <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-red-600 dark:text-red-400">
                  {blast.impactedApps.length}
                </div>
              </div>
            </div>

            {blast.impactedNodes.length > 0 ? (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-[var(--text-muted)]">Rantai Objek Terdampak:</div>
                <div className="max-h-32 space-y-1 overflow-y-auto pr-1">
                  {blast.impactedNodes.map((n) => (
                    <div
                      key={n.id}
                      className="flex items-center justify-between rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[11.5px]"
                    >
                      <span className="truncate font-medium">{n.name}</span>
                      <span className="font-mono text-[10.5px] uppercase text-[var(--text-muted)]">{n.layer_type}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {showThermal ? (
            <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Flame className="h-4 w-4 text-orange-500" />
                  <span>Overlay Termal Rack B (42U)</span>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">3 Sensor IoT</span>
              </div>
              <div className="space-y-1.5 text-[11px] font-semibold">
                <div className="flex items-center justify-between rounded-md border border-red-500/40 bg-red-600/20 px-3 py-1.5 text-red-700 dark:text-red-200">
                  <span>U30–U42 Atas (Switch &amp; Exhaust)</span>
                  <span className="font-mono tabular-nums">{rackTemp.toFixed(1)}°C</span>
                </div>
                <div className="flex items-center justify-between rounded-md border border-amber-500/40 bg-amber-500/20 px-3 py-1.5 text-amber-800 dark:text-amber-200">
                  <span>U15–U29 Tengah (Dell Node-1 &amp; 2)</span>
                  <span className="font-mono tabular-nums">{(rackTemp - 5.8).toFixed(1)}°C</span>
                </div>
                <div className="flex items-center justify-between rounded-md border border-emerald-500/40 bg-emerald-500/20 px-3 py-1.5 text-emerald-800 dark:text-emerald-200">
                  <span>U01–U14 Bawah (UPS &amp; Intake AC)</span>
                  <span className="font-mono tabular-nums">22.1°C</span>
                </div>
              </div>
            </div>
          ) : null}

          {fanRelay ? (
            <div className="rounded-[10px] border border-amber-500/40 bg-[var(--bg-surface)] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <ShieldAlert className="h-4 w-4 text-amber-500" />
                  <span>Kontrol Relay Aman (Step-Up 2FA)</span>
                </div>
                <StatusBadge variant={fanRelay.is_on ? "healthy" : "neutral"} label={fanRelay.is_on ? "Kipas ON" : "Kipas OFF"} />
              </div>
              <p className="text-[11.5px] text-[var(--text-secondary)]">
                {fanRelay.name} • Seq <span className="font-mono">#{fanRelay.seq_counter}</span> • Sinkron ke Aplikasi Mobile.
              </p>
              <button
                type="button"
                onClick={() =>
                  onRequestStepUp({
                    title: `${fanRelay.is_on ? "Matikan" : "Aktifkan"} ${fanRelay.name}`,
                    actionSummary: `Mengirim perintah MQTT TLS berurutan (Seq #${fanRelay.seq_counter + 1}) ke ${fanRelay.device_code}`,
                    blastRadiusWarning:
                      "0 Downtime pada server produksi. Mengubah status pendinginan aktif Rack B dan mencatat hash SHA-384 permanen.",
                    requiresFourEyes: true,
                    onConfirm: async (reason) => {
                      await onToggleRelay(fanRelay, reason);
                    },
                  })
                }
                className="w-full rounded-md bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                {fanRelay.is_on ? "Matikan Kipas (Verifikasi 2FA)" : "Aktifkan Kipas Cadangan (Verifikasi 2FA)"}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function RackCableView({
  nodes,
  relays,
  onJumpTopology,
}: {
  nodes: CiNode[];
  relays: IoTRelay[];
  onJumpTopology: () => void;
}) {
  const cables = useMemo(() => nodes.filter((n) => n.layer_type === "cable"), [nodes]);
  const [selectedCableId, setSelectedCableId] = useState<string | null>(cables[0]?.id ?? null);
  const activeCable = cables.find((c) => c.id === selectedCableId) ?? cables[0] ?? null;
  const rackRelay = relays[0];

  const rackSlots = [
    { u: "U42", name: "Patch Panel 48-Port Cat6A", status: "healthy" as const, tag: "Passive" },
    { u: "U40", name: "Core Switch Cisco Catalyst 9300 (48P)", status: "healthy" as const, tag: "10.10.10.2" },
    { u: "U36", name: "Firewall FortiGate 200F", status: "healthy" as const, tag: "10.10.10.4" },
    { u: "U24-25", name: "Dell PowerEdge R740 (Node-1 HA)", status: "healthy" as const, tag: "380 W" },
    { u: "U20-21", name: "Dell PowerEdge R740 (Node-2 Primary)", status: "warning" as const, tag: "420 W • #CBL-042" },
    { u: "U01-04", name: "UPS APC Smart-UPS 10kVA", status: "healthy" as const, tag: "Beban 68%" },
  ];

  const qrUrl =
    typeof window !== "undefined" && activeCable
      ? `${window.location.origin}/q/${activeCable.code}`
      : `https://nusaops.vercel.app/q/${activeCable?.code ?? "CBL-042"}`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight">Visual Rack 42U, Pelacak Kabel &amp; Studio QR</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Ruang Server Pusat • Rack B (42U) • QR memakai opaque token aman tanpa mengekspos IP/kredensial.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>Cetak Label QR Massal</span>
        </button>
      </div>

      {/* Top 4 Rack IoT Telemetry KPIs */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Suhu Rack B (IoT)</span>
            <Thermometer className="h-4 w-4 text-orange-500" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-mono text-xl font-bold tabular-nums">{(rackRelay?.temp_c ?? 33.8).toFixed(1)}°C</span>
            <StatusBadge variant={(rackRelay?.temp_c ?? 33.8) >= 30 ? "warning" : "healthy"} label={(rackRelay?.temp_c ?? 33.8) >= 30 ? "Di Atas 30°C" : "Aman"} />
          </div>
        </div>
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
          <div className="text-xs text-[var(--text-muted)]">Kelembapan Ruangan</div>
          <div className="mt-1.5 font-mono text-xl font-bold tabular-nums">{rackRelay?.humidity_pct ?? 48}%</div>
        </div>
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
          <div className="text-xs text-[var(--text-muted)]">Beban Daya Smart PDU</div>
          <div className="mt-1.5 font-mono text-xl font-bold tabular-nums">
            3.42 <span className="text-xs font-normal text-[var(--text-muted)]">/ 5.0 kW (68%)</span>
          </div>
        </div>
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
          <div className="text-xs text-[var(--text-muted)]">Status Pintu Rack B</div>
          <div className="mt-1.5 flex items-center gap-2">
            <span className="text-base font-bold">Tertutup</span>
            <StatusBadge variant="healthy" label="Terkunci" />
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        {/* Left: 42U Elevation */}
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 xl:col-span-4">
          <h2 className="mb-3 text-sm font-bold">Elevasi Depan Rack B (42U)</h2>
          <div className="space-y-2">
            {rackSlots.map((slot) => (
              <div
                key={slot.u}
                className={`flex items-center gap-2.5 rounded-md border p-2.5 text-xs ${
                  slot.status === "warning"
                    ? "border-blue-600 bg-blue-600/10"
                    : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
                }`}
              >
                <span className="w-12 shrink-0 rounded bg-slate-900 px-1.5 py-1 text-center font-mono text-[10.5px] font-bold text-slate-200">
                  {slot.u}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{slot.name}</div>
                  <div className="font-mono text-[10.5px] text-[var(--text-muted)]">{slot.tag}</div>
                </div>
                <StatusBadge variant={slot.status} label={slot.status === "warning" ? "Kritis" : "OK"} />
              </div>
            ))}
          </div>
        </div>

        {/* Middle: 24-Port Switch Matrix + Traced Cables */}
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 xl:col-span-5 space-y-4">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-bold">Peta Port Switch Core-01 (1–24)</h2>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">Port 14 = #CBL-042</span>
            </div>
            <div className="grid grid-cols-12 gap-1.5">
              {Array.from({ length: 24 }, (_, idx) => {
                const port = idx + 1;
                const isSelectedPort = port === 14;
                const isWarn = port === 18;
                const isActive = port <= 8 || port === 14 || port === 15 || port === 18;
                return (
                  <div
                    key={port}
                    title={`Port ${port}`}
                    className={`flex h-9 flex-col items-center justify-center rounded border font-mono text-[10px] font-bold ${
                      isSelectedPort
                        ? "border-blue-600 bg-blue-600 text-white"
                        : isWarn
                          ? "border-amber-500 bg-amber-500/20 text-amber-700 dark:text-amber-300"
                          : isActive
                            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-muted)]"
                    }`}
                  >
                    {port}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="table-region" tabIndex={0} role="region" aria-label="Daftar kabel terlacak">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[10.5px] uppercase text-[var(--text-muted)]">
                  <th className="py-2 pr-2">Kode</th>
                  <th className="py-2 pr-2">Jalur Fisik</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {cables.map((c) => {
                  const sel = activeCable?.id === c.id;
                  return (
                    <tr
                      key={c.id}
                      onClick={() => setSelectedCableId(c.id)}
                      className={`cursor-pointer border-b border-[var(--border-hairline)]/60 transition-colors ${
                        sel ? "bg-blue-600/10" : "hover:bg-[var(--bg-subtle)]"
                      }`}
                    >
                      <td className="py-2.5 pr-2 font-mono font-bold text-blue-600 dark:text-blue-400">{c.code}</td>
                      <td className="py-2.5 pr-2">
                        <div className="font-medium">{c.name}</div>
                        <div className="font-mono text-[10.5px] text-[var(--text-muted)]">{c.metric_value}</div>
                      </td>
                      <td className="py-2.5">
                        <StatusBadge
                          variant={c.status}
                          label={c.status === "critical" ? "Kritis" : c.status === "warning" ? "Pantau" : "Aktif"}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Scannable QR Inspector */}
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 xl:col-span-3 flex flex-col">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Inspektor QR Kabel</h2>
            <Cable className="h-4 w-4 text-blue-600" />
          </div>
          {activeCable ? (
            <div className="mt-3 flex flex-1 flex-col space-y-3">
              <div className="flex flex-col items-center rounded-lg border border-[var(--border-hairline)] bg-white p-4 text-slate-900">
                <QRCodeSVG value={qrUrl} size={132} level="M" />
                <div className="mt-2 font-mono text-xs font-bold">{activeCable.code}</div>
                <div className="text-[10px] text-slate-500">Scan via HP / NusaOps Mobile</div>
              </div>
              <div className="space-y-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3 text-xs">
                <div className="text-[10.5px] font-semibold text-[var(--text-muted)]">Jalur Ujung-ke-Ujung</div>
                <div className="font-mono text-[11.5px] font-semibold">
                  {String(activeCable.attributes?.source ?? "Switch P14")} ↔{" "}
                  {String(activeCable.attributes?.target ?? "Dell Node-2")}
                </div>
                <div className="flex justify-between pt-1 text-[11px] text-[var(--text-secondary)]">
                  <span>Spesifikasi:</span>
                  <span className="font-mono">{activeCable.metric_value}</span>
                </div>
                <div className="flex justify-between text-[11px] text-[var(--text-secondary)]">
                  <span>Token Aman:</span>
                  <span className="font-mono">{activeCable.qr_token}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={onJumpTopology}
                className="mt-auto w-full rounded-md bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Simulasikan Blast Radius
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function LayerIcon({ type }: { type: LayerType }) {
  switch (type) {
    case "iot":
      return <Cpu className="h-4 w-4" />;
    case "cable":
      return <Cable className="h-4 w-4" />;
    case "hardware":
      return <HardDrive className="h-4 w-4" />;
    case "server":
      return <Server className="h-4 w-4" />;
    case "database":
      return <Database className="h-4 w-4" />;
    default:
      return <Globe className="h-4 w-4" />;
  }
}
