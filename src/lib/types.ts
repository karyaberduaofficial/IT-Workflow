export type LayerType = "iot" | "cable" | "hardware" | "server" | "database" | "software";
export type HealthStatus = "healthy" | "warning" | "critical" | "offline";

export type UserRole =
  | "sysadmin"
  | "helpdesk"
  | "devops"
  | "maintenance"
  | "executive"
  | "client"
  | "personal"
  | "msp";

export type NavSection =
  | "overview"
  | "topology"
  | "racks"
  | "observability"
  | "iot"
  | "helpdesk"
  | "client_portal"
  | "maintenance"
  | "ipam"
  | "google_hub"
  | "ops_advanced"
  | "executive"
  | "msp"
  | "personal"
  | "governance";

export interface Tenant {
  id: string;
  code: string;
  name: string;
  city: string;
  plan_tier: string;
  asset_count: number;
  agent_count: number;
  iot_count: number;
  health_score: number;
  sla_pct: number;
  backup_status: string;
  critical_incidents: number;
  rls_enabled: boolean;
}

export interface CiNode {
  id: string;
  tenant_id: string;
  code: string;
  layer_type: LayerType;
  name: string;
  status: HealthStatus;
  location: string;
  rack_u: string | null;
  ip_address: string | null;
  qr_token: string;
  metric_label: string | null;
  metric_value: string | null;
  attributes: Record<string, unknown>;
  updated_at: string;
}

export interface CiRelation {
  id: string;
  tenant_id: string;
  source_ci_id: string;
  target_ci_id: string;
  relation_type: "CONNECTED_VIA" | "HOSTED_ON" | "DEPENDS_ON" | "MONITORED_BY";
  port_label: string | null;
}

export interface TicketMessage {
  sender: string;
  role: string;
  time: string;
  text: string;
  internal?: boolean;
}

export interface Ticket {
  id: string;
  tenant_id: string;
  ticket_code: string;
  subject: string;
  description: string;
  category: string;
  reporter_name: string;
  reporter_dept: string;
  assignee_name: string;
  ci_code: string | null;
  ci_name: string | null;
  priority: "low" | "medium" | "high" | "critical";
  status: "open" | "in_progress" | "waiting_user" | "resolved";
  sla_remaining: string;
  kb_suggestion: string | null;
  messages: TicketMessage[];
  created_at: string;
  updated_at: string;
}

export interface WorkOrderItem {
  id: number;
  text: string;
  done: boolean;
}

export interface WorkOrder {
  id: string;
  tenant_id: string;
  wo_code: string;
  title: string;
  trigger_note: string;
  technician: string;
  location: string;
  status: "scheduled" | "in_progress" | "overdue" | "completed";
  qr_checked_in: boolean;
  qr_checkin_time: string | null;
  warranty_info: string;
  checklist: WorkOrderItem[];
  updated_at: string;
}

export interface Sparepart {
  id: string;
  tenant_id: string;
  name: string;
  shelf_location: string;
  stock_qty: number;
  min_qty: number;
  unit: string;
}

export interface IoTRule {
  id: string;
  tenant_id: string;
  name: string;
  condition_text: string;
  action_text: string;
  hysteresis_note: string;
  requires_stepup: boolean;
  is_active: boolean;
}

export interface IoTRelay {
  id: string;
  tenant_id: string;
  device_code: string;
  name: string;
  location: string;
  is_on: boolean;
  power_kw: number;
  temp_c: number;
  humidity_pct: number;
  door_locked: boolean;
  seq_counter: number;
  updated_at: string;
}

export interface ApprovalItem {
  id: string;
  tenant_id: string;
  title: string;
  requester: string;
  category: string;
  impact_note: string;
  cost_idr: number;
  status: "pending" | "approved" | "rejected";
  decided_by: string | null;
  created_at: string;
}

