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
  bool _reviewing = false;
  int _reviewIdx = 0;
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
          _reviewing = false;
          _reviewIdx = 0;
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
              ? (_reviewing ? _buildAnswerReview() : _buildResultCard())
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

  Widget _buildResultCard() {
    final total = (_result!['total_questions'] as num?)?.toInt() ?? 0;
    final score = (_result!['score'] as num?)?.toInt() ?? 0;
    final questions = List<Map<String, dynamic>>.from(_quiz?['questions'] ?? []);
    final unanswered = questions.where((q) => _answers[q['id']] == null).length;
    final wrong = (total - score - unanswered).clamp(0, total);

    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: StudyMateColors.lemonYellow,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: StudyMateColors.charcoal, width: 2),
        boxShadow: const [BoxShadow(color: StudyMateColors.charcoal, offset: Offset(4, 4))],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            '$score / $total',
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 36, fontWeight: FontWeight.w900),
          ),
          Text(
            '+${_result!['xp_earned']} XP earned!',
            textAlign: TextAlign.center,
            style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15),
          ),
          const SizedBox(height: 16),
          Wrap(
            alignment: WrapAlignment.center,
            spacing: 8,
            runSpacing: 8,
            children: [
              _StatChip(label: 'Correct: $score', color: StudyMateColors.mintGreen),
              _StatChip(label: 'Wrong: $wrong', color: StudyMateColors.coralSoft),
              if (unanswered > 0)
                _StatChip(label: 'Unanswered: $unanswered', color: StudyMateColors.surfaceWhite),
            ],
          ),
          const SizedBox(height: 20),
          ElevatedButton.icon(
            onPressed: questions.isEmpty
                ? null
                : () => setState(() {
                      _reviewing = true;
                      _reviewIdx = 0;
                    }),
            icon: const Icon(Icons.fact_check_rounded, size: 18),
            label: const Text('Review My Answers'),
            style: ElevatedButton.styleFrom(
              backgroundColor: StudyMateColors.surfaceWhite,
              foregroundColor: StudyMateColors.charcoal,
              padding: const EdgeInsets.symmetric(vertical: 14),
              side: const BorderSide(color: StudyMateColors.charcoal, width: 2),
            ),
          ),
          const SizedBox(height: 10),
          ElevatedButton(
            onPressed: () => setState(() {
              _quiz = null;
              _result = null;
              _reviewing = false;
            }),
            style: ElevatedButton.styleFrom(
              backgroundColor: StudyMateColors.charcoal,
              foregroundColor: StudyMateColors.creamWhite,
              padding: const EdgeInsets.symmetric(vertical: 14),
            ),
            child: const Text('Back to Quiz Setup'),
          ),
        ],
      ),
    );
  }

  Widget _buildAnswerReview() {
    final questions = List<Map<String, dynamic>>.from(_quiz?['questions'] ?? []);
    if (questions.isEmpty) return _buildResultCard();
    final q = questions[_reviewIdx];
    final options = List<String>.from(q['options'] ?? []);
    final selectedIdx = _answers[q['id']];
    final correctIdx = (q['correct_index'] as num?)?.toInt();
    final isUnanswered = selectedIdx == null;
    final isCorrect = !isUnanswered && correctIdx != null && selectedIdx == correctIdx;
    final explanation = (q['explanation'] ?? '').toString();

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: StudyMateColors.surfaceWhite,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: StudyMateColors.charcoal, width: 2),
        boxShadow: const [BoxShadow(color: StudyMateColors.charcoal, offset: Offset(4, 4))],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Question ${_reviewIdx + 1} of ${questions.length}',
                style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: isUnanswered
                      ? StudyMateColors.lemonYellow
                      : (isCorrect ? StudyMateColors.mintGreen : StudyMateColors.coralSoft),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: StudyMateColors.charcoal, width: 1.5),
                ),
                child: Text(
                  isUnanswered ? 'Unanswered' : (isCorrect ? 'Correct' : 'Incorrect'),
                  style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 12),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            (q['question'] ?? '').toString(),
            style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800),
          ),
          const SizedBox(height: 12),
          ...options.asMap().entries.map((entry) {
            final idx = entry.key;
            final text = entry.value;
            final isThisCorrect = correctIdx == idx;
            final isThisSelected = selectedIdx == idx;
            Color bg = StudyMateColors.creamWhite;
            if (isThisCorrect) {
              bg = StudyMateColors.mintGreen;
            } else if (isThisSelected && !isThisCorrect) {
              bg = StudyMateColors.coralSoft;
            }
            return Container(
              margin: const EdgeInsets.only(bottom: 8),
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: bg,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: StudyMateColors.charcoal, width: isThisCorrect || isThisSelected ? 2 : 1.5),
              ),
              child: Text(text, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
            );
          }),
          if (explanation.isNotEmpty) ...[
            const SizedBox(height: 8),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: StudyMateColors.skyBlueSoft,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: StudyMateColors.charcoal, width: 1.5),
              ),
              child: Text('Explanation: $explanation', style: const TextStyle(fontSize: 13)),
            ),
          ],
          const SizedBox(height: 14),
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: _reviewIdx > 0 ? () => setState(() => _reviewIdx--) : null,
                  child: const Text('Previous'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: ElevatedButton(
                  onPressed: _reviewIdx < questions.length - 1
                      ? () => setState(() => _reviewIdx++)
                      : () => setState(() => _reviewing = false),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: StudyMateColors.lemonYellow,
                    foregroundColor: StudyMateColors.charcoal,
                  ),
                  child: Text(_reviewIdx < questions.length - 1 ? 'Next' : 'Done Review'),
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          TextButton(
            onPressed: () => setState(() {
              _quiz = null;
              _result = null;
              _reviewing = false;
            }),
            child: const Text('Back to Quiz Setup'),
          ),
        ],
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

class _StatChip extends StatelessWidget {
  final String label;
  final Color color;
  const _StatChip({required this.label, required this.color});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: StudyMateColors.charcoal, width: 1.5),
      ),
      child: Text(label, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 12)),
    );
  }
}
