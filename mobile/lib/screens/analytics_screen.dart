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
    } catch (_) {} finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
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
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(24)),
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
