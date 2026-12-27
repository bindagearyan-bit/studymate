import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../core/theme.dart';
import '../providers/auth_provider.dart';
import '../widgets/app_shell.dart';

class DashboardScreen extends ConsumerStatefulWidget {
  const DashboardScreen({super.key});

  @override
  ConsumerState<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends ConsumerState<DashboardScreen> {
  bool _loading = true;
  String? _error;
  Map<String, dynamic>? _overview;
  List<Map<String, dynamic>> _collections = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final client = ref.read(apiClientProvider);
      final stats = await client.getAnalyticsOverview();
      final cols = await client.getCollections();
      if (!mounted) return;
      setState(() {
        _overview = stats;
        _collections = cols;
      });
    } catch (e) {
      if (mounted) setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final auth = ref.watch(authProvider);
    final name = (auth.fullName ?? 'Student').split(' ').first;

    return MobileAppShell(
      title: 'Hi, $name!',
      subtitle: 'Your daily study overview',
      currentPath: '/dashboard',
      child: _loading
          ? const Center(child: Padding(padding: EdgeInsets.all(32), child: CircularProgressIndicator()))
          : Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                if (_error != null)
                  Container(
                    padding: const EdgeInsets.all(14),
                    margin: const EdgeInsets.only(bottom: 12),
                    decoration: BoxDecoration(
                      color: StudyMateColors.errorContainer,
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Text(_error!, style: const TextStyle(fontSize: 12)),
                  ),

                // Warm Peach Welcome Card
                Container(
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: StudyMateColors.warmPeach,
                    borderRadius: BorderRadius.circular(28),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Ready to study?',
                        style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800),
                      ),
                      const SizedBox(height: 6),
                      const Text(
                        'Upload notes or review your due flashcards.',
                        style: TextStyle(fontSize: 13, color: StudyMateColors.onSurfaceMuted),
                      ),
                      const SizedBox(height: 14),
                      Row(
                        children: [
                          Expanded(
                            child: ElevatedButton(
                              onPressed: () => context.go('/generator'),
                              style: ElevatedButton.styleFrom(
                                backgroundColor: StudyMateColors.charcoal,
                                foregroundColor: StudyMateColors.creamWhite,
                                shape: const StadiumBorder(),
                                minimumSize: const Size(0, 44),
                              ),
                              child: const Text('Generate'),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: ElevatedButton(
                              onPressed: () => context.go('/study'),
                              style: ElevatedButton.styleFrom(
                                backgroundColor: StudyMateColors.surfaceWhite,
                                foregroundColor: StudyMateColors.charcoal,
                                shape: const StadiumBorder(),
                                minimumSize: const Size(0, 44),
                              ),
                              child: const Text('Study Deck'),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 14),

                // 2-Column KPI Row
                Row(
                  children: [
                    Expanded(
                      child: Container(
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: StudyMateColors.mutedTeal,
                          borderRadius: BorderRadius.circular(24),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('Mastered', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
                            const SizedBox(height: 4),
                            Text(
                              '${_overview?['mastered_flashcards'] ?? 0} / ${_overview?['total_flashcards'] ?? 0}',
                              style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Container(
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: StudyMateColors.coralSoft,
                          borderRadius: BorderRadius.circular(24),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Due Today',
                              style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: StudyMateColors.coralDeep),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              '${_overview?['due_today'] ?? 0} cards',
                              style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 18),

                const Text('Collections', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                const SizedBox(height: 10),
                if (_collections.isEmpty)
                  Container(
                    padding: const EdgeInsets.all(20),
                    decoration: BoxDecoration(
                      color: StudyMateColors.surfaceWhite,
                      borderRadius: BorderRadius.circular(24),
                    ),
                    child: const Text(
                      'No collections yet. Tap Generator to upload your first study notes.',
                      style: TextStyle(fontSize: 13, color: StudyMateColors.onSurfaceMuted),
                    ),
                  )
                else
                  ..._collections.map(
                    (c) => Container(
                      margin: const EdgeInsets.only(bottom: 10),
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: StudyMateColors.surfaceWhite,
                        borderRadius: BorderRadius.circular(24),
                      ),
                      child: ListTile(
                        contentPadding: EdgeInsets.zero,
                        title: Text(c['title'] ?? 'Study Deck', style: const TextStyle(fontWeight: FontWeight.w800)),
                        subtitle: Text('${c['topic'] ?? 'General'} • ${c['card_count'] ?? 0} cards'),
                        trailing: const Icon(Icons.chevron_right_rounded),
                        onTap: () => context.go('/study?set=${c['id']}'),
                      ),
                    ),
                  ),
              ],
            ),
    );
  }
}
