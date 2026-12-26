"use client";

import { use, useMemo } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, Cable, ShieldCheck } from "lucide-react";
import { useNusaOpsRealtime } from "@/hooks/useNusaOpsRealtime";
import { computeBlastRadius } from "@/lib/blastRadius";
import { StatusBadge } from "@/components/StatusBadge";

export default function QrInspectorPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const rt = useNusaOpsRealtime();
  const normalized = decodeURIComponent(code).toUpperCase();

  const node = useMemo(
    () => rt.state.ciNodes.find((n) => n.code.toUpperCase() === normalized) ?? rt.state.ciNodes[0] ?? null,
    [normalized, rt.state.ciNodes]
  );

  const blast = useMemo(
    () => computeBlastRadius(node?.id ?? null, rt.state.ciNodes, rt.state.ciRelations),
    [node, rt.state.ciNodes, rt.state.ciRelations]
  );

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] p-4 sm:p-8 text-[var(--text-primary)]">
      <div className="mx-auto max-w-xl space-y-4">
        <Link
          href="/app"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" /> Buka Workspace Penuh
        </Link>

        <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-blue-600">
                <Cable className="h-3.5 w-3.5" /> QR SCANNER RESULT • {normalized}
              </div>
              <h1 className="mt-1 text-base font-bold">{node?.name ?? "Memuat data objek..."}</h1>
              <p className="text-xs text-[var(--text-muted)]">
                Lokasi: {node?.location ?? "-"} {node?.rack_u ? `• ${node.rack_u}` : ""}
              </p>
            </div>
            {node ? <StatusBadge variant={node.status} label={node.status.toUpperCase()} /> : null}
          </div>

          {blast.impactedApps.length > 0 ? (
            <div className="rounded-lg border border-red-500/45 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-300">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>JANGAN CABUT! {blast.impactedApps.length} Aplikasi Kritis Terdampak (~{blast.estimatedUsers} User)</span>
              </div>
              <div className="mt-2 space-y-1">
                {blast.impactedNodes.map((n) => (
                  <div key={n.id} className="font-mono text-[11px]">
                    • [{n.layer_type.toUpperCase()}] {n.name}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              <span>Tidak ada aplikasi kritis terdampak langsung pada objek ini.</span>
            </div>
          )}

          <Link
            href="/app"
            className="block w-full rounded-md bg-blue-700 py-2 text-center text-xs font-semibold text-white hover:bg-blue-800"
          >
            Buka Peta Topologi &amp; Work Order
          </Link>
        </div>
      </div>
    </div>
  );
}
