import 'dart:async';
import 'dart:convert';
import 'package:crypto/crypto.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

// Injected securely at build time via --dart-define (never hardcoded in source control)
const String kApiUrl = String.fromEnvironment('NUSAOPS_API_URL', defaultValue: '');
const String kApiKey = String.fromEnvironment('NUSAOPS_API_KEY', defaultValue: '');

const MethodChannel _externalChannel = MethodChannel('id.karyaberdua.nusaops/external');

Future<void> openGoogleUrl(BuildContext context, String url, String label) async {
  try {
    await _externalChannel.invokeMethod('openUrl', {'url': url});
  } catch (_) {
    await Clipboard.setData(ClipboardData(text: url));
    if (context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Tautan $label disalin ke clipboard')),
      );
    }
  }
}

class DemoRoleAccount {
  final String id;
  final String shortLabel;
  final String fullLabel;
  final String email;
  final String password;
  final String summary;
  final bool isCustomer;

  const DemoRoleAccount({
    required this.id,
    required this.shortLabel,
    required this.fullLabel,
    required this.email,
    required this.password,
    required this.summary,
    this.isCustomer = false,
  });
}

const List<DemoRoleAccount> kDemoRoles = [
  DemoRoleAccount(
    id: 'sysadmin',
    shortLabel: 'SysAdmin',
    fullLabel: 'SysAdmin & Jaringan',
    email: 'sysadmin@nusaops.demo',
    password: 'Demo#SysAdmin2026',
    summary: 'Peta 6 Lapisan, Blast Radius, Rack 42U, IPAM & IoT',
  ),
  DemoRoleAccount(
    id: 'client',
    shortLabel: 'Pelanggan',
    fullLabel: 'Pelanggan / Client',
    email: 'pelanggan@nusaops.demo',
    password: 'Demo#Client2026',
    summary: 'Katalog Layanan, Booking Meet, Tiket Stepper & Aset',
    isCustomer: true,
  ),
  DemoRoleAccount(
    id: 'helpdesk',
    shortLabel: 'Helpdesk',
    fullLabel: 'IT Support / Helpdesk',
    email: 'helpdesk@nusaops.demo',
    password: 'Demo#Support2026',
    summary: 'Service Desk SLA, Slide-Over Aset & Saran AI KB',
  ),
  DemoRoleAccount(
    id: 'devops',
    shortLabel: 'DevOps',
    fullLabel: 'Developer & DevOps',
    email: 'devops@nusaops.demo',
    password: 'Demo#DevOps2026',
    summary: 'Observability Crosshair, Backup DB & Kalender Rilis',
  ),
  DemoRoleAccount(
    id: 'maintenance',
    shortLabel: 'Teknisi',
    fullLabel: 'Teknisi Perawatan',
    email: 'teknisi@nusaops.demo',
    password: 'Demo#Maint2026',
    summary: 'Work Order QR, Foto Lapangan, Keep & Sparepart',
  ),
  DemoRoleAccount(
    id: 'executive',
    shortLabel: 'Manajer',
    fullLabel: 'Manajemen / CTO',
    email: 'manager@nusaops.demo',
    password: 'Demo#Exec2026',
    summary: 'FinOps Listrik IoT, Approval 1-Klik & Google Slides',
  ),
  DemoRoleAccount(
    id: 'personal',
    shortLabel: 'Solo',
    fullLabel: 'Individu / Homelab',
    email: 'solo@nusaops.demo',
    password: 'Demo#Solo2026',
    summary: 'Mode Solo Gratis: VPS, Docker, Sensor Lab & SSL',
  ),
  DemoRoleAccount(
    id: 'msp',
    shortLabel: 'MSP',
    fullLabel: 'Super Admin MSP',
    email: 'msp@nusaops.demo',
    password: 'Demo#MSP2026',
    summary: 'Portfolio 12 Perusahaan Klien + Audit SHA-384',
  ),
];

const List<Map<String, String>> kCustomerServices = [
  {
    'code': '6L',
    'title': 'Managed IT, Helpdesk 24/7 & Peta 6 Lapisan',
    'price': 'Mulai Rp 499rb / bln',
    'sla': '99,94% SLA',
    'desc': 'Sensor IoT, jalur kabel QR, rack 42U, server, database hingga aplikasi bisnis + laporan QBR Slides.',
  },
  {
    'code': 'IoT',
    'title': 'Smart Server Room IoT Kit (ESP32 + PDU PLN)',
    'price': 'Rp 350rb / bln',
    'sla': '< 3 Detik',
    'desc': 'Sensor suhu/kelembaban, listrik kWh PLN, pintu rack & kendali kipas cadangan Step-Up 2FA.',
  },
  {
    'code': 'QR',
    'title': 'Audit Kabel QR, Visual Rack 42U & IPAM',
    'price': 'Rp 1,2jt / proyek',
    'sla': '0 Salah Cabut',
    'desc': 'Stiker QR tahan panas, peta port switch & deteksi Shadow-IT via SNMPv3.',
  },
  {
    'code': 'DB',
    'title': 'Cloud Backup, Restore Drill & Watchdog SSL',
    'price': 'Rp 650rb / bln',
    'sla': 'RPO < 15 mnt',
    'desc': 'Verifikasi checksum backup harian, jadwal Restore Drill Google Calendar & audit SHA-384.',
  },
  {
    'code': 'PM',
    'title': 'Preventive Maintenance & Setup Google Workspace',
    'price': 'Rp 850rb / bln',
    'sla': '8 App Google',
    'desc': 'Servis rutin UPS/AC dengan bukti foto Drive + integrasi Gmail, Calendar, Meet, Keep, Docs & Sheets.',
  },
  {
    'code': 'SEC',
    'title': 'Security Hardening, Offboarding Gate & Audit 384',
    'price': 'Rp 1,5jt / bln',
    'sla': 'Zero Leak',
    'desc': 'Kunci penutupan offboarding anti akun hantu, RLS multi-klien & bukti kepatuhan ISO 27001.',
  },
];