export interface DiscoveredDevice {
  id: string;
  tenant_id: string;
  name: string;
  ip_address: string;
  mac_address: string;
  protocol: string;
  detail: string;
  severity: "info" | "warning" | "critical";
  status: "pending" | "added" | "ignored";
}

export interface AuditLog {
  id: string;
  tenant_id: string;
  actor_name: string;
  actor_role: string;
  action: string;
  resource_ref: string;
  source_channel: string;
  prev_hash: string;
  entry_hash: string;
  created_at: string;
}

export interface RoleMeta {
  id: UserRole;
  label: string;
  shortLabel: string;
  personaName: string;
  defaultSection: NavSection;
  allowedSections: NavSection[];
  scopeSites: string[];
  requires2FA: boolean;
}

export const ROLES: RoleMeta[] = [
  {
    id: "sysadmin",
    label: "SysAdmin & Jaringan",
    shortLabel: "SysAdmin",
    personaName: "Dimas Pratama",
    defaultSection: "topology",
    allowedSections: ["topology", "racks", "ipam", "observability", "iot", "helpdesk", "maintenance", "google_hub", "ops_advanced", "governance"],
    scopeSites: ["Kantor Pusat Jakarta", "Data Center Bekasi"],
    requires2FA: true,
  },
  {
    id: "devops",
    label: "Developer & DevOps",
    shortLabel: "DevOps",
    personaName: "Rizal Pratama",
    defaultSection: "observability",
    allowedSections: ["observability", "topology", "iot", "helpdesk", "maintenance", "google_hub", "ops_advanced", "governance"],
    scopeSites: ["Cluster Produksi JKT", "Staging"],
    requires2FA: true,
  },
  {
    id: "helpdesk",
    label: "IT Support / Helpdesk",
    shortLabel: "IT Support",
    personaName: "Budi Santoso",
    defaultSection: "helpdesk",
    allowedSections: ["helpdesk", "client_portal", "racks", "maintenance", "google_hub", "ops_advanced", "governance"],
    scopeSites: ["Kantor Pusat Jakarta"],
    requires2FA: false,
  },
  {
    id: "maintenance",
    label: "Teknisi Perawatan",
    shortLabel: "Perawatan",
    personaName: "Andi Wijaya",
    defaultSection: "maintenance",
    allowedSections: ["maintenance", "racks", "iot", "helpdesk", "google_hub", "ops_advanced", "governance"],
    scopeSites: ["Rack A & Rack B", "Gudang Sparepart"],
    requires2FA: false,
  },
  {
    id: "executive",
    label: "Manajemen / CTO / FinOps",
    shortLabel: "Manajemen",
    personaName: "Anindya Putra",
    defaultSection: "executive",
    allowedSections: ["executive", "observability", "topology", "msp", "google_hub", "ops_advanced", "governance"],
    scopeSites: ["Seluruh Cabang"],
    requires2FA: true,
  },
  {
    id: "client",
    label: "Pelanggan / Client Non-IT",
    shortLabel: "Pelanggan",
    personaName: "Rina Putri (Finance)",
    defaultSection: "client_portal",
    allowedSections: ["client_portal", "google_hub"],
    scopeSites: ["Lantai 3 Finance"],
    requires2FA: false,
  },
  {
    id: "personal",
    label: "Individu / Homelab",
    shortLabel: "Individu",
    personaName: "Adam (Solo Workspace)",
    defaultSection: "personal",
    allowedSections: ["personal", "topology", "observability", "iot", "google_hub", "governance"],
    scopeSites: ["Homelab & VPS Pribadi"],
    requires2FA: false,
  },
  {
    id: "msp",
    label: "Super Admin / MSP Multi-Client",
    shortLabel: "MSP",
    personaName: "Karya Berdua NOC",
    defaultSection: "msp",
    allowedSections: ["msp", "executive", "topology", "racks", "observability", "iot", "helpdesk", "maintenance", "ipam", "google_hub", "ops_advanced", "governance"],
    scopeSites: ["12 Perusahaan Klien"],
    requires2FA: true,
  },
];
