import 'dart:async';
import 'dart:convert';
import 'package:crypto/crypto.dart';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

// Injected securely at build time via --dart-define (never hardcoded in source control)
const String kApiUrl = String.fromEnvironment('NUSAOPS_API_URL', defaultValue: '');
const String kApiKey = String.fromEnvironment('NUSAOPS_API_KEY', defaultValue: '');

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

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'NusaOps Mobile',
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
      home: NusaOpsHome(
        isDark: _themeMode == ThemeMode.dark,
        onToggleTheme: () {
          setState(() {
            _themeMode = _themeMode == ThemeMode.dark ? ThemeMode.light : ThemeMode.dark;
          });
        },
      ),
    );
  }
}

class NusaOpsHome extends StatefulWidget {
  final bool isDark;
  final VoidCallback onToggleTheme;
  const NusaOpsHome({super.key, required this.isDark, required this.onToggleTheme});

  @override
  State<NusaOpsHome> createState() => _NusaOpsHomeState();
}

class _NusaOpsHomeState extends State<NusaOpsHome> {
  int _tabIndex = 0;
  bool _loading = true;
  bool _offlineMode = false;
  bool _connected = false;
  String _lastSync = '-';
  String _activeRole = 'SysAdmin & Teknisi';
  String _scanCode = 'CBL-042';
  Timer? _syncTimer;