void main() {
  runApp(const NusaOpsMobileApp());
}

class NusaOpsMobileApp extends StatefulWidget {
  const NusaOpsMobileApp({super.key});

  @override
  State<NusaOpsMobileApp> createState() => _NusaOpsMobileAppState();
}

class _NusaOpsMobileAppState extends State<NusaOpsMobileApp> {
  ThemeMode _themeMode = ThemeMode.light;
  bool _loggedIn = false;
  bool _isGuest = false;
  bool _isCustomerView = false;
  String _userName = 'Dimas Pratama';
  String _userEmail = 'sysadmin@nusaops.demo';
  String _roleLabel = 'SysAdmin & Jaringan';

  void _completeAuth({
    required String name,
    required String email,
    required String roleLabel,
    required bool isCustomer,
    bool isGuest = false,
  }) {
    setState(() {
      _loggedIn = true;
      _isGuest = isGuest;
      _isCustomerView = isCustomer;
      _userName = name;
      _userEmail = email;
      _roleLabel = roleLabel;
    });
  }

  void _logoutToGate() {
    setState(() {
      _loggedIn = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'NusaOps Mobile v1.1',
      debugShowCheckedModeBanner: false,
      themeMode: _themeMode,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF1D4ED8),
          brightness: Brightness.light,
          surface: const Color(0xFFF8FAFC),
        ),
        scaffoldBackgroundColor: const Color(0xFFF8FAFC),
      ),
      darkTheme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF2563EB),
          brightness: Brightness.dark,
          surface: const Color(0xFF0B1120),
        ),
        scaffoldBackgroundColor: const Color(0xFF0B1120),
      ),
      home: _loggedIn
          ? NusaOpsHome(
              isDark: _themeMode == ThemeMode.dark,
              isCustomerView: _isCustomerView,
              isGuest: _isGuest,
              userName: _userName,
              userEmail: _userEmail,
              activeRole: _roleLabel,
              onSwitchAuth: _logoutToGate,
              onToggleTheme: () {
                setState(() {
                  _themeMode = _themeMode == ThemeMode.dark ? ThemeMode.light : ThemeMode.dark;
                });
              },
            )
          : DualAuthGateScreen(onAuthenticated: _completeAuth),
    );
  }
}

class DualAuthGateScreen extends StatefulWidget {
  final void Function({
    required String name,
    required String email,
    required String roleLabel,
    required bool isCustomer,
    bool isGuest,
  }) onAuthenticated;

  const DualAuthGateScreen({super.key, required this.onAuthenticated});

  @override
  State<DualAuthGateScreen> createState() => _DualAuthGateScreenState();
}

class _DualAuthGateScreenState extends State<DualAuthGateScreen> {
  int _modeTab = 0; // 0 = Auto-Login, 1 = Register
  DemoRoleAccount _selected = kDemoRoles[0];
  late final TextEditingController _emailCtrl;
  late final TextEditingController _passCtrl;
  final TextEditingController _regNameCtrl = TextEditingController();
  final TextEditingController _regEmailCtrl = TextEditingController();
  final TextEditingController _regPassCtrl = TextEditingController();
  bool _obscure = true;

  @override
  void initState() {
    super.initState();
    _emailCtrl = TextEditingController(text: _selected.email);
    _passCtrl = TextEditingController(text: _selected.password);
  }

  @override
  void dispose() {
    _emailCtrl.dispose();
    _passCtrl.dispose();
    _regNameCtrl.dispose();
    _regEmailCtrl.dispose();
    _regPassCtrl.dispose();
    super.dispose();
  }

