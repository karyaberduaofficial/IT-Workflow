"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { AppShell, type ToastItem } from "@/components/AppShell";
import { StepUpDialog, type StepUpRequest } from "@/components/StepUpDialog";
import { ClientPortalView, HelpdeskCockpitView } from "@/components/views/HelpdeskClientView";
import { RackCableView, TopologyView } from "@/components/views/TopologyRackView";
import { IoTAutomationView, ObservabilityView } from "@/components/views/ObservabilityIoTView";
import { IpamDiscoveryView, MaintenanceView } from "@/components/views/MaintenanceIpamView";
import {
  ExecutiveFinOpsView,
  GovernanceView,
  MspPortfolioView,
  PersonalHomelabView,
} from "@/components/views/ExecutiveMspGovView";
import { GoogleWorkspaceHubView, OpsAdvancedV3View } from "@/components/views/GoogleAndOpsV3View";
import { useNusaOpsRealtime } from "@/hooks/useNusaOpsRealtime";
import { loadSession } from "@/lib/nusaops-v3-data";
import { ROLES, type NavSection, type UserRole } from "@/lib/types";

function WorkspaceInner() {
  const params = useSearchParams();
  const initialRoleParam = params.get("role") as UserRole | null;
  const validInitialRole = ROLES.some((r) => r.id === initialRoleParam) ? initialRoleParam! : "sysadmin";

  const [role, setRole] = useState<UserRole>(validInitialRole);
  const [originRole, setOriginRole] = useState<UserRole | null>(null);
  const [section, setSection] = useState<NavSection>(
    ROLES.find((r) => r.id === validInitialRole)?.defaultSection ?? "topology"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [stepUp, setStepUp] = useState<StepUpRequest | null>(null);
  const [toast, setToast] = useState<ToastItem | null>(null);
  const [googleEmail, setGoogleEmail] = useState("karyaberdua.official@gmail.com");

  const rt = useNusaOpsRealtime();
  const roleMeta = ROLES.find((r) => r.id === role) ?? ROLES[0];

  useEffect(() => {
    const sess = loadSession();
    if (sess?.email) setGoogleEmail(sess.email);
  }, []);

  const notify = (message: string, undoLabel?: string, onUndo?: () => void) => {
    setToast({ id: String(Date.now()), message, undoLabel, onUndo });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const handleRoleChange = (nextRole: UserRole) => {
    setOriginRole(null);
    setRole(nextRole);
    const meta = ROLES.find((r) => r.id === nextRole);
    if (meta) setSection(meta.defaultSection);
  };

  const handlePreviewRole = (targetRole: UserRole) => {
    setOriginRole(role);
    setRole(targetRole);
    const meta = ROLES.find((r) => r.id === targetRole);
    if (meta) setSection(meta.defaultSection);
    notify(`Mode Pratinjau Role aktif: ${meta?.label ?? targetRole}`);
  };

  return (
    <>
      <AppShell
        role={role}
        onRoleChange={handleRoleChange}
        section={section}
        onSectionChange={setSection}
        tenants={rt.state.tenants}
        activeTenantId={rt.state.activeTenantId}
        onTenantChange={(id) => {
          rt.setActiveTenant(id);
          const t = rt.state.tenants.find((x) => x.id === id);
          if (t) notify(`Beralih ke Workspace: ${t.name} (Isolasi RLS Aktif)`);
        }}
        connected={rt.state.connected}
        lastSyncedAt={rt.state.lastSyncedAt}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        toast={toast}
        onDismissToast={() => setToast(null)}
        previewBanner={
          originRole
            ? `Mode Pratinjau Role: Anda sedang melihat tampilan sebagai "${roleMeta.label}"`
            : null
        }
        onExitPreview={
          originRole
            ? () => {
                const back = originRole;
                setOriginRole(null);
                setRole(back);
                setSection("governance");
              }
            : undefined
        }
      >
        {rt.state.loading ? (
          <div className="space-y-4">
            <div className="h-8 w-72 rounded-md skeleton-shimmer" />
            <div className="grid gap-3 sm:grid-cols-4">
              {[1, 2, 3, 4].map((k) => (
                <div key={k} className="h-24 rounded-[10px] skeleton-shimmer" />
              ))}
            </div>
            <div className="h-80 rounded-[10px] skeleton-shimmer" />
          </div>
        ) : rt.state.error ? (
          <div className="rounded-[10px] border border-red-500/40 bg-red-500/10 p-5 text-xs space-y-3">
            <div className="flex items-center gap-2 font-bold text-red-700 dark:text-red-300">
              <AlertTriangle className="h-4 w-4" />
              <span>{rt.state.error}</span>
            </div>
            <button
              type="button"
              onClick={() => rt.refresh()}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3 py-1.5 font-semibold text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Coba Sinkron Ulang
            </button>
          </div>
        ) : (
          <>
            {section === "topology" ? (
              <TopologyView
                nodes={rt.state.ciNodes}
                relations={rt.state.ciRelations}
                relays={rt.state.iotRelays}
                onRequestStepUp={setStepUp}
                onToggleRelay={async (relay, reason) => {
                  await rt.toggleIoTRelay(relay, roleMeta.personaName, reason);
                  notify(`Status ${relay.device_code} diperbarui & tersinkron ke Mobile App`);
                }}
                onOpenRack={() => setSection("racks")}
              />
            ) : null}

            {section === "racks" ? (
              <RackCableView
                nodes={rt.state.ciNodes}
                relays={rt.state.iotRelays}
                onJumpTopology={() => setSection("topology")}
              />
            ) : null}

            {section === "observability" ? (
              <ObservabilityView
                nodes={rt.state.ciNodes}
                relays={rt.state.iotRelays}
                onCreateIncident={async (subject) => {
                  const tk = await rt.createTicket({
                    subject,
                    description: "Dibuat langsung dari Synchronized Observability Workbench.",
                    category: "Server & IoT",
                    reporterName: roleMeta.personaName,
                    priority: "critical",
                  });
                  if (tk) notify(`Tiket #${tk.ticket_code} dibuat & dikirim realtime ke Helpdesk & Mobile`);
                }}
              />
            ) : null}

            {section === "iot" ? (
              <IoTAutomationView
                rules={rt.state.iotRules}
                relays={rt.state.iotRelays}
                onToggleRule={async (rule) => {
                  await rt.toggleIoTRule(rule, roleMeta.personaName);
                  notify(`Aturan "${rule.name}" ${rule.is_active ? "dinonaktifkan" : "diaktifkan"}`, "Urungkan", () => {
                    rt.toggleIoTRule({ ...rule, is_active: !rule.is_active }, roleMeta.personaName);
                  });
                }}
                onToggleRelay={async (relay, reason) => {
                  await rt.toggleIoTRelay(relay, roleMeta.personaName, reason);
                  notify(`Perintah Step-Up 2FA dieksekusi pada ${relay.device_code} (Sinkron Realtime)`);
                }}
                onSimulateSpike={async (relay) => {
                  await rt.simulateThermalSpike(relay, roleMeta.personaName);
                  notify("Telemetri suhu IoT diperbarui — cek perubahan realtime di Web & Aplikasi Mobile!");
                }}
                onRequestStepUp={setStepUp}
              />
            ) : null}

            {section === "client_portal" ? (
              <ClientPortalView
                tickets={rt.state.tickets}
                onCreateTicket={async (input) => {
                  const tk = await rt.createTicket(input);
                  if (tk) notify(`Laporan #${tk.ticket_code} terkirim realtime ke Helpdesk & HP Teknisi`);
                  return tk;
                }}
                onReplyTicket={async (tk, text, internal) => {
                  await rt.replyTicket(tk, text, roleMeta.personaName, "Client", internal);
                  notify(`Pesan terkirim di #${tk.ticket_code}`);
                }}
              />
            ) : null}

            {section === "helpdesk" ? (
              <HelpdeskCockpitView
                tickets={rt.state.tickets}
                searchQuery={searchQuery}
                onReplyTicket={async (tk, text, internal) => {
                  await rt.replyTicket(tk, text, roleMeta.personaName, roleMeta.shortLabel, internal);
                  notify(internal ? `Catatan internal ditambahkan di #${tk.ticket_code}` : `Balasan terkirim di #${tk.ticket_code}`);
                }}
                onUpdateStatus={async (tk, st) => {
                  const prevStatus = tk.status;
                  await rt.updateTicketStatus(tk, st, roleMeta.personaName);
                  notify(`Status #${tk.ticket_code} diperbarui`, "Urungkan", () => {
                    rt.updateTicketStatus(tk, prevStatus, roleMeta.personaName);
                  });
                }}
                onCreateTicket={async (input) => {
                  const tk = await rt.createTicket(input);
                  if (tk) notify(`Tiket #${tk.ticket_code} berhasil dibuat (Realtime Sync)`);
                  return tk;
                }}
              />
            ) : null}

            {section === "maintenance" ? (
              <MaintenanceView
                workOrders={rt.state.workOrders}
                spareparts={rt.state.spareparts}
                onToggleStep={async (wo, stepId) => {
                  await rt.toggleWorkOrderStep(wo, stepId, roleMeta.personaName);
                  notify(`Checklist #${wo.wo_code} diperbarui (Sinkron ke Mobile)`);
                }}
                onQrCheckIn={async (wo) => {
                  await rt.qrCheckInWorkOrder(wo, roleMeta.personaName);
                  notify(`Check-In QR lokasi #${wo.wo_code} terverifikasi`);
                }}
                onAdjustSparepart={async (sp, delta) => {
                  await rt.adjustSparepart(sp, delta, roleMeta.personaName);
                  notify(`Stok ${sp.name} diperbarui realtime`);
                }}
              />
            ) : null}

            {section === "ipam" ? (
              <IpamDiscoveryView
                discovered={rt.state.discoveredDevices}
                onActDiscovery={async (d, st) => {
                  await rt.actOnDiscovery(d, st, roleMeta.personaName);
                  notify(`${d.name} ditandai "${st === "added" ? "Ditambahkan ke Peta" : "Diabaikan"}"`);
                }}
              />
            ) : null}

            {section === "executive" ? (
              <ExecutiveFinOpsView
                approvals={rt.state.approvals}
                relays={rt.state.iotRelays}
                onDecideApproval={async (item, decision) => {
                  await rt.decideApproval(item, decision, roleMeta.personaName);
                  notify(`Pengajuan "${item.title}" ${decision === "approved" ? "disetujui" : "ditolak"}`);
                }}
              />
            ) : null}

            {section === "msp" ? (
              <MspPortfolioView
                tenants={rt.state.tenants}
                activeTenantId={rt.state.activeTenantId}
                onSelectTenant={(id) => {
                  rt.setActiveTenant(id);
                  const t = rt.state.tenants.find((x) => x.id === id);
                  if (t) notify(`Konteks MSP dialihkan ke ${t.name} (Audit SHA-384 tercatat)`);
                  setSection("topology");
                }}
              />
            ) : null}

            {section === "personal" ? (
              <PersonalHomelabView nodes={rt.state.ciNodes} relays={rt.state.iotRelays} />
            ) : null}

            {section === "google_hub" ? (
              <GoogleWorkspaceHubView
                actorName={roleMeta.personaName}
                googleEmail={googleEmail}
                onNotify={(m) => notify(m)}
              />
            ) : null}

            {section === "ops_advanced" ? (
              <OpsAdvancedV3View onNotify={(m) => notify(m)} />
            ) : null}

            {section === "governance" ? (
              <GovernanceView
                auditLogs={rt.state.auditLogs}
                onPreviewRole={handlePreviewRole}
                onRequestStepUp={setStepUp}
                onRecordAudit={async (action, ref) => {
                  await rt.recordAudit(roleMeta.personaName, roleMeta.label, action, ref);
                  await rt.refresh();
                  notify("Tindakan keamanan dicatat pada Audit Log SHA-384");
                }}
              />
            ) : null}
          </>
        )}
      </AppShell>

      <StepUpDialog request={stepUp} onClose={() => setStepUp(null)} />
    </>
  );
}

export default function AppWorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] p-6">
          <div className="h-10 w-64 rounded-md skeleton-shimmer" />
        </div>
      }
    >
      <WorkspaceInner />
    </Suspense>
  );
}
