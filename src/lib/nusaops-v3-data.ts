import type { UserRole } from "./types";

export interface DemoAccount {
  num: number;
  roleId: UserRole;
  title: string;
  email: string;
  password: string;
  persona: string;
  summary: string;
  accessGroup: "customer" | "internal";
  defaultRoute: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    num: 1,
    roleId: "sysadmin",
    title: "SysAdmin & Jaringan",
    email: "sysadmin@nusaops.demo",
    password: "Demo#SysAdmin2026",
    persona: "Dimas Pratama",
    summary: "Peta 6 Lapisan, Blast Radius, Rack 42U, IPAM & IoT",
    accessGroup: "internal",
    defaultRoute: "/app?role=sysadmin",
  },
  {
    num: 2,
    roleId: "client",
    title: "Pelanggan / Client",
    email: "pelanggan@nusaops.demo",
    password: "Demo#Client2026",
    persona: "Rina Putri (Finance)",
    summary: "Katalog Layanan, Booking Meet, Tiket Stepper & Aset",
    accessGroup: "customer",
    defaultRoute: "/app?role=client",
  },
  {
    num: 3,
    roleId: "helpdesk",
    title: "IT Support / Helpdesk",
    email: "helpdesk@nusaops.demo",
    password: "Demo#Support2026",
    persona: "Budi Santoso",
    summary: "Service Desk SLA, Slide-Over Aset & Saran AI KB",
    accessGroup: "internal",
    defaultRoute: "/app?role=helpdesk",
  },
  {
    num: 4,
    roleId: "devops",
    title: "Developer & DevOps",
    email: "devops@nusaops.demo",
    password: "Demo#DevOps2026",
    persona: "Rizal Pratama",
    summary: "Observability Crosshair, Backup DB & Kalender Rilis",
    accessGroup: "internal",
    defaultRoute: "/app?role=devops",
  },
  {
    num: 5,
    roleId: "maintenance",
    title: "Teknisi Perawatan",
    email: "teknisi@nusaops.demo",
    password: "Demo#Maint2026",
    persona: "Andi Wijaya",
    summary: "Work Order QR, Foto Lapangan, Keep & Sparepart",
    accessGroup: "internal",
    defaultRoute: "/app?role=maintenance",
  },
  {
    num: 6,
    roleId: "executive",
    title: "Manajemen / CTO",
    email: "manager@nusaops.demo",
    password: "Demo#Exec2026",
    persona: "Anindya Putra",
    summary: "FinOps Listrik IoT, Approval 1-Klik & Google Slides",
    accessGroup: "internal",
    defaultRoute: "/app?role=executive",
  },
  {
    num: 7,
    roleId: "personal",
    title: "Individu / Homelab",
    email: "solo@nusaops.demo",
    password: "Demo#Solo2026",
    persona: "Adam (Solo Workspace)",
    summary: "Mode Solo Gratis: VPS, Docker, Sensor Lab & SSL",
    accessGroup: "internal",
    defaultRoute: "/app?role=personal",
  },
  {
    num: 8,
    roleId: "msp",
    title: "Super Admin MSP",
    email: "msp@nusaops.demo",
    password: "Demo#MSP2026",
    persona: "Karya Berdua NOC",
    summary: "Portfolio 12 Perusahaan Klien + Audit SHA-384",
    accessGroup: "internal",
    defaultRoute: "/app?role=msp",
  },
];

export interface ManagedService {
  id: string;
  code: string;
  category: "IoT & DCIM" | "Helpdesk & Cloud" | "Audit & Google";
  title: string;
  shortDesc: string;
  priceLabel: string;
  priceMonthlyIdr: number;
  sla: string;
  responseTime: string;
  rating: string;
  clientsCount: string;
  protocols: string[];
  googleOutputs: string[];
  roadmap: string;
  accentFrom: string;
  accentTo: string;
}