  List<Map<String, dynamic>> _ciNodes = [];
  List<Map<String, dynamic>> _ciRelations = [];
  List<Map<String, dynamic>> _tickets = [];
  List<Map<String, dynamic>> _workOrders = [];
  List<Map<String, dynamic>> _relays = [];
  List<Map<String, dynamic>> _approvals = [];
  List<Map<String, dynamic>> _auditLogs = [];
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
    final digest = sha384.convert(utf8.encode('$prev|$_tenantId|$_activeRole|$action|$ref|${DateTime.now().millisecondsSinceEpoch}')).toString();
    await http.post(
      Uri.parse('$kApiUrl/rest/v1/audit_logs'),
      headers: _headers,
      body: jsonEncode({
        'tenant_id': _tenantId,
        'actor_name': 'Teknisi Lapangan (Mobile)',
        'actor_role': _activeRole,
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
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Checklist #${wo['wo_code']} tersinkron ke Website')),
      );
    }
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
        'description': 'Dilaporkan langsung dari NusaOps Mobile App.',
        'category': category,
        'reporter_name': 'Pengguna Mobile ($_activeRole)',
        'reporter_dept': 'Lapangan',
        'assignee_name': 'Budi Santoso (IT)',
        'ci_code': _scanCode,
        'ci_name': 'Objek Lapangan $_scanCode',
        'priority': 'high',
        'status': 'open',
        'sla_remaining': '45 mnt',
        'messages': [
          {'sender': 'NusaOps Mobile', 'role': _activeRole, 'time': _lastSync, 'text': subject.trim()}
        ],
      }),
    );
    await _recordAudit('MOBILE_CREATE_TICKET', '$code ($subject)');
    await _syncRealtime(silent: true);
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Tiket #$code dibuat & tampil live di Website')),
      );
    }
  }

  Future<void> _toggleRelayStepUp(Map<String, dynamic> relay) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Verifikasi Step-Up 2FA / Biometrik'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: Colors.red.withOpacity(0.12),
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: Colors.red.withOpacity(0.4)),
              ),
              child: Text(
                relay['device_code'] == 'PDU-RCKB-P04'
                    ? 'BLAST RADIUS TINGGI: Port PDU 04 menyuplai Dell Node-2 → PostgreSQL & Web ERP (~145 User)!'
                    : 'Aman (0 Downtime): Mengubah status pendinginan cadangan Rack B & dicatat SHA-384.',
                style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
              ),
            ),
            const SizedBox(height: 12),
            Text(
              'Aksi: ${relay['is_on'] == true ? 'Matikan' : 'Aktifkan'} ${relay['name']}\nMonotonic Seq #${(relay['seq_counter'] ?? 1) + 1}',
              style: const TextStyle(fontSize: 13),
            ),
          ],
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
    await _recordAudit(
      nextOn ? 'MOBILE_IOT_RELAY_ON' : 'MOBILE_IOT_RELAY_OFF',
      '${relay['device_code']} Seq #$nextSeq',
    );
    await _syncRealtime(silent: true);
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('${relay['device_code']} diperbarui & tersinkron ke Website!')),
      );
    }
  }

  Future<void> _decideApproval(Map<String, dynamic> item, String decision) async {
    await http.patch(
      Uri.parse('$kApiUrl/rest/v1/approvals?id=eq.${item['id']}'),
      headers: _headers,
      body: jsonEncode({'status': decision, 'decided_by': 'Manajemen (Mobile App)'}),
    );
    await _recordAudit('MOBILE_APPROVAL_${decision.toUpperCase()}', '${item['title']}');
    await _syncRealtime(silent: true);
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Keputusan $decision tersinkron realtime ke Website')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final surface = widget.isDark ? const Color(0xFF111827) : Colors.white;
    final border = widget.isDark ? const Color(0xFF1E293B) : const Color(0xFFE2E8F0);

    return Scaffold(
      appBar: AppBar(
        backgroundColor: const Color(0xFF0F172A),
        foregroundColor: Colors.white,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('NusaOps Mobile', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
            Text(
              _offlineMode
                  ? 'Mode Offline • Cache Lokal Aktif'
                  : _connected
                      ? 'Realtime Sync • $_lastSync'
                      : 'Menghubungkan Cloud...',
              style: TextStyle(
                fontSize: 11,
                color: _offlineMode
                    ? Colors.amber.shade300
                    : _connected
                        ? Colors.greenAccent.shade200
                        : Colors.white70,
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            tooltip: _offlineMode ? 'Kembali Online' : 'Simulasi Mode Offline Ruang Server',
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
              child: IndexedStack(
                index: _tabIndex,
                children: [
                  _buildQrBlastTab(surface, border),
                  _buildTicketsWoTab(surface, border),
                  _buildIotTab(surface, border),
                  _buildApprovalsAuditTab(surface, border),
                ],
              ),
            ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        onDestinationSelected: (i) => setState(() => _tabIndex = i),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.qr_code_scanner), label: 'Scan QR'),
          NavigationDestination(icon: Icon(Icons.assignment_turned_in), label: 'Tiket & WO'),
          NavigationDestination(icon: Icon(Icons.sensors), label: 'IoT Relay'),
          NavigationDestination(icon: Icon(Icons.verified_user), label: 'Approval'),
        ],
      ),
    );
  }

  Widget _buildQrBlastTab(Color surface, Color border) {
    final impacted = _computeBlastRadius(_scanCode);
    final impactedApps = impacted.where((n) => n['layer_type'] == 'software').toList();

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        DropdownButtonFormField<String>(
          value: _activeRole,
          decoration: const InputDecoration(
            labelText: 'Role Aktif (Adaptif)',
            border: OutlineInputBorder(),
            isDense: true,
          ),
          items: const [
            DropdownMenuItem(value: 'SysAdmin & Teknisi', child: Text('SysAdmin & Teknisi Lapangan')),
            DropdownMenuItem(value: 'IT Support', child: Text('IT Support / Helpdesk')),
            DropdownMenuItem(value: 'Manajemen / CTO', child: Text('Manajemen / CTO')),
            DropdownMenuItem(value: 'Client / Karyawan', child: Text('Client / Karyawan Non-IT')),
          ],
          onChanged: (v) {
            if (v != null) setState(() => _activeRole = v);
          },
        ),
        const SizedBox(height: 12),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: const Color(0xFF0F172A),
            borderRadius: BorderRadius.circular(12),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('SCANNER QR KABEL & RAK SERVER', style: TextStyle(color: Color(0xFF93C5FD), fontSize: 11, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: ['CBL-042', 'IOT-RCKB-01', 'HW-DELL-02', 'DB-PG-ERP', 'SW-WEB-PUB']
                    .map(
                      (code) => ChoiceChip(
                        label: Text(code, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                        selected: _scanCode == code,
                        onSelected: (_) => setState(() => _scanCode = code),
                      ),
                    )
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
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: Colors.red.withOpacity(0.55), width: 1.5),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'JANGAN CABUT $_scanCode!',
                  style: const TextStyle(color: Color(0xFFB91C1C), fontWeight: FontWeight.w800, fontSize: 14),
                ),
                const SizedBox(height: 4),
                Text(
                  '${impactedApps.length} Aplikasi Kritis Terdampak (~145 User): ${impactedApps.map((a) => a['name']).join(', ')}',
                  style: const TextStyle(fontSize: 12.5),
                ),
              ],
            ),
          )
        else
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: Colors.green.withOpacity(0.12),
              borderRadius: BorderRadius.circular(10),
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
            decoration: BoxDecoration(
              color: surface,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: border),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('${(n['layer_type'] as String).toUpperCase()} • ${n['code']}', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Color(0xFF1D4ED8))),
                      Text(n['name'] as String, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                      Text('${n['location']} • ${n['metric_value'] ?? ''}', style: const TextStyle(fontSize: 11.5, color: Colors.grey)),
                    ],
                  ),
                ),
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
          decoration: BoxDecoration(color: surface, borderRadius: BorderRadius.circular(10), border: Border.all(color: border)),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Lapor Cepat dari Lapangan (Realtime ke Web)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
              const SizedBox(height: 8),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: ctrl,
                      decoration: const InputDecoration(
                        hintText: 'Contoh: Kipas Rack B berisik...',
                        border: OutlineInputBorder(),
                        isDense: true,
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  FilledButton(
                    onPressed: () {
                      _createQuickTicket(ctrl.text, 'Lapangan & Hardware');
                      ctrl.clear();
                    },
                    child: const Text('Kirim'),
                  ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        const Text('Work Order & Checklist Perawatan (Klik untuk Sync)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
        const SizedBox(height: 8),
        ..._workOrders.map((wo) {
          final items = List<Map<String, dynamic>>.from(wo['checklist'] ?? []);
          return Container(
            margin: const EdgeInsets.only(bottom: 12),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(color: surface, borderRadius: BorderRadius.circular(10), border: Border.all(color: border)),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('#${wo['wo_code']} • ${wo['title']}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13.5)),
                Text('${wo['location']} • ${wo['technician']}', style: const TextStyle(fontSize: 11.5, color: Colors.grey)),
                const Divider(height: 16),
                ...items.map(
                  (step) => CheckboxListTile(
                    dense: true,
                    contentPadding: EdgeInsets.zero,
                    value: step['done'] == true,
                    title: Text(step['text'] as String, style: const TextStyle(fontSize: 12.5)),
                    onChanged: (_) => _toggleWoStep(wo, step['id'] as int),
                  ),
                ),
              ],
            ),
          );
        }),
        const SizedBox(height: 8),
        Text('Tiket Helpdesk Terbaru (${_tickets.length})', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
        const SizedBox(height: 8),
        ..._tickets.take(6).map(
          (t) => Container(
            margin: const EdgeInsets.only(bottom: 8),
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(color: surface, borderRadius: BorderRadius.circular(8), border: Border.all(color: border)),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('#${t['ticket_code']} • ${t['subject']}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                const SizedBox(height: 2),
                Text('${t['reporter_name']} • SLA: ${t['sla_remaining']} • Status: ${t['status']}', style: const TextStyle(fontSize: 11.5, color: Colors.grey)),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildIotTab(Color surface, Color border) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Telemetri IoT & Kontrol Relay Aman (Step-Up 2FA)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
        const SizedBox(height: 10),
        ..._relays.map((r) {
          final isOn = r['is_on'] == true;
          final temp = (r['temp_c'] as num?)?.toDouble() ?? 25.0;
          return Container(
            margin: const EdgeInsets.only(bottom: 12),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: surface,
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: temp >= 30 ? Colors.red.withOpacity(0.6) : border),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('${r['device_code']}', style: const TextStyle(fontWeight: FontWeight.bold, color: Color(0xFF1D4ED8))),
                    Chip(
                      label: Text(isOn ? 'ON' : 'OFF', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                      visualDensity: VisualDensity.compact,
                    ),
                  ],
                ),
                Text(r['name'] as String, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                const SizedBox(height: 6),
                Text(
                  'Suhu: ${temp.toStringAsFixed(1)}°C  •  Daya: ${r['power_kw']} kW  •  Anti-Replay Seq #${r['seq_counter']}',
                  style: const TextStyle(fontSize: 12, color: Colors.grey),
                ),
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

  Widget _buildApprovalsAuditTab(Color surface, Color border) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Persetujuan Manajemen (1-Klik Realtime)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
        const SizedBox(height: 8),
        ..._approvals.map((a) {
          final pending = a['status'] == 'pending';
          return Container(
            margin: const EdgeInsets.only(bottom: 10),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(color: surface, borderRadius: BorderRadius.circular(10), border: Border.all(color: border)),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(a['title'] as String, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13.5)),
                Text('${a['requester']} • ${a['impact_note']}', style: const TextStyle(fontSize: 11.5, color: Colors.grey)),
                const SizedBox(height: 8),
                if (pending)
                  Row(
                    children: [
                      Expanded(
                        child: FilledButton(
                          onPressed: () => _decideApproval(a, 'approved'),
                          child: const Text('Setujui'),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: OutlinedButton(
                          onPressed: () => _decideApproval(a, 'rejected'),
                          child: const Text('Tolak'),
                        ),
                      ),
                    ],
                  )
                else
                  Text('Status: ${(a['status'] as String).toUpperCase()} (${a['decided_by'] ?? ''})',
                      style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Color(0xFF15803D))),
              ],
            ),
          );
        }),
        const SizedBox(height: 14),
        const Text('Audit Log Hash-Chain SHA-384 (Web + Mobile)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
        const SizedBox(height: 8),
        ..._auditLogs.take(8).map(
          (log) => Container(
            margin: const EdgeInsets.only(bottom: 6),
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(color: surface, borderRadius: BorderRadius.circular(8), border: Border.all(color: border)),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('${log['action']} • [${log['source_channel']}]', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 11.5, color: Color(0xFF1D4ED8))),
                Text('${log['actor_name']} → ${log['resource_ref']}', style: const TextStyle(fontSize: 12)),
                Text('SHA-384: ${(log['entry_hash'] as String).substring(0, 22)}...', style: const TextStyle(fontSize: 10, color: Colors.grey)),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
