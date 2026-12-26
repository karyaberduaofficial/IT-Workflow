"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabaseClient, sha384Hex } from "@/lib/supabase";
import type {
  ApprovalItem,
  AuditLog,
  CiNode,
  CiRelation,
  DiscoveredDevice,
  IoTRelay,
  IoTRule,
  Sparepart,
  Tenant,
  Ticket,
  TicketMessage,
  WorkOrder,
} from "@/lib/types";

export interface RealtimeState {
  loading: boolean;
  connected: boolean;
  lastSyncedAt: string;
  error: string | null;
  tenants: Tenant[];
  activeTenantId: string | null;
  ciNodes: CiNode[];
  ciRelations: CiRelation[];
  tickets: Ticket[];
  workOrders: WorkOrder[];
  spareparts: Sparepart[];
  iotRules: IoTRule[];
  iotRelays: IoTRelay[];
  approvals: ApprovalItem[];
  discoveredDevices: DiscoveredDevice[];
  auditLogs: AuditLog[];
}

export function useNusaOpsRealtime() {
  const [state, setState] = useState<RealtimeState>({
    loading: true,
    connected: false,
    lastSyncedAt: "-",
    error: null,
    tenants: [],
    activeTenantId: null,
    ciNodes: [],
    ciRelations: [],
    tickets: [],
    workOrders: [],
    spareparts: [],
    iotRules: [],
    iotRelays: [],
    approvals: [],
    discoveredDevices: [],
    auditLogs: [],
  });

  const fetchAll = useCallback(async () => {
    const sb = getSupabaseClient();
    if (!sb) {
      setState((prev) => ({
        ...prev,
        loading: false,
        connected: false,
        error: "Konfigurasi koneksi cloud belum aktif.",
      }));
      return;
    }

    try {
      const [
        tRes,
        nRes,
        rRes,
        tkRes,
        woRes,
        spRes,
        irRes,
        relRes,
        apRes,
        ddRes,
        alRes,
      ] = await Promise.all([
        sb.from("tenants").select("*").order("created_at", { ascending: true }),
        sb.from("ci_nodes").select("*").order("code", { ascending: true }),
        sb.from("ci_relations").select("*"),
        sb.from("tickets").select("*").order("created_at", { ascending: false }),
        sb.from("work_orders").select("*").order("wo_code", { ascending: true }),
        sb.from("spareparts").select("*").order("name", { ascending: true }),
        sb.from("iot_rules").select("*").order("created_at", { ascending: true }),
        sb.from("iot_relays").select("*").order("device_code", { ascending: true }),
        sb.from("approvals").select("*").order("created_at", { ascending: false }),
        sb.from("discovered_devices").select("*").order("created_at", { ascending: false }),
        sb.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(30),
      ]);

      const tenants = (tRes.data ?? []) as Tenant[];
      const mainTenant = tenants.find((t) => t.code === "jkt-hq") ?? tenants[0] ?? null;

      setState((prev) => ({
        ...prev,
        loading: false,
        error: null,
        lastSyncedAt: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
        tenants,
        activeTenantId: prev.activeTenantId ?? mainTenant?.id ?? null,
        ciNodes: (nRes.data ?? []) as CiNode[],
        ciRelations: (rRes.data ?? []) as CiRelation[],
        tickets: (tkRes.data ?? []) as Ticket[],
        workOrders: (woRes.data ?? []) as WorkOrder[],
        spareparts: (spRes.data ?? []) as Sparepart[],
        iotRules: (irRes.data ?? []) as IoTRule[],
        iotRelays: (relRes.data ?? []) as IoTRelay[],
        approvals: (apRes.data ?? []) as ApprovalItem[],
        discoveredDevices: (ddRes.data ?? []) as DiscoveredDevice[],
        auditLogs: (alRes.data ?? []) as AuditLog[],
      }));
    } catch {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: "Gagal sinkronisasi data realtime. Silakan coba lagi.",
      }));
    }
  }, []);

  useEffect(() => {
    fetchAll();
    const sb = getSupabaseClient();
    if (!sb) return;

    const channel = sb
      .channel("nusaops-realtime-hub")
      .on("postgres_changes", { event: "*", schema: "public" }, () => {
        fetchAll();
      })
      .subscribe((status) => {
        setState((prev) => ({
          ...prev,
          connected: status === "SUBSCRIBED",
        }));
      });

    return () => {
      sb.removeChannel(channel);
    };
  }, [fetchAll]);

  const recordAudit = useCallback(
    async (actorName: string, actorRole: string, action: string, resourceRef: string) => {
      const sb = getSupabaseClient();
      const tenantId = state.activeTenantId ?? state.tenants[0]?.id;
      if (!sb || !tenantId) return;
      const prevHash = state.auditLogs[0]?.entry_hash ?? "0000000000000000";
      const entryHash = await sha384Hex(`${prevHash}|${tenantId}|${actorName}|${action}|${resourceRef}|${Date.now()}`);
      await sb.from("audit_logs").insert({
        tenant_id: tenantId,
        actor_name: actorName,
        actor_role: actorRole,
        action,
        resource_ref: resourceRef,
        source_channel: "Web Console",
        prev_hash: prevHash,
        entry_hash: entryHash,
      });
    },
    [state.activeTenantId, state.auditLogs, state.tenants]
  );

  const createTicket = useCallback(
    async (input: {
      subject: string;
      description: string;
      category: string;
      reporterName: string;
      ciCode?: string;
      ciName?: string;
      priority: Ticket["priority"];
    }) => {
      const sb = getSupabaseClient();
      const tenantId = state.activeTenantId ?? state.tenants[0]?.id;
      if (!sb || !tenantId) return null;
      const code = `INC-${Math.floor(2050 + Math.random() * 890)}`;
      const nowStr = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
      const { data, error } = await sb
        .from("tickets")
        .insert({
          tenant_id: tenantId,
          ticket_code: code,
          subject: input.subject,
          description: input.description,
          category: input.category,
          reporter_name: input.reporterName,
          reporter_dept: "Operasional",
          assignee_name: "Budi Santoso (IT)",
          ci_code: input.ciCode ?? "AST-LPT-089",
          ci_name: input.ciName ?? "Perangkat Kerja Karyawan",
          priority: input.priority,
          status: "open",
          sla_remaining: input.priority === "critical" ? "15 mnt" : "1 jam 30 mnt",
          kb_suggestion: "Periksa konektivitas port/DNS lokal lalu lakukan sinkronisasi ulang profil.",
          messages: [
            { sender: input.reporterName, role: "Client", time: nowStr, text: input.description || input.subject },
          ],
        })
        .select()
        .single();
      if (!error && data) {
        await recordAudit(input.reporterName, "Client / IT", "CREATE_TICKET", `${code} (${input.subject})`);
        await fetchAll();
        return data as Ticket;
      }
      return null;
    },
    [fetchAll, recordAudit, state.activeTenantId, state.tenants]
  );

  const replyTicket = useCallback(
    async (ticket: Ticket, text: string, sender: string, roleLabel: string, internal: boolean) => {
      const sb = getSupabaseClient();
      if (!sb || !text.trim()) return;
      const nowStr = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
      const nextMessages: TicketMessage[] = [
        ...(ticket.messages ?? []),
        { sender, role: roleLabel, time: nowStr, text: text.trim(), internal },
      ];
      await sb
        .from("tickets")
        .update({
          messages: nextMessages,
          status: ticket.status === "open" ? "in_progress" : ticket.status,
          updated_at: new Date().toISOString(),
        })
        .eq("id", ticket.id);
      await recordAudit(sender, roleLabel, internal ? "ADD_INTERNAL_NOTE" : "REPLY_TICKET", ticket.ticket_code);
      await fetchAll();
    },
    [fetchAll, recordAudit]
  );

  const updateTicketStatus = useCallback(
    async (ticket: Ticket, status: Ticket["status"], actor: string) => {
      const sb = getSupabaseClient();
      if (!sb) return;
      const sla =
        status === "resolved" ? "Selesai" : status === "waiting_user" ? "SLA Pause" : ticket.sla_remaining;
      await sb
        .from("tickets")
        .update({ status, sla_remaining: sla, updated_at: new Date().toISOString() })
        .eq("id", ticket.id);
      await recordAudit(actor, "IT Support", `TICKET_STATUS_${status.toUpperCase()}`, ticket.ticket_code);
      await fetchAll();
    },
    [fetchAll, recordAudit]
  );

  const toggleWorkOrderStep = useCallback(
    async (wo: WorkOrder, stepId: number, actor: string) => {
      const sb = getSupabaseClient();
      if (!sb) return;
      const nextList = wo.checklist.map((item) =>
        item.id === stepId ? { ...item, done: !item.done } : item
      );
      const allDone = nextList.every((i) => i.done);
      await sb
        .from("work_orders")
        .update({
          checklist: nextList,
          status: allDone ? "completed" : "in_progress",
          updated_at: new Date().toISOString(),
        })
        .eq("id", wo.id);
      await recordAudit(actor, "Teknisi Perawatan", "UPDATE_WO_CHECKLIST", `${wo.wo_code} #${stepId}`);
      await fetchAll();
    },
    [fetchAll, recordAudit]
  );

  const qrCheckInWorkOrder = useCallback(
    async (wo: WorkOrder, actor: string) => {
      const sb = getSupabaseClient();
      if (!sb) return;
      const nowStr = `${new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB`;
      await sb
        .from("work_orders")
        .update({
          qr_checked_in: true,
          qr_checkin_time: nowStr,
          status: wo.status === "scheduled" || wo.status === "overdue" ? "in_progress" : wo.status,
          updated_at: new Date().toISOString(),
        })
        .eq("id", wo.id);
      await recordAudit(actor, "Teknisi Perawatan", "QR_CHECKIN_WORK_ORDER", `${wo.wo_code} (${wo.location})`);
      await fetchAll();
    },
    [fetchAll, recordAudit]
  );

  const adjustSparepart = useCallback(
    async (sp: Sparepart, delta: number, actor: string) => {
      const sb = getSupabaseClient();
      if (!sb) return;
      const nextQty = Math.max(0, sp.stock_qty + delta);
      await sb
        .from("spareparts")
        .update({ stock_qty: nextQty, updated_at: new Date().toISOString() })
        .eq("id", sp.id);
      await recordAudit(actor, "Teknisi Perawatan", delta > 0 ? "RESTOCK_SPAREPART" : "USE_SPAREPART", `${sp.name} (${nextQty})`);
      await fetchAll();
    },
    [fetchAll, recordAudit]
  );

  const toggleIoTRule = useCallback(
    async (rule: IoTRule, actor: string) => {
      const sb = getSupabaseClient();
      if (!sb) return;
      await sb
        .from("iot_rules")
        .update({ is_active: !rule.is_active, updated_at: new Date().toISOString() })
        .eq("id", rule.id);
      await recordAudit(actor, "SysAdmin / DevOps", rule.is_active ? "DISABLE_IOT_RULE" : "ENABLE_IOT_RULE", rule.name);
      await fetchAll();
    },
    [fetchAll, recordAudit]
  );

  const toggleIoTRelay = useCallback(
    async (relay: IoTRelay, actor: string, reason: string) => {
      const sb = getSupabaseClient();
      if (!sb) return;
      const nextOn = !relay.is_on;
      const nextTemp = nextOn ? Math.max(23.2, Number((relay.temp_c - 4.2).toFixed(1))) : Number((relay.temp_c + 2.8).toFixed(1));
      const nextSeq = relay.seq_counter + 1;
      await sb
        .from("iot_relays")
        .update({
          is_on: nextOn,
          temp_c: nextTemp,
          seq_counter: nextSeq,
          updated_at: new Date().toISOString(),
        })
        .eq("id", relay.id);
      await recordAudit(
        actor,
        "SysAdmin (Step-Up 2FA)",
        nextOn ? "IOT_RELAY_ON" : "IOT_RELAY_OFF",
        `${relay.device_code} Seq #${nextSeq} • ${reason}`
      );
      await fetchAll();
    },
    [fetchAll, recordAudit]
  );

  const simulateThermalSpike = useCallback(
    async (relay: IoTRelay, actor: string) => {
      const sb = getSupabaseClient();
      if (!sb) return;
      const spiked = relay.temp_c >= 31 ? 24.4 : 34.6;
      await sb
        .from("iot_relays")
        .update({ temp_c: spiked, updated_at: new Date().toISOString() })
        .eq("id", relay.id);
      await sb
        .from("ci_nodes")
        .update({
          status: spiked >= 31 ? "warning" : "healthy",
          metric_value: `${spiked.toFixed(1)}°C • ${relay.power_kw} kW`,
          updated_at: new Date().toISOString(),
        })
        .eq("code", "IOT-RCKB-01");
      await recordAudit(actor, "IoT Simulator", "IOT_TELEMETRY_UPDATE", `Rack B ${spiked.toFixed(1)}°C`);
      await fetchAll();
    },
    [fetchAll, recordAudit]
  );

  const decideApproval = useCallback(
    async (item: ApprovalItem, decision: "approved" | "rejected", actor: string) => {
      const sb = getSupabaseClient();
      if (!sb) return;
      await sb
        .from("approvals")
        .update({ status: decision, decided_by: actor })
        .eq("id", item.id);
      await recordAudit(actor, "IT Manager", `APPROVAL_${decision.toUpperCase()}`, item.title);
      await fetchAll();
    },
    [fetchAll, recordAudit]
  );

  const actOnDiscovery = useCallback(
    async (device: DiscoveredDevice, status: "added" | "ignored", actor: string) => {
      const sb = getSupabaseClient();
      if (!sb) return;
      await sb.from("discovered_devices").update({ status }).eq("id", device.id);
      await recordAudit(actor, "SysAdmin & Jaringan", `DISCOVERY_${status.toUpperCase()}`, `${device.name} (${device.ip_address})`);
      await fetchAll();
    },
    [fetchAll, recordAudit]
  );

  const setActiveTenant = useCallback((tenantId: string) => {
    setState((prev) => ({ ...prev, activeTenantId: tenantId }));
  }, []);

  return {
    state,
    refresh: fetchAll,
    recordAudit,
    createTicket,
    replyTicket,
    updateTicketStatus,
    toggleWorkOrderStep,
    qrCheckInWorkOrder,
    adjustSparepart,
    toggleIoTRule,
    toggleIoTRelay,
    simulateThermalSpike,
    decideApproval,
    actOnDiscovery,
    setActiveTenant,
  };
}