export const MANAGED_SERVICES: ManagedService[] = [
  {
    id: "managed-6layer",
    code: "6L",
    category: "Helpdesk & Cloud",
    title: "Managed IT, Helpdesk 24/7 & Peta 6 Lapisan",
    shortDesc:
      "Pemetaan menyeluruh dari sensor IoT, jalur kabel QR, rack 42U, server, database hingga aplikasi bisnis dengan SLA transparan & portal karyawan.",
    priceLabel: "Rp 499rb / bln",
    priceMonthlyIdr: 499000,
    sla: "99,94% SLA",
    responseTime: "< 15 Menit",
    rating: "4.9",
    clientsCount: "24 Klien",
    protocols: ["MQTT TLS", "SNMPv3", "PostgreSQL RLS", "Google OAuth2"],
    googleOutputs: [
      "Laporan QBR & SLA bulanan otomatis di Google Slides",
      "BAST digital & inventaris aset tersinkron ke Google Docs & Sheets",
      "Jadwal bantuan remote & War Room langsung ke Google Calendar & Meet",
    ],
    roadmap: "Hari 1: Audit & QR • Hari 2: Pairing IoT & Google • Hari 3: Go-Live & Pelatihan",
    accentFrom: "#1D4ED8",
    accentTo: "#06B6D4",
  },
  {
    id: "smart-iot-kit",
    code: "IoT",
    category: "IoT & DCIM",
    title: "Smart Server Room IoT Kit (ESP32 + PDU PLN)",
    shortDesc:
      "Sensor suhu/kelembaban rack, pemantau listrik PDU (kWh PLN), kebocoran air, kontak pintu rack & kendali relay kipas Step-Up 2FA.",
    priceLabel: "Rp 350rb / bln",
    priceMonthlyIdr: 350000,
    sla: "99,95% Sensor",
    responseTime: "< 3 Detik",
    rating: "5.0",
    clientsCount: "18 Rack",
    protocols: ["MQTT TLS", "Outbound-Only", "Monotonic Anti-Replay", "Step-Up 2FA"],
    googleOutputs: [
      "Alert suhu tinggi langsung terkirim ke Gmail & buka Google Meet War Room",
      "Rekap konsumsi kWh & estimasi tarif PLN masuk otomatis ke Google Sheets",
      "Catatan temuan fisik rack sinkron ke Google Keep teknisi",
    ],
    roadmap: "Hari 1: Pemasangan sensor non-invasif • Hari 2: Uji failover kipas • Hari 3: Aktivasi FinOps",
    accentFrom: "#0891B2",
    accentTo: "#10B981",
  },
  {
    id: "audit-kabel-qr",
    code: "QR",
    category: "IoT & DCIM",
    title: "Audit Kabel QR, Visual Rack 42U & IPAM",
    shortDesc:
      "Penataan ulang rack server, cetak stiker QR kabel tahan panas, peta patch-panel visual & deteksi perangkat asing (Shadow-IT) via SNMPv3.",
    priceLabel: "Rp 1,2jt / proyek",
    priceMonthlyIdr: 1200000,
    sla: "0 Salah Cabut",
    responseTime: "3 Hari Kerja",
    rating: "4.9",
    clientsCount: "31 Proyek",
    protocols: ["SNMPv3", "LLDP/CDP", "QR Anti-Termal", "IPAM Scanner"],
    googleOutputs: [
      "Dokumentasi lengkap peta rack & kabel diekspor ke Google Sheets & Drive",
      "Berita acara serah-terima (BAST) digital langsung di Google Docs",
      "Jadwal inspeksi kabel berkala masuk Google Calendar tim IT",
    ],
    roadmap: "Hari 1: Mapping port & kabel • Hari 2: Pelabelan QR & foto Drive • Hari 3: Validasi Blast Radius",
    accentFrom: "#4F46E5",
    accentTo: "#0284C7",
  },
  {
    id: "cloud-backup-watchdog",
    code: "DB",
    category: "Helpdesk & Cloud",
    title: "Cloud Backup, Restore Drill & Watchdog SSL",
    shortDesc:
      "Verifikasi checksum backup harian, jadwal Restore Drill di Google Calendar, radar kadaluarsa SSL/Domain, & proteksi audit hash SHA-384.",
    priceLabel: "Rp 650rb / bln",
    priceMonthlyIdr: 650000,
    sla: "RPO < 15 mnt",
    responseTime: "Otomatis 24/7",
    rating: "4.9",
    clientsCount: "19 Cluster",
    protocols: ["PITR Backup", "SHA-384 Checksum", "TLS Watchdog", "RLS"],
    googleOutputs: [
      "Pengingat SSL & jadwal Restore Drill otomatis di Google Calendar & Tasks",
      "Laporan verifikasi backup harian terkirim ke Gmail & arsip Google Drive",
      "Draft Post-Mortem otomatis di Google Docs saat terjadi anomali",
    ],
    roadmap: "Hari 1: Konfigurasi snapshot PITR • Hari 2: Uji Restore Drill • Hari 3: Watchdog aktif",
    accentFrom: "#10B981",
    accentTo: "#059669",
  },
  {
    id: "preventive-google-suite",
    code: "PM",
    category: "Audit & Google",
    title: "Preventive Maintenance & Setup Google Workspace",
    shortDesc:
      "Jadwal servis UPS/AC rutin dengan bukti foto Google Drive, analisa Repair-vs-Replace, & integrasi menyeluruh 8 aplikasi Google kantor Anda.",
    priceLabel: "Rp 850rb / bln",
    priceMonthlyIdr: 850000,
    sla: "Audit Ready",
    responseTime: "Terjadwal H-7",
    rating: "4.8",
    clientsCount: "22 Kantor",
    protocols: ["Google OAuth2", "Calendar API", "Drive Archive", "QR Check-In"],
    googleOutputs: [
      "Sinkronisasi penuh Gmail, Calendar, Meet, Keep, Docs, Sheets, Slides & Drive",
      "Analisa penggantian aset Repair-vs-Replace otomatis di Google Sheets",
      "Deck pengadaan barang siap presentasi di Google Slides",
    ],
    roadmap: "Hari 1: Audit aset & garansi • Hari 2: Integrasi Google Workspace • Hari 3: Jadwal rutin aktif",
    accentFrom: "#F59E0B",
    accentTo: "#D97706",
  },
  {
    id: "security-offboarding-audit",
    code: "SEC",
    category: "Audit & Google",
    title: "Security Hardening, Offboarding Gate & Audit 384",
    shortDesc:
      "Kunci penutupan offboarding anti akun hantu, proteksi akses Zero-Trust, Remote Wipe HP lapangan, & bukti kepatuhan ISO 27001.",
    priceLabel: "Rp 1,5jt / bln",
    priceMonthlyIdr: 1500000,
    sla: "Zero Leak",
    responseTime: "Instan 2FA",
    rating: "5.0",
    clientsCount: "14 Enterprise",
    protocols: ["TLS 1.3", "Argon2id", "SHA-384 Hash-Chain", "Four-Eyes Approval"],
    googleOutputs: [
      "Kunci checklist pencabutan akun Gmail/Drive & pengembalian aset di Docs",
      "Log audit SHA-384 siap ekspor ke Google Sheets untuk auditor eksternal",
      "Notifikasi anomali akses & Remote Wipe langsung via Gmail",
    ],
    roadmap: "Hari 1: Hardening RLS & 2FA • Hari 2: Aktivasi HR-IT Gate • Hari 3: Simulasi audit ISO",
    accentFrom: "#EC4899",
    accentTo: "#E11D48",
  },
];

