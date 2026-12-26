"use client";

import { useState } from "react";
import { Check, Minus, Plus, QrCode, Radar } from "lucide-react";
import type { DiscoveredDevice, Sparepart, WorkOrder } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

export function MaintenanceView({
  workOrders,
  spareparts,
  onToggleStep,
  onQrCheckIn,
  onAdjustSparepart,
}: {
  workOrders: WorkOrder[];
  spareparts: Sparepart[];
  onToggleStep: (wo: WorkOrder, stepId: number) => Promise<void>;
  onQrCheckIn: (wo: WorkOrder) => Promise<void>;
  onAdjustSparepart: (sp: Sparepart, delta: number) => Promise<void>;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(workOrders[0]?.id ?? null);
  const activeWo = workOrders.find((w) => w.id === selectedId) ?? workOrders[0] ?? null;
  const overdueCount = workOrders.filter((w) => w.status === "overdue").length;
  const lowStockCount = spareparts.filter((s) => s.stock_qty <= s.min_qty).length;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-bold tracking-tight">Perawatan Preventif, Work Order &amp; Stok Suku Cadang</h1>
        <p className="text-xs text-[var(--text-muted)]">
          Checklist lapangan &amp; Check-In QR tersinkron realtime dengan Aplikasi Mobile teknisi.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
          <div className="text-xs text-[var(--text-muted)]">Total Work Order</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums">{workOrders.length}</div>
        </div>
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
          <div className="text-xs text-[var(--text-muted)]">Jadwal Terlewat (Overdue)</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-red-600 dark:text-red-400">
            {overdueCount}
          </div>
        </div>
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
          <div className="text-xs text-[var(--text-muted)]">Garansi Habis &lt; 30 Hari</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">4</div>
        </div>
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
          <div className="text-xs text-[var(--text-muted)]">Sparepart Menipis (Reorder)</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {lowStockCount}
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-7">
          <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
            <div className="border-b border-[var(--border-hairline)] px-4 py-3 text-sm font-bold">
              Daftar Work Order Aktif
            </div>
            <div className="table-region" tabIndex={0} role="region" aria-label="Daftar work order">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[10.5px] uppercase text-[var(--text-muted)]">
                    <th className="px-3.5 py-2.5">ID</th>
                    <th className="px-3 py-2.5">Tugas Perawatan</th>
                    <th className="px-3 py-2.5">Progres</th>
                    <th className="px-3.5 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {workOrders.map((wo) => {
                    const done = wo.checklist.filter((c) => c.done).length;
                    const sel = activeWo?.id === wo.id;
                    return (
                      <tr
                        key={wo.id}
                        onClick={() => setSelectedId(wo.id)}
                        className={`cursor-pointer border-b border-[var(--border-hairline)]/60 ${
                          sel ? "bg-blue-600/10" : "hover:bg-[var(--bg-subtle)]/70"
                        }`}
                      >
                        <td className="px-3.5 py-2.5 font-mono font-bold text-blue-600 dark:text-blue-400">
                          #{wo.wo_code}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="font-semibold">{wo.title}</div>
                          <div className="text-[11px] text-[var(--text-muted)]">
                            {wo.trigger_note} • {wo.technician}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 font-mono tabular-nums">
                          {done}/{wo.checklist.length}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <StatusBadge
                            variant={
                              wo.status === "completed"
                                ? "healthy"
                                : wo.status === "overdue"
                                  ? "critical"
                                  : wo.status === "in_progress"
                                    ? "info"
                                    : "neutral"
                            }
                            label={
                              wo.status === "completed"
                                ? "Selesai"
                                : wo.status === "overdue"
                                  ? "Terlewat"
                                  : wo.status === "in_progress"
                                    ? "Dikerjakan"
                                    : "Dijadwalkan"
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

          <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
            <div className="border-b border-[var(--border-hairline)] px-4 py-3 text-sm font-bold">
              Stok Suku Cadang (Sparepart) &amp; Reorder Alert
            </div>
            <div className="table-region" tabIndex={0} role="region" aria-label="Stok suku cadang">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[10.5px] uppercase text-[var(--text-muted)]">
                    <th className="px-3.5 py-2.5">Nama Suku Cadang</th>
                    <th className="px-3 py-2.5">Lokasi</th>
                    <th className="px-3 py-2.5 text-right">Stok / Min</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3.5 py-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {spareparts.map((sp) => {
                    const low = sp.stock_qty <= sp.min_qty;
                    return (
                      <tr key={sp.id} className="border-b border-[var(--border-hairline)]/60">
                        <td className="px-3.5 py-2.5 font-semibold">{sp.name}</td>
                        <td className="px-3 py-2.5 text-[var(--text-muted)]">{sp.shelf_location}</td>
                        <td className="px-3 py-2.5 text-right font-mono font-bold tabular-nums">
                          {sp.stock_qty} / {sp.min_qty} {sp.unit}
                        </td>
                        <td className="px-3 py-2.5">
                          <StatusBadge variant={low ? "warning" : "healthy"} label={low ? "Menipis" : "Aman"} />
                        </td>
                        <td className="px-3.5 py-2.5 text-right">
                          <div className="inline-flex gap-1">
                            <button
                              type="button"
                              onClick={() => onAdjustSparepart(sp, -1)}
                              aria-label={`Kurangi stok ${sp.name}`}
                              className="rounded border border-[var(--border-hairline)] p-1 hover:bg-[var(--bg-subtle)]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onAdjustSparepart(sp, 1)}
                              aria-label={`Tambah stok ${sp.name}`}
                              className="rounded border border-[var(--border-hairline)] p-1 hover:bg-[var(--bg-subtle)]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Work Order Slide-Over Inspector */}
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 xl:col-span-5 flex flex-col">
          {activeWo ? (
            <div className="flex flex-1 flex-col space-y-3.5">
              <div>
                <div className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                  #{activeWo.wo_code} • {activeWo.location}
                </div>
                <h2 className="text-sm font-bold">{activeWo.title}</h2>
                <p className="text-xs text-[var(--text-muted)]">{activeWo.trigger_note}</p>
              </div>

              {activeWo.qr_checked_in ? (
                <div className="flex items-center justify-between rounded-md border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <span>Check-In QR Lokasi Terverifikasi</span>
                  <span className="font-mono">{activeWo.qr_checkin_time ?? "Terverifikasi"}</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onQrCheckIn(activeWo)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-blue-600/40 bg-blue-600/10 px-3 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-600/20"
                >
                  <QrCode className="h-4 w-4" />
                  <span>Verifikasi Check-In QR Lokasi Sekarang</span>
                </button>
              )}

              <div className="space-y-1.5">
                <div className="text-xs font-bold text-[var(--text-muted)]">
                  Checklist Inspeksi Lapangan (Klik untuk Sinkron Realtime):
                </div>
                {activeWo.checklist.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onToggleStep(activeWo, item.id)}
                    className="flex w-full items-start gap-2.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-left text-xs hover:border-blue-500/50"
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        item.done ? "border-blue-600 bg-blue-600 text-white" : "border-[var(--border-hairline)]"
                      }`}
                    >
                      {item.done ? <Check className="h-3 w-3" /> : null}
                    </span>
                    <span className={item.done ? "line-through text-[var(--text-muted)]" : "font-medium"}>
                      {item.text}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-auto rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3 text-xs">
                <div className="font-semibold">Status Garansi &amp; Vendor</div>
                <div className="mt-0.5 text-[var(--text-secondary)]">{activeWo.warranty_info}</div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function IpamDiscoveryView({
  discovered,
  onActDiscovery,
}: {
  discovered: DiscoveredDevice[];
  onActDiscovery: (d: DiscoveredDevice, status: "added" | "ignored") => Promise<void>;
}) {
  const [selectedIp, setSelectedIp] = useState(14);

  const getIpMeta = (n: number) => {
    if (n === 1) return { tag: "GW", kind: "gw", host: "Gateway Core Router" };
    if (n === 2) return { tag: "SW-1", kind: "gw", host: "Core Switch Cisco 48P" };
    if (n === 4) return { tag: "FW-1", kind: "gw", host: "FortiGate 200F" };
    if (n === 11) return { tag: "DB-1", kind: "used", host: "PostgreSQL Transaksi Utama" };
    if (n === 14) return { tag: "ND-2", kind: "used", host: "Dell PowerEdge R740 (Node-2) • #CBL-042" };
    if (n === 28) return { tag: "DUPL", kind: "conflict", host: "Konflik IP! 2 MAC Berbeda (Shadow-IT)" };
    if (n === 42) return { tag: "NEW", kind: "reserved", host: "Switch Access Lt.4 (Temuan LLDP)" };
    if (n <= 25 && n !== 20 && n !== 21) return { tag: "SRV", kind: "used", host: `Host Produksi 10.10.10.${n}` };
    return { tag: "FREE", kind: "free", host: "Tersedia untuk alokasi baru" };
  };

  const detail = getIpMeta(selectedIp);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight">IPAM Visual Subnet, VLAN &amp; Auto-Discovery SNMPv3/LLDP</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Agen lokal outbound mTLS (AGT-JKT-01) memindai jaringan tanpa membuka port firewall kantor.
          </p>
        </div>
        <StatusBadge variant="healthy" label="Agen AGT-JKT-01 • Outbound mTLS Aktif" />
      </div>

      {/* 3 VLAN Cards */}
      <div className="grid gap-3 md:grid-cols-3">
        {[
          { name: "VLAN 10 — Server Produksi", cidr: "10.10.10.0/24", used: 182, total: 254, pct: 72, active: true },
          { name: "VLAN 20 — IoT Ruang Server", cidr: "10.10.20.0/24", used: 34, total: 254, pct: 13, active: false },
          { name: "VLAN 30 — Workstation Kantor", cidr: "10.10.30.0/23", used: 310, total: 510, pct: 61, active: false },
        ].map((v) => (
          <div
            key={v.cidr}
            className={`rounded-[10px] border p-3.5 ${
              v.active
                ? "border-blue-600 bg-blue-600/5"
                : "border-[var(--border-hairline)] bg-[var(--bg-surface)]"
            }`}
          >
            <div className="flex items-center justify-between text-xs font-bold">
              <span>{v.name}</span>
              <span className="font-mono tabular-nums">{v.pct}%</span>
            </div>
            <div className="mt-1 font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">{v.cidr}</div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--border-hairline)] overflow-hidden">
              <div className="h-full rounded-full bg-blue-600" style={{ width: `${v.pct}%` }} />
            </div>
            <div className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
              {v.used} / {v.total} IP terpakai
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        {/* Visual IP Grid */}
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 xl:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Peta Alokasi IP Visual — 10.10.10.0/24 (.1 – .48)</h2>
            <StatusBadge variant="critical" label="1 Konflik IP (.28)" />
          </div>
          <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5 font-mono">
            {Array.from({ length: 48 }, (_, i) => {
              const num = i + 1;
              const m = getIpMeta(num);
              const sel = selectedIp === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => setSelectedIp(num)}
                  className={`flex h-11 flex-col items-center justify-center rounded-md border text-[11px] font-bold transition-colors ${
                    sel
                      ? "border-blue-700 bg-blue-700 text-white ring-2 ring-blue-400/50"
                      : m.kind === "conflict"
                        ? "border-red-500/60 bg-red-500/15 text-red-700 dark:text-red-300"
                        : m.kind === "gw"
                          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : m.kind === "used"
                            ? "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300"
                            : m.kind === "reserved"
                              ? "border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300"
                              : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-muted)]"
                  }`}
                >
                  <span>.{num}</span>
                  <span className="text-[9px] font-medium opacity-80">{m.tag}</span>
                </button>
              );
            })}
          </div>
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3 text-xs">
            <span className="font-mono font-bold text-blue-600 dark:text-blue-400">10.10.10.{selectedIp}</span> —{" "}
            <span className="font-semibold">{detail.host}</span>
          </div>
        </div>

        {/* Auto-Discovery Queue */}
        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 xl:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-sm font-bold">
              <Radar className="h-4 w-4 text-blue-600" />
              <span>Temuan Auto-Discovery</span>
            </div>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              {discovered.filter((d) => d.status === "pending").length} pending
            </span>
          </div>

          <div className="space-y-2.5">
            {discovered.map((d) => (
              <div
                key={d.id}
                className={`rounded-lg border p-3 text-xs space-y-2 ${
                  d.severity === "critical"
                    ? "border-red-500/40 bg-red-500/10"
                    : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold">{d.name}</div>
                    <div className="font-mono text-[11px] text-[var(--text-muted)]">
                      {d.ip_address} • {d.protocol}
                    </div>
                  </div>
                  <StatusBadge
                    variant={d.status === "added" ? "healthy" : d.severity === "critical" ? "critical" : "info"}
                    label={d.status === "added" ? "Ditambahkan" : d.status === "ignored" ? "Diabaikan" : d.severity === "critical" ? "Kritis" : "Baru"}
                  />
                </div>
                <p className="text-[var(--text-secondary)]">{d.detail}</p>
                {d.status === "pending" ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onActDiscovery(d, "added")}
                      className="rounded-md bg-blue-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-800"
                    >
                      Tambahkan ke Peta
                    </button>
                    <button
                      type="button"
                      onClick={() => onActDiscovery(d, "ignored")}
                      className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] font-semibold hover:bg-[var(--bg-subtle)]"
                    >
                      Abaikan
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
