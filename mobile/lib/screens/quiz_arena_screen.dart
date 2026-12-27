import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/theme.dart';
import '../providers/auth_provider.dart';
import '../widgets/app_shell.dart';

class QuizArenaScreen extends ConsumerStatefulWidget {
  const QuizArenaScreen({super.key});

  @override
  ConsumerState<QuizArenaScreen> createState() => _QuizArenaScreenState();
}

class _QuizArenaScreenState extends ConsumerState<QuizArenaScreen> {
  List<Map<String, dynamic>> _collections = [];
  Map<String, dynamic>? _quiz;
  Map<String, dynamic>? _result;
  final Map<String, int> _answers = {};
  int _qIdx = 0;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadCollections();
  }

  Future<void> _loadCollections() async {
    try {
      final cols = await ref.read(apiClientProvider).getCollections();
      if (mounted) setState(() => _collections = cols);
    } catch (_) {} finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _startQuiz(String setId) async {
    setState(() => _loading = true);
    try {
      final q = await ref.read(apiClientProvider).generateQuiz(setId, 5);
      if (mounted) {
        setState(() {
          _quiz = q;
          _result = null;
          _answers.clear();
          _qIdx = 0;
        });
      }
    } catch (_) {} finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _submit() async {
    if (_quiz == null) return;
    final questions = List<Map<String, dynamic>>.from(_quiz!['questions']);
    final payload = questions
        .map((q) => {'question_id': q['id'], 'selected_index': _answers[q['id']] ?? -1})
        .toList();
    final res = await ref.read(apiClientProvider).submitQuiz(_quiz!['id'], payload);
    if (mounted) setState(() => _result = res);
  }

  @override
  Widget build(BuildContext context) {
    return MobileAppShell(
      title: 'Quiz Arena',
      subtitle: 'Test your knowledge',
      currentPath: '/quiz',
      child: _loading
          ? const Center(child: Padding(padding: EdgeInsets.all(32), child: CircularProgressIndicator()))
          : _result != null
              ? Container(
                  padding: const EdgeInsets.all(24),
                  decoration: BoxDecoration(color: StudyMateColors.lemonYellow, borderRadius: BorderRadius.circular(28)),
                  child: Column(
                    children: [
                      Text(
                        '${_result!['score']} / ${_result!['total_questions']}',
                        style: const TextStyle(fontSize: 32, fontWeight: FontWeight.w800),
                      ),
                      Text('+${_result!['xp_earned']} XP earned!'),
                      const SizedBox(height: 16),
                      ElevatedButton(
                        onPressed: () => setState(() {
                          _quiz = null;
                          _result = null;
                        }),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: StudyMateColors.charcoal,
                          foregroundColor: StudyMateColors.creamWhite,
                          shape: const StadiumBorder(),
                        ),
                        child: const Text('Back to Quiz Setup'),
                      ),
                    ],
                  ),
                )
              : _quiz != null
                  ? _buildActiveQuiz()
                  : _collections.isEmpty
                      ? Container(
                          padding: const EdgeInsets.all(24),
                          decoration: BoxDecoration(color: StudyMateColors.surfaceWhite, borderRadius: BorderRadius.circular(28)),
                          child: const Text('Create a flashcard collection first to start a quiz.'),
                        )
                      : Column(
                          children: _collections
                              .map(
                                (c) => Container(
                                  margin: const EdgeInsets.only(bottom: 10),
                                  padding: const EdgeInsets.all(16),
                                  decoration: BoxDecoration(
                                    color: StudyMateColors.surfaceWhite,
                                    borderRadius: BorderRadius.circular(24),
                                  ),
                                  child: ListTile(
                                    title: Text(c['title'] ?? 'Quiz', style: const TextStyle(fontWeight: FontWeight.w800)),
                                    trailing: ElevatedButton(
                                      onPressed: () => _startQuiz(c['id']),
                                      style: ElevatedButton.styleFrom(
                                        backgroundColor: StudyMateColors.charcoal,
                                        foregroundColor: StudyMateColors.creamWhite,
                                        shape: const StadiumBorder(),
                                      ),
                                      child: const Text('Start'),
                                    ),
                                  ),
                                ),
                              )
                              .toList(),
                        ),
    );
  }

  Widget _buildActiveQuiz() {
    final questions = List<Map<String, dynamic>>.from(_quiz!['questions']);
    final q = questions[_qIdx];
    final options = List<String>.from(q['options']);
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(color: StudyMateColors.surfaceWhite, borderRadius: BorderRadius.circular(28)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text('Question ${_qIdx + 1} of ${questions.length}', style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12)),
          const SizedBox(height: 8),
          Text(q['question'] ?? '', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
          const SizedBox(height: 16),
          ...List.generate(options.length, (i) {
            final selected = _answers[q['id']] == i;
            return Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: OutlinedButton(
                onPressed: () => setState(() => _answers[q['id']] = i),
                style: OutlinedButton.styleFrom(
                  backgroundColor: selected ? StudyMateColors.charcoal : StudyMateColors.creamWhite,
                  foregroundColor: selected ? StudyMateColors.creamWhite : StudyMateColors.charcoal,
                  minimumSize: const Size(double.infinity, 48),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                ),
                child: Align(alignment: Alignment.centerLeft, child: Text(options[i])),
              ),
            );
          }),
          const SizedBox(height: 12),
          ElevatedButton(
            onPressed: _qIdx < questions.length - 1 ? () => setState(() => _qIdx++) : _submit,
            style: ElevatedButton.styleFrom(
              backgroundColor: StudyMateColors.tangerine,
              foregroundColor: StudyMateColors.charcoal,
              minimumSize: const Size(double.infinity, 48),
              shape: const StadiumBorder(),
            ),
            child: Text(_qIdx < questions.length - 1 ? 'Next Question' : 'Submit Quiz'),
          ),
        ],
      ),
    );
  }
}