export interface ShowcaseDivision {
  id: string;
  navLabel: string;
  avatarCode: string;
  name: string;
  handle: string;
  badge: string;
  clients: string;
  bio: string;
  kpis: { value: string; label: string }[];
  bannerTop: string;
  bannerMid: string;
  bannerBot: string;
  bannerGradient: string;
  protocols: string[];
  location: string;
  telemetryTitle: string;
  telemetryLines: { label: string; value: string; color: string }[];
  blastTitle: string;
  blastBody: string;
  blastBadge: string;
  relatedServiceIds: string[];
  reviews: { author: string; company: string; rating: string; comment: string }[];
}

export const SHOWCASE_DIVISIONS: ShowcaseDivision[] = [
  {
    id: "managed-6layer",
    navLabel: "Managed IT & 6-Layer",
    avatarCode: "6L",
    name: "NusaOps Infrastructure & DevOps",
    handle: "@nusaops_infra",
    badge: "ISO READY",
    clients: "24 Klien Korporat",
    bio: "Tim rekayasa IT & DevOps bersertifikasi yang menghubungkan sensor IoT, kabel QR, rack 42U, server, database hingga aplikasi bisnis dengan jaminan SLA tertulis.",
    kpis: [
      { value: "99,94%", label: "Uptime 90 Hari" },
      { value: "12 mnt", label: "Respon MTTR" },
      { value: "0 Kasus", label: "Salah Cabut QR" },
      { value: "★ 4.9", label: "Rating Klien" },
    ],
    bannerTop: "DEVOPS INFRASTRUCTURE",
    bannerMid: "6-LAYER REALTIME OPS",
    bannerBot: "ZERO-TRUST • SHA-384",
    bannerGradient: "linear-gradient(135deg, #061026 0%, #173A8A 50%, #0891B2 100%)",
    protocols: ["MQTT TLS", "SNMPv3 IPAM", "PostgreSQL RLS", "Google Workspace"],
    location: "Jakarta, Indonesia",
    telemetryTitle: "Telemetri 6 Lapisan",
    telemetryLines: [
      { label: "L1 IoT", value: "26.4°C OK", color: "#6EE7B7" },
      { label: "L2 QR", value: "#CBL-042 10G", color: "#93C5FD" },
      { label: "L3 HW", value: "R740 420W", color: "#C4B5FD" },
      { label: "L4 VM", value: "Proxmox HA", color: "#67E8F9" },
      { label: "L5 DB", value: "SHA-384 OK", color: "#6EE7B7" },
      { label: "L6 App", value: "ERP 99.94%", color: "#FDE68A" },
    ],
    blastTitle: "Anti Salah Cabut Kabel",
    blastBody:
      "Scan QR kabel #CBL-042 langsung memperlihatkan 2 aplikasi terdampak (145 user) sebelum teknisi menyentuh port.",
    blastBadge: "⚠ Alert Instan + Auto War Room Meet",
    relatedServiceIds: ["managed-6layer", "smart-iot-kit", "audit-kabel-qr"],
    reviews: [
      {
        author: "Hendra Wijaya",
        company: "CTO • PT Maju Logistik Tbk",
        rating: "5.0",
        comment: "Waktu diagnosa insiden turun 72%. Laporan QBR bulanan langsung rapi di Google Slides kami.",
      },
      {
        author: "Siti Rahmawati",
        company: "Head of Ops • FinTech Nusantara",
        rating: "4.9",
        comment: "Tidak pernah lagi ada drama salah cabut kabel di ruang server. Audit SHA-384 memudahkan ISO 27001.",
      },
    ],
  },
  {
    id: "smart-iot",
    navLabel: "Smart Server Room IoT",
    avatarCode: "IoT",
    name: "Divisi IoT Ruang Server & Energi",
    handle: "@nusaops_iot",
    badge: "OUTBOUND ZERO-TRUST",
    clients: "18 Ruang Server",
    bio: "Pemantauan suhu, kelembaban, daya listrik kWh PLN, pintu rack, dan kendali kipas cadangan dengan keamanan Step-Up 2FA tanpa membuka port firewall.",
    kpis: [
      { value: "26,4°C", label: "Suhu Optimal" },
      { value: "< 3 dtk", label: "Respon Relay" },
      { value: "Hemat 14%", label: "Listrik PLN" },
      { value: "★ 5.0", label: "Rating Klien" },
    ],
    bannerTop: "SMART SERVER ROOM",
    bannerMid: "ESP32 + PDU FINOPS",
    bannerBot: "STEP-UP 2FA • ANTI-REPLAY",
    bannerGradient: "linear-gradient(135deg, #06222E 0%, #0E7490 52%, #059669 100%)",
    protocols: ["MQTT TLS 1.3", "ESP32 Node", "Monotonic Seq", "FinOps PLN"],
    location: "Jakarta & Bekasi",
    telemetryTitle: "Sensor & Relay Rack B",
    telemetryLines: [
      { label: "Suhu", value: "26.4°C (Max 32°)", color: "#6EE7B7" },
      { label: "Lembab", value: "48% RH Ideal", color: "#67E8F9" },
      { label: "Daya", value: "2.4 kW / Rp 1,1jt", color: "#FDE68A" },
      { label: "Pintu", value: "TERKUNCI AMAN", color: "#6EE7B7" },
      { label: "Relay", value: "Kipas Cadangan", color: "#93C5FD" },
      { label: "Seq", value: "#14 Anti-Replay", color: "#C4B5FD" },
    ],
    blastTitle: "Proteksi Thermal Otomatis",
    blastBody:
      "Bila suhu Rack B melampaui 32°C, kipas otomatis aktif dalam < 3 detik, notifikasi Gmail terkirim, & link Google Meet War Room siap.",
    blastBadge: "✓ Step-Up 2FA wajib untuk daya PDU",
    relatedServiceIds: ["smart-iot-kit", "managed-6layer", "preventive-google-suite"],
    reviews: [
      {
        author: "Dedi Kurniawan",
        company: "IT Manager • RS Medika Prima",
        rating: "5.0",
        comment: "AC ruang server pernah mati jam 2 pagi, kipas cadangan langsung menyala & kami dapat alert Gmail sebelum server panas.",
      },
    ],
  },
  {
    id: "dcim-kabel",
    navLabel: "Audit Kabel QR & DCIM",
    avatarCode: "QR",
    name: "Divisi DCIM, Kabel QR & IPAM",
    handle: "@nusaops_dcim",
    badge: "MULTI-VENDOR",
    clients: "31 Proyek Audit",
    bio: "Mengubah ruang server penuh kabel kusut menjadi peta visual Rack 42U berstiker QR tahan panas yang terhubung langsung ke aplikasi mobile lapangan.",
    kpis: [
      { value: "42U", label: "Visual Rack" },
      { value: "3 Hari", label: "Audit Selesai" },
      { value: "100%", label: "Port Terpetakan" },
      { value: "★ 4.9", label: "Rating Klien" },
    ],
    bannerTop: "DCIM & VISUAL RACK",
    bannerMid: "QR CABLE + IPAM RADAR",
    bannerBot: "SNMPv3 • ZERO SHADOW-IT",
    bannerGradient: "linear-gradient(135deg, #1E1B4B 0%, #4338CA 52%, #0284C7 100%)",
    protocols: ["SNMPv3", "QR Tahan Panas", "IPAM Subnet", "LLDP Discovery"],
    location: "Nasional On-Site",
    telemetryTitle: "Peta Patch Panel & IP",
    telemetryLines: [
      { label: "Rack", value: "Rack B (U1–U42)", color: "#C4B5FD" },
      { label: "Uplink", value: "#CBL-042 10Gbps", color: "#93C5FD" },
      { label: "Subnet", value: "10.20.4.0/24", color: "#67E8F9" },
      { label: "Shadow", value: "1 Rogue AP Detek", color: "#FCA5A5" },
      { label: "QR App", value: "Offline Ready", color: "#6EE7B7" },
      { label: "Arsip", value: "Sheets + Drive", color: "#FDE68A" },
    ],
    blastTitle: "Deteksi Shadow-IT Instan",
    blastBody:
      "Perangkat asing yang dicolokkan ke jaringan kantor langsung terdeteksi via SNMPv3 dan dapat diisolasi sebelum membahayakan VLAN inti.",
    blastBadge: "✓ Sinkron langsung ke Google Sheets IPAM",
    relatedServiceIds: ["audit-kabel-qr", "managed-6layer", "security-offboarding-audit"],
    reviews: [
      {
        author: "Rudi Hartono",
        company: "Infra Lead • Bank Daerah",
        rating: "4.9",
        comment: "Teknisi baru cukup scan QR dari HP, langsung tahu kabel itu mengarah ke mana dan aplikasi apa yang terdampak.",
      },
    ],
  },
  {
    id: "devops-watchdog",
    navLabel: "DevOps & DB Watchdog",
    avatarCode: "DB",
    name: "Divisi DevOps, Database & Reliability",
    handle: "@nusaops_devops",
    badge: "SRE VERIFIED",
    clients: "19 Cluster Produksi",
    bio: "Observability tersinkronisasi, verifikasi checksum backup PostgreSQL/MongoDB, detektor bentrok jadwal rilis, dan Watchdog kadaluarsa SSL otomatis.",
    kpis: [
      { value: "18 ms", label: "API P95" },
      { value: "100%", label: "Backup Valid" },
      { value: "0 Bentrok", label: "Change Window" },
      { value: "★ 4.9", label: "Rating Klien" },
    ],
    bannerTop: "SRE & OBSERVABILITY",
    bannerMid: "BACKUP PITR + WATCHDOG",
    bannerBot: "CHANGE FREEZE • WAR ROOM",
    bannerGradient: "linear-gradient(135deg, #052E16 0%, #047857 52%, #0284C7 100%)",
    protocols: ["PITR Backup", "Crosshair Metrics", "Freeze Window", "TLS Radar"],
    location: "AP-Southeast-1",
    telemetryTitle: "Kesehatan Cluster & DB",
    telemetryLines: [
      { label: "CPU", value: "Proxmox 54% OK", color: "#6EE7B7" },
      { label: "PG ERP", value: "Backup 02:00 OK", color: "#6EE7B7" },
      { label: "Mongo", value: "Anomali -68% Cek", color: "#FDE68A" },
      { label: "SSL", value: "Renew 9 Hari Lagi", color: "#93C5FD" },
      { label: "Freeze", value: "28–31 Des Kunci", color: "#FCA5A5" },
      { label: "Docs", value: "Auto Post-Mortem", color: "#67E8F9" },
    ],
    blastTitle: "Detektor Bentrok Rilis",
    blastBody:
      "Otomatis mencegah rilis aplikasi ERP bentrok dengan jadwal restart switch di jalur kabel yang sama serta menandai Freeze Window di Google Calendar.",
    blastBadge: "✓ Wajib Four-Eyes Approval CTO",
    relatedServiceIds: ["cloud-backup-watchdog", "managed-6layer", "security-offboarding-audit"],
    reviews: [
      {
        author: "Kevin Pratama",
        company: "VP Engineering • CommerceID",
        rating: "5.0",
        comment: "Detektor bentrok jalur infrastruktur menyelamatkan kami dari downtime saat tutup buku akhir tahun.",
      },
    ],
  },
  {
    id: "google-workspace",
    navLabel: "Integrasi Google Suite",
    avatarCode: "GW",
    name: "Divisi Otomasi Ekosistem Google",
    handle: "@nusaops_google",
    badge: "8 GOOGLE APPS",
    clients: "22 Kantor Terhubung",
    bio: "Menghubungkan seluruh jadwal maintenance, War Room darurat, catatan lapangan, BAST aset, tabel FinOps, dan presentasi Direksi langsung ke akun Google Anda.",
    kpis: [
      { value: "8 App", label: "Google Terhubung" },
      { value: "1-Klik", label: "Ekspor Laporan" },
      { value: "2-Arah", label: "Sync Calendar" },
      { value: "★ 4.9", label: "Rating Klien" },
    ],
    bannerTop: "GOOGLE WORKSPACE HUB",
    bannerMid: "CALENDAR • MEET • KEEP",
    bannerBot: "DOCS • SHEETS • SLIDES • DRIVE",
    bannerGradient: "linear-gradient(135deg, #1E3A8A 0%, #2563EB 45%, #10B981 100%)",
    protocols: ["Google Calendar", "Google Meet", "Gmail & Keep", "Docs/Sheets/Slides"],
    location: "Cloud Workspace",
    telemetryTitle: "Status Sinkron 8 Aplikasi",
    telemetryLines: [
      { label: "Calendar", value: "4 Event Terjadwal", color: "#93C5FD" },
      { label: "Meet", value: "War Room Siap", color: "#6EE7B7" },
      { label: "Gmail", value: "Alert & Digest OK", color: "#FCA5A5" },
      { label: "Keep", value: "Sync HP ↔ Web", color: "#FDE68A" },
      { label: "Docs", value: "48 BAST di Drive", color: "#67E8F9" },
      { label: "Sheets", value: "FinOps & QBR Live", color: "#6EE7B7" },
    ],
    blastTitle: "Tanpa Olah Laporan Manual",
    blastBody:
      "Jadwal servis langsung masuk Google Calendar, catatan teknisi di HP sinkron ke Google Keep, dan laporan SLA siap buka di Slides & Sheets.",
    blastBadge: "✓ OAuth2 Aman • Login Google 1-Klik",
    relatedServiceIds: ["preventive-google-suite", "managed-6layer", "cloud-backup-watchdog"],
    reviews: [
      {
        author: "Nadia Kusuma",
        company: "Operations Director • Kreatif Hub",
        rating: "4.9",
        comment: "Direksi suka sekali karena setiap awal bulan Deck QBR & rekap biaya listrik server sudah siap di Google Slides & Sheets.",
      },
    ],
  },
  {
    id: "security-audit",
    navLabel: "Security & Audit 384",
    avatarCode: "384",
    name: "Divisi Zero-Trust & Kepatuhan ISO",
    handle: "@nusaops_sec",
    badge: "SHA-384 CHAIN",
    clients: "14 Enterprise",
    bio: "Proteksi berlapis dari kunci penutupan offboarding karyawan anti akun hantu, isolasi PostgreSQL RLS, Step-Up 2FA, hingga Remote Wipe perangkat lapangan.",
    kpis: [
      { value: "100%", label: "Anti Akun Hantu" },
      { value: "SHA-384", label: "Audit Hash" },
      { value: "0 Kebocoran", label: "RLS Multi-Klien" },
      { value: "★ 5.0", label: "Rating Auditor" },
    ],
    bannerTop: "ZERO-TRUST SECURITY",
    bannerMid: "RLS + OFFBOARDING GATE",
    bannerBot: "TLS 1.3 • ARGON2ID • ISO 27001",
    bannerGradient: "linear-gradient(135deg, #2A0A1B 0%, #9F1239 50%, #1E3A8A 100%)",
    protocols: ["TLS 1.3", "PostgreSQL RLS", "SHA-384 Chain", "Remote Wipe"],
    location: "Audit Compliance",
    telemetryTitle: "Pemeriksaan Keamanan Live",
    telemetryLines: [
      { label: "RLS", value: "11 Tabel Terkunci", color: "#6EE7B7" },
      { label: "Offboard", value: "Gate 3/4 Aktif", color: "#FDE68A" },
      { label: "Hash", value: "SHA-384 Verified", color: "#67E8F9" },
      { label: "Mobile", value: "Remote Wipe Siap", color: "#93C5FD" },
      { label: "2FA", value: "Step-Up Enforced", color: "#6EE7B7" },
      { label: "Leaks", value: "0 Secret Detected", color: "#6EE7B7" },
    ],
    blastTitle: "Kunci Offboarding Anti Akun Hantu",
    blastBody:
      "Tiket offboarding tidak bisa ditutup sebelum akses VPN, ERP, Gmail/Drive dicabut & laptop inventaris dikembalikan dengan BAST Google Docs.",
    blastBadge: "✓ Tercatat permanen di rantai hash SHA-384",
    relatedServiceIds: ["security-offboarding-audit", "cloud-backup-watchdog", "managed-6layer"],
    reviews: [
      {
        author: "Bambang Setiawan",
        company: "Compliance Lead • MultiFinance",
        rating: "5.0",
        comment: "Auditor eksternal sangat terkesan dengan jejak SHA-384 dan fitur kunci offboarding karyawan yang bebas celah.",
      },
    ],
  },
];