  void _pickRole(DemoRoleAccount role) {
    setState(() {
      _selected = role;
      _emailCtrl.text = role.email;
      _passCtrl.text = role.password;
      _modeTab = 0;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF070E1D),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(18),
          children: [
            Row(
              children: [
                Container(
                  width: 40,
                  height: 40,
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(colors: [Color(0xFF1D4ED8), Color(0xFF06B6D4)]),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  alignment: Alignment.center,
                  child: const Text('N', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 18)),
                ),
                const SizedBox(width: 12),
                const Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('NusaOps Mobile v1.1', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w900)),
                      Text('2 Hak Akses • Auto-Login 8 Role • Google Sync', style: TextStyle(color: Color(0xFF94A3B8), fontSize: 11.5)),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 18),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(22),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: FilledButton(
                          style: FilledButton.styleFrom(
                            backgroundColor: _modeTab == 0 ? const Color(0xFF0D1219) : const Color(0xFFF1F5F9),
                            foregroundColor: _modeTab == 0 ? Colors.white : const Color(0xFF334155),
                          ),
                          onPressed: () => setState(() => _modeTab = 0),
                          child: const Text('Auto-Login Role', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: FilledButton(
                          style: FilledButton.styleFrom(
                            backgroundColor: _modeTab == 1 ? const Color(0xFF0D1219) : const Color(0xFFF1F5F9),
                            foregroundColor: _modeTab == 1 ? Colors.white : const Color(0xFF334155),
                          ),
                          onPressed: () => setState(() => _modeTab = 1),
                          child: const Text('Daftar Baru', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 14),
                  if (_modeTab == 0) ...[
                    const Text('Klik Role Demo (Email & Sandi Terisi Otomatis):', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Color(0xFF334155))),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 6,
                      runSpacing: 6,
                      children: kDemoRoles.map((r) {
                        final on = r.id == _selected.id;
                        return ChoiceChip(
                          label: Text(r.shortLabel, style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700, color: on ? Colors.white : const Color(0xFF0F172A))),
                          selected: on,
                          selectedColor: const Color(0xFF1D4ED8),
                          onSelected: (_) => _pickRole(r),
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 12),
                    Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: const Color(0xFFEFF6FF),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: const Color(0xFF93C5FD)),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('TERISI OTOMATIS • ${_selected.fullLabel}', style: const TextStyle(fontSize: 10.5, fontWeight: FontWeight.w800, color: Color(0xFF1D4ED8))),
                          const SizedBox(height: 4),
                          Text(_selected.summary, style: const TextStyle(fontSize: 11.5, color: Color(0xFF334155))),
                        ],
                      ),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: _emailCtrl,
                      decoration: const InputDecoration(labelText: 'Email Demo', border: OutlineInputBorder(), isDense: true),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: _passCtrl,
                      obscureText: _obscure,
                      decoration: InputDecoration(
                        labelText: 'Kata Sandi',
                        border: const OutlineInputBorder(),
                        isDense: true,
                        suffixIcon: IconButton(
                          icon: Icon(_obscure ? Icons.visibility : Icons.visibility_off, size: 18),
                          onPressed: () => setState(() => _obscure = !_obscure),
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),
                    SizedBox(
                      width: double.infinity,
                      child: FilledButton(
                        style: FilledButton.styleFrom(backgroundColor: const Color(0xFF1D4ED8), padding: const EdgeInsets.symmetric(vertical: 13)),
                        onPressed: () {
                          widget.onAuthenticated(
                            name: _selected.fullLabel,
                            email: _emailCtrl.text.trim(),
                            roleLabel: _selected.fullLabel,
                            isCustomer: _selected.isCustomer,
                          );
                        },
                        child: Text('Masuk Otomatis sebagai ${_selected.shortLabel}', style: const TextStyle(fontWeight: FontWeight.w800)),
                      ),
                    ),
                  ] else ...[
                    TextField(
                      controller: _regNameCtrl,
                      decoration: const InputDecoration(labelText: 'Nama Lengkap / Perusahaan', border: OutlineInputBorder(), isDense: true),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: _regEmailCtrl,
                      decoration: const InputDecoration(labelText: 'Email / Gmail Aktif', border: OutlineInputBorder(), isDense: true),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: _regPassCtrl,
                      obscureText: true,
                      decoration: const InputDecoration(labelText: 'Buat Kata Sandi', border: OutlineInputBorder(), isDense: true),
                    ),
                    const SizedBox(height: 12),
                    SizedBox(
                      width: double.infinity,
                      child: FilledButton(
                        style: FilledButton.styleFrom(backgroundColor: const Color(0xFF0D1219), padding: const EdgeInsets.symmetric(vertical: 13)),
                        onPressed: () {
                          final nm = _regNameCtrl.text.trim().isEmpty ? 'Pelanggan Baru' : _regNameCtrl.text.trim();
                          final em = _regEmailCtrl.text.trim().isEmpty ? 'pelanggan@nusaops.demo' : _regEmailCtrl.text.trim();
                          widget.onAuthenticated(
                            name: nm,
                            email: em,
                            roleLabel: 'Pelanggan / Client',
                            isCustomer: true,
                          );
                        },
                        child: const Text('Daftar & Masuk Sekarang', style: TextStyle(fontWeight: FontWeight.w800)),
                      ),
                    ),
                  ],
                  const SizedBox(height: 10),
                  SizedBox(
                    width: double.infinity,
                    child: OutlinedButton(
                      style: OutlinedButton.styleFrom(padding: const EdgeInsets.symmetric(vertical: 12)),
                      onPressed: () {
                        widget.onAuthenticated(
                          name: 'Akun Google Workspace',
                          email: 'karyaberdua.official@gmail.com',
                          roleLabel: _selected.fullLabel,
                          isCustomer: _selected.isCustomer,
                        );
                      },
                      child: const Text('G   Lanjutkan dengan Akun Google', style: TextStyle(fontWeight: FontWeight.w800, color: Color(0xFF0F172A))),
                    ),
                  ),
                  const SizedBox(height: 8),
                  SizedBox(
                    width: double.infinity,
                    child: OutlinedButton(
                      style: OutlinedButton.styleFrom(
                        backgroundColor: const Color(0xFFECFEFF),
                        side: const BorderSide(color: Color(0xFF67E8F9)),
                        padding: const EdgeInsets.symmetric(vertical: 12),
                      ),
                      onPressed: () {
                        widget.onAuthenticated(
                          name: 'Akun Tamu (Guest)',
                          email: 'tamu@nusaops.demo',
                          roleLabel: 'Mode Tamu Pelanggan',
                          isCustomer: true,
                          isGuest: true,
                        );
                      },
                      child: const Text('Masuk Akun Tamu (Lihat Katalog Layanan)', style: TextStyle(fontWeight: FontWeight.w800, color: Color(0xFF0E7490))),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class NusaOpsHome extends StatefulWidget {
  final bool isDark;
  final bool isCustomerView;
  final bool isGuest;
  final String userName;
  final String userEmail;
  final String activeRole;
  final VoidCallback onSwitchAuth;
  final VoidCallback onToggleTheme;

  const NusaOpsHome({
    super.key,
    required this.isDark,
    required this.isCustomerView,
    required this.isGuest,
    required this.userName,
    required this.userEmail,
    required this.activeRole,
    required this.onSwitchAuth,
    required this.onToggleTheme,
  });

  @override
  State<NusaOpsHome> createState() => _NusaOpsHomeState();
}

class _NusaOpsHomeState extends State<NusaOpsHome> {
  int _tabIndex = 0;
  bool _loading = true;
  bool _offlineMode = false;
  bool _connected = false;
  String _lastSync = '-';
  String _scanCode = 'CBL-042';
  Timer? _syncTimer;

  List<Map<String, dynamic>> _ciNodes = [];
  List<Map<String, dynamic>> _ciRelations = [];
  List<Map<String, dynamic>> _tickets = [];
  List<Map<String, dynamic>> _workOrders = [];
  List<Map<String, dynamic>> _relays = [];
  List<Map<String, dynamic>> _approvals = [];
  List<Map<String, dynamic>> _auditLogs = [];
  List<String> _keepNotes = [
    'Rack B: Kabel #CBL-042 di Port 14 agak kencang • Filter kipas bersih 09:46',
    'Pesan 4 baterai UPS 12V 9Ah minggu ini • Sync ke Google Keep',
  ];
  String? _tenantId;

  Map<String, String> get _headers => {
        'apikey': kApiKey,
        'Authorization': 'Bearer $kApiKey',
        'Content-Type': 'application/json',
        'Prefer': 'return=representation',
      };

  @override
  void initState() {
    super.initState();
    _loadOfflineCache().then((_) => _syncRealtime());
    _syncTimer = Timer.periodic(const Duration(seconds: 4), (_) {
      if (!_offlineMode) _syncRealtime(silent: true);
    });
  }

  @override
  void dispose() {
    _syncTimer?.cancel();
    super.dispose();
  }

  Future<void> _loadOfflineCache() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString('nusaops_offline_snapshot');
    final savedNotes = prefs.getStringList('nusaops_keep_notes');
    if (savedNotes != null && savedNotes.isNotEmpty) {
      _keepNotes = savedNotes;
    }
    if (raw != null) {
      final decoded = jsonDecode(raw) as Map<String, dynamic>;
      setState(() {
        _ciNodes = List<Map<String, dynamic>>.from(decoded['ci_nodes'] ?? []);
        _ciRelations = List<Map<String, dynamic>>.from(decoded['ci_relations'] ?? []);
        _tickets = List<Map<String, dynamic>>.from(decoded['tickets'] ?? []);
        _workOrders = List<Map<String, dynamic>>.from(decoded['work_orders'] ?? []);
        _relays = List<Map<String, dynamic>>.from(decoded['iot_relays'] ?? []);
        _approvals = List<Map<String, dynamic>>.from(decoded['approvals'] ?? []);
        _auditLogs = List<Map<String, dynamic>>.from(decoded['audit_logs'] ?? []);
        _tenantId = decoded['tenant_id'] as String?;
        _loading = false;
      });
    }
  }

  Future<void> _addKeepNote(String text) async {
    if (text.trim().isEmpty) return;
    setState(() => _keepNotes.insert(0, text.trim()));
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList('nusaops_keep_notes', _keepNotes);
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Catatan disimpan & siap dibuka di Google Keep')),
      );
    }
  }

  Future<List<Map<String, dynamic>>> _getTable(String query) async {
    final uri = Uri.parse('$kApiUrl/rest/v1/$query');
    final res = await http.get(uri, headers: _headers).timeout(const Duration(seconds: 8));
    if (res.statusCode >= 200 && res.statusCode < 300) {
      return List<Map<String, dynamic>>.from(jsonDecode(res.body) as List);
    }
    throw Exception('HTTP ${res.statusCode}');
  }

  Future<void> _syncRealtime({bool silent = false}) async {
    if (kApiUrl.isEmpty || kApiKey.isEmpty) {
      if (mounted) setState(() => _loading = false);
      return;
    }
    if (!silent && mounted) setState(() => _loading = true);
    try {
      final results = await Future.wait([
        _getTable('tenants?select=id,code&order=created_at.asc'),
        _getTable('ci_nodes?select=*&order=code.asc'),
        _getTable('ci_relations?select=*'),
        _getTable('tickets?select=*&order=created_at.desc'),
        _getTable('work_orders?select=*&order=wo_code.asc'),
        _getTable('iot_relays?select=*&order=device_code.asc'),
        _getTable('approvals?select=*&order=created_at.desc'),
        _getTable('audit_logs?select=*&order=created_at.desc&limit=20'),
      ]);
      final tenants = results[0];
      final mainTenant = tenants.firstWhere(
        (t) => t['code'] == 'jkt-hq',
        orElse: () => tenants.isNotEmpty ? tenants.first : <String, dynamic>{},
      );
      final now = TimeOfDay.now();
      final syncStr = '${now.hour.toString().padLeft(2, '0')}:${now.minute.toString().padLeft(2, '0')}';

      if (mounted) {
        setState(() {
          _tenantId = mainTenant['id'] as String?;
          _ciNodes = results[1];
          _ciRelations = results[2];
          _tickets = results[3];
          _workOrders = results[4];
          _relays = results[5];
          _approvals = results[6];
          _auditLogs = results[7];
          _connected = true;
          _lastSync = syncStr;
          _loading = false;
        });
      }

      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(
        'nusaops_offline_snapshot',
        jsonEncode({
          'tenant_id': _tenantId,
          'ci_nodes': _ciNodes,
          'ci_relations': _ciRelations,
          'tickets': _tickets,
          'work_orders': _workOrders,
          'iot_relays': _relays,
          'approvals': _approvals,
          'audit_logs': _auditLogs,
        }),
      );
    } catch (_) {
      if (mounted) {
        setState(() {
          _connected = false;
          _loading = false;
        });
      }
    }
  }

  Future<void> _recordAudit(String action, String ref) async {
    if (_tenantId == null || kApiUrl.isEmpty) return;
    final prev = _auditLogs.isNotEmpty ? (_auditLogs.first['entry_hash'] ?? '00000000') : '00000000';
    final digest = sha384
        .convert(utf8.encode('$prev|$_tenantId|${widget.activeRole}|$action|$ref|${DateTime.now().millisecondsSinceEpoch}'))
        .toString();
    await http.post(
      Uri.parse('$kApiUrl/rest/v1/audit_logs'),
      headers: _headers,
      body: jsonEncode({
        'tenant_id': _tenantId,
        'actor_name': '${widget.userName} (Mobile)',
        'actor_role': widget.activeRole,
        'action': action,
        'resource_ref': ref,
        'source_channel': 'Mobile App',
        'prev_hash': prev,
        'entry_hash': digest,
      }),
    );
  }

  List<Map<String, dynamic>> _computeBlastRadius(String code) {
    final byId = {for (final n in _ciNodes) n['id'] as String: n};
    final origin = _ciNodes.firstWhere(
      (n) => (n['code'] as String).toUpperCase() == code.toUpperCase(),
      orElse: () => <String, dynamic>{},
    );
    if (origin.isEmpty) return [];
    final adj = <String, List<String>>{};
    for (final r in _ciRelations) {
      final s = r['source_ci_id'] as String;
      final t = r['target_ci_id'] as String;
      adj.putIfAbsent(s, () => []).add(t);
    }
    final visited = <String>{origin['id'] as String};
    final queue = <String>[origin['id'] as String];
    while (queue.isNotEmpty) {
      final curr = queue.removeAt(0);
      for (final next in adj[curr] ?? const <String>[]) {
        if (visited.add(next)) queue.add(next);
      }
    }
    return visited.map((id) => byId[id]).whereType<Map<String, dynamic>>().toList();
  }

  Future<void> _toggleWoStep(Map<String, dynamic> wo, int stepId) async {
    final list = List<Map<String, dynamic>>.from(wo['checklist'] ?? []);
    final updated = list
        .map((item) => item['id'] == stepId ? {...item, 'done': !(item['done'] == true)} : item)
        .toList();
    final allDone = updated.every((e) => e['done'] == true);
    await http.patch(
      Uri.parse('$kApiUrl/rest/v1/work_orders?id=eq.${wo['id']}'),
      headers: _headers,
      body: jsonEncode({
        'checklist': updated,
        'status': allDone ? 'completed' : 'in_progress',
        'updated_at': DateTime.now().toUtc().toIso8601String(),
      }),
    );
    await _recordAudit('MOBILE_UPDATE_WO_CHECKLIST', '${wo['wo_code']} #$stepId');
    await _syncRealtime(silent: true);
  }

  Future<void> _createQuickTicket(String subject, String category) async {
    if (_tenantId == null || subject.trim().isEmpty) return;
    final code = 'INC-${2100 + (DateTime.now().millisecond % 700)}';
    await http.post(
      Uri.parse('$kApiUrl/rest/v1/tickets'),
      headers: _headers,
      body: jsonEncode({
        'tenant_id': _tenantId,
        'ticket_code': code,
        'subject': subject.trim(),
        'description': 'Dilaporkan langsung dari NusaOps Mobile App v1.1.',
        'category': category,
        'reporter_name': '${widget.userName} (Mobile)',
        'reporter_dept': widget.isCustomerView ? 'Pelanggan' : 'Lapangan',
        'assignee_name': 'Budi Santoso (IT)',
        'ci_code': _scanCode,
        'ci_name': 'Objek $_scanCode',
        'priority': 'high',
        'status': 'open',
        'sla_remaining': '45 mnt',
        'messages': [
          {'sender': widget.userName, 'role': widget.activeRole, 'time': _lastSync, 'text': subject.trim()}
        ],
      }),
    );
    await _recordAudit('MOBILE_CREATE_TICKET', '$code ($subject)');
    await _syncRealtime(silent: true);
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Tiket #$code dibuat & tersinkron live ke Website!')),
      );
    }
  }

  Future<void> _toggleRelayStepUp(Map<String, dynamic> relay) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Verifikasi Step-Up 2FA / Biometrik'),
        content: Text(
          'Aksi: ${relay['is_on'] == true ? 'Matikan' : 'Aktifkan'} ${relay['name']}\nMonotonic Seq #${(relay['seq_counter'] ?? 1) + 1}',
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Batal')),
          FilledButton.icon(
            onPressed: () => Navigator.pop(ctx, true),
            icon: const Icon(Icons.fingerprint, size: 18),
            label: const Text('Verifikasi & Jalankan'),
          ),
        ],
      ),
    );
    if (confirmed != true) return;

    final nextOn = !(relay['is_on'] == true);
    final currTemp = (relay['temp_c'] as num?)?.toDouble() ?? 28.0;
    final nextTemp = nextOn ? (currTemp - 3.8).clamp(22.5, 40.0) : (currTemp + 2.4).clamp(22.5, 40.0);
    final nextSeq = ((relay['seq_counter'] as num?)?.toInt() ?? 1) + 1;

    await http.patch(
      Uri.parse('$kApiUrl/rest/v1/iot_relays?id=eq.${relay['id']}'),
      headers: _headers,
      body: jsonEncode({
        'is_on': nextOn,
        'temp_c': double.parse(nextTemp.toStringAsFixed(1)),
        'seq_counter': nextSeq,
        'updated_at': DateTime.now().toUtc().toIso8601String(),
      }),
    );
    await _recordAudit(nextOn ? 'MOBILE_IOT_RELAY_ON' : 'MOBILE_IOT_RELAY_OFF', '${relay['device_code']} Seq #$nextSeq');
    await _syncRealtime(silent: true);
  }

  Future<void> _decideApproval(Map<String, dynamic> item, String decision) async {
    await http.patch(
      Uri.parse('$kApiUrl/rest/v1/approvals?id=eq.${item['id']}'),
      headers: _headers,
      body: jsonEncode({'status': decision, 'decided_by': '${widget.userName} (Mobile)'}),
    );
    await _recordAudit('MOBILE_APPROVAL_${decision.toUpperCase()}', '${item['title']}');
    await _syncRealtime(silent: true);
  }

  @override
  Widget build(BuildContext context) {
    final surface = widget.isDark ? const Color(0xFF111827) : Colors.white;
    final border = widget.isDark ? const Color(0xFF1E293B) : const Color(0xFFE2E8F0);

    return Scaffold(
      appBar: AppBar(
        backgroundColor: const Color(0xFF0D1219),
        foregroundColor: Colors.white,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(widget.isCustomerView ? 'NusaOps Pelanggan' : 'NusaOps Ops v1.1',
                style: const TextStyle(fontSize: 15.5, fontWeight: FontWeight.w800)),
            Text(
              _offlineMode
                  ? 'Mode Offline • Cache Lokal Aktif'
                  : '${widget.activeRole} • ${_connected ? "Sync $_lastSync" : "Lokal"}',
              style: TextStyle(fontSize: 11, color: _connected ? Colors.greenAccent.shade200 : Colors.amber.shade200),
            ),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Ganti Role / Akun',
            icon: const Icon(Icons.switch_account),
            onPressed: widget.onSwitchAuth,
          ),
          IconButton(
            tooltip: _offlineMode ? 'Kembali Online' : 'Simulasi Offline',
            icon: Icon(_offlineMode ? Icons.wifi_off : Icons.wifi, color: _offlineMode ? Colors.amber : Colors.greenAccent),
            onPressed: () {
              setState(() => _offlineMode = !_offlineMode);
              if (!_offlineMode) _syncRealtime();
            },
          ),
          IconButton(
            tooltip: 'Mode Terang / Gelap NOC',
            icon: Icon(widget.isDark ? Icons.light_mode : Icons.dark_mode),
            onPressed: widget.onToggleTheme,
          ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: () => _syncRealtime(),
              child: widget.isCustomerView
                  ? IndexedStack(
                      index: _tabIndex,
                      children: [
                        _buildCustomerServicesTab(surface, border),
                        _buildTicketsWoTab(surface, border),
                        _buildGoogleEcosystemTab(surface, border),
                        _buildApprovalsAuditTab(surface, border),
                      ],
                    )
                  : IndexedStack(
                      index: _tabIndex,
                      children: [
                        _buildQrBlastTab(surface, border),
                        _buildTicketsWoTab(surface, border),
                        _buildIotTab(surface, border),
                        _buildGoogleEcosystemTab(surface, border),
                      ],
                    ),
            ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        onDestinationSelected: (i) => setState(() => _tabIndex = i),
        destinations: widget.isCustomerView
            ? const [
                NavigationDestination(icon: Icon(Icons.layers), label: 'Layanan'),
                NavigationDestination(icon: Icon(Icons.confirmation_number), label: 'Tiket'),
                NavigationDestination(icon: Icon(Icons.calendar_month), label: 'Google Hub'),
                NavigationDestination(icon: Icon(Icons.verified_user), label: 'Status'),
              ]
            : const [
                NavigationDestination(icon: Icon(Icons.qr_code_scanner), label: 'Scan QR'),
                NavigationDestination(icon: Icon(Icons.assignment_turned_in), label: 'Tiket & WO'),
                NavigationDestination(icon: Icon(Icons.sensors), label: 'IoT & Meet'),
                NavigationDestination(icon: Icon(Icons.calendar_month), label: 'Google Hub'),
              ],
      ),
    );
  }

  Widget _buildCustomerServicesTab(Color surface, Color border) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            gradient: const LinearGradient(colors: [Color(0xFF0B1221), Color(0xFF1D4ED8), Color(0xFF0891B2)]),
            borderRadius: BorderRadius.circular(20),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                widget.isGuest ? 'MODE TAMU AKTIF • UPTIME 99,94%' : 'PELANGGAN TERVERIFIKASI • 99,94% SLA',
                style: const TextStyle(color: Color(0xFF67E8F9), fontSize: 10.5, fontWeight: FontWeight.w800),
              ),
              const SizedBox(height: 6),
              const Text('Layanan Infrastruktur IT, IoT & DevOps Kami',
                  style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w900)),
              const SizedBox(height: 6),
              const Text(
                'Jelajahi 6 layanan terkelola kami, cek status SLA, & langsung jadwalkan sesi Google Meet dalam 1 ketukan.',
                style: TextStyle(color: Color(0xFFCBD5E1), fontSize: 12),
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: FilledButton.icon(
                      style: FilledButton.styleFrom(backgroundColor: const Color(0xFF10B981), foregroundColor: const Color(0xFF052E16)),
                      onPressed: () => openGoogleUrl(context, 'https://meet.google.com/new', 'Google Meet'),
                      icon: const Icon(Icons.video_call, size: 18),
                      label: const Text('Booking Meet', style: TextStyle(fontWeight: FontWeight.w800)),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: OutlinedButton(
                      style: OutlinedButton.styleFrom(foregroundColor: Colors.white, side: const BorderSide(color: Colors.white38)),
                      onPressed: widget.onSwitchAuth,
                      child: const Text('Demo 8 Role'),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        const Text('Katalog 6 Layanan yang Kami Sediakan', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800)),
        const SizedBox(height: 8),
        ...kCustomerServices.map(
          (svc) => Container(
            margin: const EdgeInsets.only(bottom: 10),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(color: surface, borderRadius: BorderRadius.circular(16), border: Border.all(color: border)),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(color: const Color(0xFFEFF6FF), borderRadius: BorderRadius.circular(6)),
                      child: Text(svc['code']!, style: const TextStyle(color: Color(0xFF1D4ED8), fontWeight: FontWeight.w900, fontSize: 11)),
                    ),
                    Text(svc['sla']!, style: const TextStyle(color: Color(0xFF059669), fontWeight: FontWeight.w800, fontSize: 11.5)),
                  ],
                ),
                const SizedBox(height: 6),
                Text(svc['title']!, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14)),
                const SizedBox(height: 4),
                Text(svc['desc']!, style: const TextStyle(fontSize: 12, color: Colors.grey)),
                const SizedBox(height: 10),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(svc['price']!, style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 13)),
                    FilledButton(
                      onPressed: () {
                        final title = Uri.encodeComponent('[NusaOps] Konsultasi ${svc['title']}');
                        openGoogleUrl(context, 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=$title', 'Google Calendar');
                      },
                      child: const Text('Jadwalkan Calendar', style: TextStyle(fontSize: 11.5)),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildGoogleEcosystemTab(Color surface, Color border) {
    final keepCtrl = TextEditingController();
    final apps = [
      ['Google Calendar', 'Jadwal Servis & Rilis', 'https://calendar.google.com/', const Color(0xFF2563EB)],
      ['Google Meet', 'War Room & Remote', 'https://meet.google.com/new', const Color(0xFF10B981)],
      ['Gmail', 'Notifikasi SLA & Digest', 'https://mail.google.com/', const Color(0xFFEA4335)],
      ['Google Keep', 'Catatan Cepat HP', 'https://keep.google.com/', const Color(0xFFF59E0B)],
      ['Google Docs', 'BAST & Post-Mortem', 'https://docs.google.com/document/create', const Color(0xFF0284C7)],
      ['Google Sheets', 'Aset & FinOps PLN', 'https://sheets.google.com/create', const Color(0xFF16A34A)],
      ['Google Slides', 'Board Deck QBR', 'https://slides.google.com/create', const Color(0xFFD97706)],
      ['Google Drive', 'Arsip Foto Lapangan', 'https://drive.google.com/', const Color(0xFF4F46E5)],
    ];

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Ekosistem Google Workspace (8 Aplikasi Terhubung)', style: TextStyle(fontWeight: FontWeight.w900, fontSize: 15)),
        const SizedBox(height: 10),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            crossAxisSpacing: 8,
            mainAxisSpacing: 8,
            childAspectRatio: 2.35,
          ),
          itemCount: apps.length,
          itemBuilder: (_, i) {
            final app = apps[i];
            return InkWell(
              onTap: () => openGoogleUrl(context, app[2] as String, app[0] as String),
              borderRadius: BorderRadius.circular(14),
              child: Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(color: surface, borderRadius: BorderRadius.circular(14), border: Border.all(color: border)),
                child: Row(
                  children: [
                    Container(
                      width: 34,
                      height: 34,
                      decoration: BoxDecoration(color: app[3] as Color, borderRadius: BorderRadius.circular(10)),
                      alignment: Alignment.center,
                      child: Text((app[0] as String).substring(0, 2).toUpperCase(),
                          style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 11)),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(app[0] as String, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 12), overflow: TextOverflow.ellipsis),
                          Text(app[1] as String, style: const TextStyle(fontSize: 10, color: Colors.grey), overflow: TextOverflow.ellipsis),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            );
          },
        ),
        const SizedBox(height: 16),
        const Text('Catatan Cepat Lapangan (Sync Google Keep)', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 14)),
        const SizedBox(height: 8),
        Row(
          children: [
            Expanded(
              child: TextField(
                controller: keepCtrl,
                decoration: const InputDecoration(hintText: 'Tulis catatan Rack/Kabel...', border: OutlineInputBorder(), isDense: true),
              ),
            ),
            const SizedBox(width: 8),
            FilledButton(
              onPressed: () {
                _addKeepNote(keepCtrl.text);
                keepCtrl.clear();
              },
              child: const Text('Simpan'),
            ),
          ],
        ),
        const SizedBox(height: 10),
        ..._keepNotes.take(4).map(
          (note) => Container(
            margin: const EdgeInsets.only(bottom: 8),
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: const Color(0xFFFEF9C3),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: const Color(0xFFFDE047)),
            ),
            child: Text(note, style: const TextStyle(fontSize: 12, color: Color(0xFF713F12), fontWeight: FontWeight.w600)),
          ),
        ),
        const SizedBox(height: 8),
        _buildApprovalsSection(surface, border),
      ],
    );
  }

  Widget _buildQrBlastTab(Color surface, Color border) {
    final impacted = _computeBlastRadius(_scanCode);
    final impactedApps = impacted.where((n) => n['layer_type'] == 'software').toList();

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(color: const Color(0xFF0D1219), borderRadius: BorderRadius.circular(14)),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('SCANNER QR KABEL & RAK SERVER', style: TextStyle(color: Color(0xFF67E8F9), fontSize: 11, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: ['CBL-042', 'IOT-RCKB-01', 'HW-DELL-02', 'DB-PG-ERP', 'SW-WEB-PUB']
                    .map((code) => ChoiceChip(
                          label: Text(code, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                          selected: _scanCode == code,
                          onSelected: (_) => setState(() => _scanCode = code),
                        ))
                    .toList(),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        if (impactedApps.isNotEmpty)
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: Colors.red.withOpacity(0.12),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: Colors.red.withOpacity(0.55), width: 1.5),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('JANGAN CABUT $_scanCode!', style: const TextStyle(color: Color(0xFFB91C1C), fontWeight: FontWeight.w800, fontSize: 14)),
                const SizedBox(height: 4),
                Text('${impactedApps.length} Aplikasi Kritis Terdampak (~145 User): ${impactedApps.map((a) => a['name']).join(', ')}',
                    style: const TextStyle(fontSize: 12.5)),
              ],
            ),
          )
        else
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: Colors.green.withOpacity(0.12),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: Colors.green.withOpacity(0.5)),
            ),
            child: const Text('Jalur Terisolasi Aman — Tidak memutus aplikasi bisnis kritis.'),
          ),
        const SizedBox(height: 12),
        Text('Rantai 6 Lapisan Terdampak (${impacted.length} Objek):', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
        const SizedBox(height: 8),
        ...impacted.map(
          (n) => Container(
            margin: const EdgeInsets.only(bottom: 8),
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(color: surface, borderRadius: BorderRadius.circular(10), border: Border.all(color: border)),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('${(n['layer_type'] as String).toUpperCase()} • ${n['code']}',
                    style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Color(0xFF1D4ED8))),
                Text(n['name'] as String, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                Text('${n['location']} • ${n['metric_value'] ?? ''}', style: const TextStyle(fontSize: 11.5, color: Colors.grey)),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildTicketsWoTab(Color surface, Color border) {
    final ctrl = TextEditingController();
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(color: surface, borderRadius: BorderRadius.circular(12), border: Border.all(color: border)),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Buat Tiket Cepat (Realtime ke Website & Helpdesk)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
              const SizedBox(height: 8),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: ctrl,
                      decoration: const InputDecoration(hintText: 'Contoh: Cek VPN Finance / Kipas Rack B...', border: OutlineInputBorder(), isDense: true),
                    ),
                  ),
                  const SizedBox(width: 8),
                  FilledButton(
                    onPressed: () {
                      _createQuickTicket(ctrl.text, 'Lapangan & Layanan');
                      ctrl.clear();
                    },
                    child: const Text('Kirim'),
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        const Text('Work Order & Checklist Perawatan', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
        const SizedBox(height: 8),
        ..._workOrders.map((wo) {
          final items = List<Map<String, dynamic>>.from(wo['checklist'] ?? []);
          return Container(
            margin: const EdgeInsets.only(bottom: 12),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(color: surface, borderRadius: BorderRadius.circular(12), border: Border.all(color: border)),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('#${wo['wo_code']} • ${wo['title']}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13.5)),
                Text('${wo['location']} • ${wo['technician']}', style: const TextStyle(fontSize: 11.5, color: Colors.grey)),
                const Divider(height: 14),
                ...items.map((step) => CheckboxListTile(
                      dense: true,
                      contentPadding: EdgeInsets.zero,
                      value: step['done'] == true,
                      title: Text(step['text'] as String, style: const TextStyle(fontSize: 12.5)),
                      onChanged: (_) => _toggleWoStep(wo, step['id'] as int),
                    )),
              ],
            ),
          );
        }),
        Text('Tiket Terbaru (${_tickets.length})', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
        const SizedBox(height: 8),
        ..._tickets.take(6).map((t) => Container(
              margin: const EdgeInsets.only(bottom: 8),
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(color: surface, borderRadius: BorderRadius.circular(10), border: Border.all(color: border)),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('#${t['ticket_code']} • ${t['subject']}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                  Text('${t['reporter_name']} • SLA: ${t['sla_remaining']} • Status: ${t['status']}',
                      style: const TextStyle(fontSize: 11.5, color: Colors.grey)),
                ],
              ),
            )),
      ],
    );
  }

  Widget _buildIotTab(Color surface, Color border) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: const Color(0xFF0D1219),
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: const Color(0xFF10B981)),
          ),
          child: Row(
            children: [
              const Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('War Room Insiden • Google Meet', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 13.5)),
                    Text('Buka rapat darurat & draft Post-Mortem Docs instan', style: TextStyle(color: Color(0xFF94A3B8), fontSize: 11)),
                  ],
                ),
              ),
              FilledButton(
                style: FilledButton.styleFrom(backgroundColor: const Color(0xFF10B981), foregroundColor: const Color(0xFF052E16)),
                onPressed: () => openGoogleUrl(context, 'https://meet.google.com/new', 'Google Meet War Room'),
                child: const Text('Meet'),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        const Text('Telemetri IoT & Kontrol Relay (Step-Up 2FA)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
        const SizedBox(height: 10),
        ..._relays.map((r) {
          final isOn = r['is_on'] == true;
          final temp = (r['temp_c'] as num?)?.toDouble() ?? 25.0;
          return Container(
            margin: const EdgeInsets.only(bottom: 12),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: surface,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: temp >= 30 ? Colors.red.withOpacity(0.6) : border),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('${r['device_code']}', style: const TextStyle(fontWeight: FontWeight.bold, color: Color(0xFF1D4ED8))),
                    Chip(label: Text(isOn ? 'ON' : 'OFF', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold)), visualDensity: VisualDensity.compact),
                  ],
                ),
                Text(r['name'] as String, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                const SizedBox(height: 6),
                Text('Suhu: ${temp.toStringAsFixed(1)}°C • Daya: ${r['power_kw']} kW • Seq #${r['seq_counter']}',
                    style: const TextStyle(fontSize: 12, color: Colors.grey)),
                const SizedBox(height: 10),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton.icon(
                    onPressed: () => _toggleRelayStepUp(r),
                    icon: const Icon(Icons.fingerprint, size: 18),
                    label: Text(isOn ? 'Matikan Relay (Step-Up 2FA)' : 'Aktifkan Relay (Step-Up 2FA)'),
                  ),
                ),
              ],
            ),
          );
        }),
      ],
    );
  }

  Widget _buildApprovalsSection(Color surface, Color border) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text('Persetujuan Manajemen & Audit SHA-384', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
        const SizedBox(height: 8),
        ..._approvals.map((a) {
          final pending = a['status'] == 'pending';
          return Container(
            margin: const EdgeInsets.only(bottom: 10),
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(color: surface, borderRadius: BorderRadius.circular(10), border: Border.all(color: border)),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(a['title'] as String, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                Text('${a['requester']} • ${a['impact_note']}', style: const TextStyle(fontSize: 11, color: Colors.grey)),
                const SizedBox(height: 6),
                if (pending)
                  Row(
                    children: [
                      Expanded(child: FilledButton(onPressed: () => _decideApproval(a, 'approved'), child: const Text('Setujui'))),
                      const SizedBox(width: 8),
                      Expanded(child: OutlinedButton(onPressed: () => _decideApproval(a, 'rejected'), child: const Text('Tolak'))),
                    ],
                  )
                else
                  Text('Status: ${(a['status'] as String).toUpperCase()} (${a['decided_by'] ?? ''})',
                      style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700, color: Color(0xFF15803D))),
              ],
            ),
          );
        }),
      ],
    );
  }

  Widget _buildApprovalsAuditTab(Color surface, Color border) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        _buildApprovalsSection(surface, border),
        const SizedBox(height: 12),
        const Text('Audit Log Hash-Chain SHA-384 (Web + Mobile)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
        const SizedBox(height: 8),
        ..._auditLogs.take(6).map((log) => Container(
              margin: const EdgeInsets.only(bottom: 6),
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(color: surface, borderRadius: BorderRadius.circular(8), border: Border.all(color: border)),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('${log['action']} • [${log['source_channel']}]',
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 11.5, color: Color(0xFF1D4ED8))),
                  Text('${log['actor_name']} → ${log['resource_ref']}', style: const TextStyle(fontSize: 12)),
                  Text('SHA-384: ${(log['entry_hash'] as String).substring(0, 22)}...', style: const TextStyle(fontSize: 10, color: Colors.grey)),
                ],
              ),
            )),
      ],
    );
  }
}
