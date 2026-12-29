import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/theme.dart';
import '../providers/auth_provider.dart';
import '../widgets/app_shell.dart';

class AnalyticsScreen extends ConsumerStatefulWidget {
  const AnalyticsScreen({super.key});

  @override
  ConsumerState<AnalyticsScreen> createState() => _AnalyticsScreenState();
}

class _AnalyticsScreenState extends ConsumerState<AnalyticsScreen> {
  Map<String, dynamic>? _data;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final res = await ref.read(apiClientProvider).getAnalyticsOverview();
      if (mounted) setState(() => _data = res);
    } catch (_) {
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final daily = List<Map<String, dynamic>>.from(_data?['daily_activity'] ?? []);
    final topics = List<Map<String, dynamic>>.from(_data?['topic_performance'] ?? []);
    final maxCards = daily.fold<int>(
      1,
      (m, e) => ((e['cards'] ?? 0) as int) > m ? (e['cards'] as int) : m,
    );

    return MobileAppShell(
      title: 'Analytics',
      subtitle: 'Progress & mastery insights',
      currentPath: '/analytics',
      child: _loading
          ? const Center(child: Padding(padding: EdgeInsets.all(32), child: CircularProgressIndicator()))
          : Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                _StatCard(
                  color: StudyMateColors.mintGreen,
                  title: 'Mastered Cards',
                  value: '${_data?['mastered_flashcards'] ?? 0} / ${_data?['total_flashcards'] ?? 0}',
                ),
                const SizedBox(height: 12),
                _StatCard(
                  color: StudyMateColors.lemonYellow,
                  title: 'Study Streak',
                  value: '${_data?['streak_days'] ?? 0} days',
                ),
                const SizedBox(height: 12),
                _StatCard(
                  color: StudyMateColors.skyBlueSoft,
                  title: 'Quiz Accuracy',
                  value: '${((_data?['quiz_accuracy'] ?? 0) as num).round()}%',
                ),
                const SizedBox(height: 12),
                _StatCard(
                  color: StudyMateColors.coralSoft,
                  title: 'Due Revisions Today',
                  value: '${_data?['due_today'] ?? 0}',
                ),
                const SizedBox(height: 18),

                // 7-Day Study Activity Bar Chart
                Container(
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    color: StudyMateColors.surfaceWhite,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: StudyMateColors.charcoal, width: 2),
                    boxShadow: const [BoxShadow(color: StudyMateColors.charcoal, offset: Offset(4, 4))],
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        '7-Day Study Activity (Cards)',
                        style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16),
                      ),
                      const SizedBox(height: 16),
                      SizedBox(
                        height: 140,
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.end,
                          mainAxisAlignment: MainAxisAlignment.spaceAround,
                          children: daily.map((d) {
                            final count = (d['cards'] ?? 0) as int;
                            final barH = (count / maxCards) * 95.0;
                            return Column(
                              mainAxisAlignment: MainAxisAlignment.end,
                              children: [
                                Text(
                                  '$count',
                                  style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w700),
                                ),
                                const SizedBox(height: 4),
                                Container(
                                  width: 24,
                                  height: barH < 8 ? 8 : barH,
                                  decoration: BoxDecoration(
                                    color: StudyMateColors.lemonYellow,
                                    border: Border.all(color: StudyMateColors.charcoal, width: 2),
                                    borderRadius: BorderRadius.circular(6),
                                  ),
                                ),
                                const SizedBox(height: 6),
                                Text(
                                  '${d['day'] ?? ''}',
                                  style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700),
                                ),
                              ],
                            );
                          }).toList(),
                        ),
                      ),
                    ],
                  ),
                ),

                if (topics.isNotEmpty) ...[
                  const SizedBox(height: 18),
                  Container(
                    padding: const EdgeInsets.all(18),
                    decoration: BoxDecoration(
                      color: StudyMateColors.surfaceWhite,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: StudyMateColors.charcoal, width: 2),
                      boxShadow: const [BoxShadow(color: StudyMateColors.charcoal, offset: Offset(4, 4))],
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Topic-Wise Mastery',
                          style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16),
                        ),
                        const SizedBox(height: 12),
                        ...topics.map((t) {
                          final pct = ((t['mastery_percent'] ?? 0) as num).toDouble().clamp(0, 100);
                          return Padding(
                            padding: const EdgeInsets.only(bottom: 10),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    Text('${t['topic'] ?? 'General'}', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                                    Text('${pct.round()}%', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
                                  ],
                                ),
                                const SizedBox(height: 4),
                                ClipRRect(
                                  borderRadius: BorderRadius.circular(6),
                                  child: LinearProgressIndicator(
                                    value: pct / 100.0,
                                    minHeight: 10,
                                    backgroundColor: StudyMateColors.creamWhite,
                                    valueColor: const AlwaysStoppedAnimation(StudyMateColors.mintGreen),
                                  ),
                                ),
                              ],
                            ),
                          );
                        }),
                      ],
                    ),
                  ),
                ],
              ],
            ),
    );
  }
}

class _StatCard extends StatelessWidget {
  final Color color;
  final String title;
  final String value;

  const _StatCard({required this.color, required this.title, required this.value});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: StudyMateColors.charcoal, width: 2),
        boxShadow: const [BoxShadow(color: StudyMateColors.charcoal, offset: Offset(4, 4))],
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15)),
          Text(value, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 22)),
        ],
      ),
    );
  }
}