export interface GoogleAppDef {
  id: string;
  code: string;
  name: string;
  status: string;
  color: string;
  role: string;
  url: string;
}

export const GOOGLE_WORKSPACE_APPS: GoogleAppDef[] = [
  { id: "calendar", code: "Cal", name: "Google Calendar", status: "2-Arah Aktif", color: "#2563EB", role: "Jadwal Servis & Rilis", url: "https://calendar.google.com/" },
  { id: "meet", code: "Mt", name: "Google Meet", status: "War Room Siap", color: "#10B981", role: "Rapat Insiden & Remote", url: "https://meet.google.com/new" },
  { id: "gmail", code: "Gm", name: "Gmail", status: "Alert & Tiket", color: "#EA4335", role: "Notifikasi SLA & Digest", url: "https://mail.google.com/" },
  { id: "keep", code: "Kp", name: "Google Keep", status: "Catatan HP", color: "#F59E0B", role: "Catatan Cepat Lapangan", url: "https://keep.google.com/" },
  { id: "docs", code: "Dc", name: "Google Docs", status: "BAST & SOP", color: "#0284C7", role: "Post-Mortem & BAST", url: "https://docs.google.com/document/create" },
  { id: "sheets", code: "Sh", name: "Google Sheets", status: "Aset & FinOps", color: "#16A34A", role: "Inventaris & Tagihan PLN", url: "https://sheets.google.com/create" },
  { id: "slides", code: "Sl", name: "Google Slides", status: "Board Deck", color: "#D97706", role: "QBR SLA & Proposal", url: "https://slides.google.com/create" },
  { id: "drive", code: "Dr", name: "Drive & Tasks", status: "Foto & Arsip", color: "#4F46E5", role: "Bukti WO & Pengingat", url: "https://drive.google.com/" },
];

export function buildGoogleCalendarUrl(opts: {
  title: string;
  details: string;
  location?: string;
  startYmd?: string;
  endYmd?: string;
}): string {
  const start = opts.startYmd || "20261229T033000Z";
  const end = opts.endYmd || "20261229T043000Z";
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: opts.title,
    details: opts.details,
    location: opts.location || "Google Meet (NusaOps IT Workflow)",
    dates: `${start}/${end}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildGmailComposeUrl(opts: { to?: string; subject: string; body: string }): string {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: opts.to || "karyaberdua.official@gmail.com",
    su: opts.subject,
    body: opts.body,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export interface UserSession {
  mode: "guest" | "demo" | "google" | "registered";
  name: string;
  email: string;
  role: UserRole;
  googleConnected: boolean;
  loggedInAt: string;
}

const SESSION_KEY = "nusaops-v3-session";
const REGISTERED_KEY = "nusaops-v3-registered-accounts";

export function saveSession(session: UserSession) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore storage limits
  }
}

export function loadSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as UserSession) : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export function saveRegisteredAccount(acc: { name: string; email: string; role: UserRole }) {
  try {
    const raw = localStorage.getItem(REGISTERED_KEY);
    const list: { name: string; email: string; role: UserRole }[] = raw ? JSON.parse(raw) : [];
    const filtered = list.filter((x) => x.email.toLowerCase() !== acc.email.toLowerCase());
    filtered.unshift(acc);
    localStorage.setItem(REGISTERED_KEY, JSON.stringify(filtered.slice(0, 20)));
  } catch {
    // ignore
  }
}
