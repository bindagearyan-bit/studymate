import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/theme.dart';
import '../providers/auth_provider.dart';
import '../widgets/app_shell.dart';

class StudyDeckScreen extends ConsumerStatefulWidget {
  final String? setId;
  const StudyDeckScreen({super.key, this.setId});

  @override
  ConsumerState<StudyDeckScreen> createState() => _StudyDeckScreenState();
}

class _StudyDeckScreenState extends ConsumerState<StudyDeckScreen> with SingleTickerProviderStateMixin {
  List<Map<String, dynamic>> _cards = [];
  int _index = 0;
  bool _flipped = false;
  bool _isLearnMode = true;
  bool _loading = true;
  bool _submitting = false;
  String? _feedback;

  late final AnimationController _flipCtrl;

  @override
  void initState() {
    super.initState();
    _flipCtrl = AnimationController(vsync: this, duration: const Duration(milliseconds: 500));
    _load();
  }

  @override
  void dispose() {
    _flipCtrl.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final data = await ref.read(apiClientProvider).getFlashcards(setId: widget.setId);
      if (mounted) setState(() => _cards = data);
    } catch (_) {
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _toggleFlip() {
    setState(() => _flipped = !_flipped);
    if (_flipped) {
      _flipCtrl.forward();
    } else {
      _flipCtrl.reverse();
    }
  }

  void _goToCard(int nextIndex) {
    if (nextIndex < 0 || nextIndex >= _cards.length) return;
    _flipCtrl.reset();
    setState(() {
      _flipped = false;
      _index = nextIndex;
      _feedback = null;
    });
  }

  void _onHorizontalSwipe(DragEndDetails details) {
    final v = details.primaryVelocity ?? 0;
    if (v < -250 && _index < _cards.length - 1) {
      _goToCard(_index + 1);
    } else if (v > 250 && _index > 0) {
      _goToCard(_index - 1);
    }
  }

  Future<void> _rate(String rating) async {
    if (_cards.isEmpty || _submitting) return;
    setState(() => _submitting = true);
    final card = _cards[_index];
    try {
      final res = await ref.read(apiClientProvider).submitReview(card['id'], rating);
      if (mounted) {
        setState(() => _feedback = 'Next review in ${res['interval_days']}d (+${res['xp_earned']} XP)');
      }
      await Future.delayed(const Duration(milliseconds: 550));
      if (!mounted) return;
      if (_index < _cards.length - 1) {
        _goToCard(_index + 1);
      }
    } catch (_) {
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final current = _cards.isNotEmpty ? _cards[_index] : null;
    return MobileAppShell(
      title: 'Study Deck',
      subtitle: _isLearnMode ? 'Learn concepts first' : 'Tap card to flip & rate recall',
      currentPath: '/study',
      child: _loading
          ? const Center(child: Padding(padding: EdgeInsets.all(32), child: CircularProgressIndicator()))
          : current == null
              ? Container(
                  padding: const EdgeInsets.all(24),
                  decoration: BoxDecoration(
                    color: StudyMateColors.surfaceWhite,
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: StudyMateColors.charcoal, width: 2),
                  ),
                  child: const Text('No study cards available yet. Generate a deck first!'),
                )
              : Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // 1. Learn vs 2. Practise Switcher
                    Row(
                      children: [
                        Expanded(
                          child: InkWell(
                            onTap: () => setState(() {
                              _isLearnMode = true;
                              _flipped = false;
                            }),
                            child: Container(
                              height: 42,
                              alignment: Alignment.center,
                              decoration: BoxDecoration(
                                color: _isLearnMode ? StudyMateColors.lemonYellow : StudyMateColors.surfaceWhite,
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(color: StudyMateColors.charcoal, width: 2),
                              ),
                              child: const Text('1. Learn', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: InkWell(
                            onTap: () => setState(() {
                              _isLearnMode = false;
                              _flipped = false;
                            }),
                            child: Container(
                              height: 42,
                              alignment: Alignment.center,
                              decoration: BoxDecoration(
                                color: !_isLearnMode ? StudyMateColors.mintGreen : StudyMateColors.surfaceWhite,
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(color: StudyMateColors.charcoal, width: 2),
                              ),
                              child: const Text('2. Practise', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Text(
                      'Card ${_index + 1} of ${_cards.length}',
                      style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13),
                    ),
                    const SizedBox(height: 10),
                    if (_isLearnMode) ...[
                      Container(
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          color: StudyMateColors.surfaceWhite,
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: StudyMateColors.charcoal, width: 2),
                          boxShadow: const [BoxShadow(color: StudyMateColors.charcoal, offset: Offset(4, 4))],
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                              decoration: BoxDecoration(
                                color: StudyMateColors.lemonYellow,
                                borderRadius: BorderRadius.circular(8),
                                border: Border.all(color: StudyMateColors.charcoal, width: 1.5),
                              ),
                              child: Text('${current['topic'] ?? 'General'}', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w800)),
                            ),
                            const SizedBox(height: 12),
                            Text(current['question'] ?? '', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                            const SizedBox(height: 12),
                            Container(
                              width: double.infinity,
                              padding: const EdgeInsets.all(14),
                              decoration: BoxDecoration(
                                color: StudyMateColors.mintGreen,
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(color: StudyMateColors.charcoal, width: 1.5),
                              ),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(current['answer'] ?? '', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14)),
                                  if ((current['simple_explanation'] ?? '').toString().isNotEmpty) ...[
                                    const SizedBox(height: 6),
                                    Text(current['simple_explanation'], style: const TextStyle(fontSize: 13)),
                                  ],
                                ],
                              ),
                            ),
                            if ((current['example'] ?? '').toString().isNotEmpty) ...[
                              const SizedBox(height: 10),
                              Container(
                                width: double.infinity,
                                padding: const EdgeInsets.all(12),
                                decoration: BoxDecoration(
                                  color: StudyMateColors.skyBlueSoft,
                                  borderRadius: BorderRadius.circular(12),
                                  border: Border.all(color: StudyMateColors.charcoal, width: 1.5),
                                ),
                                child: Text('Example: ${current['example']}', style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                              ),
                            ],
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      Row(
                        children: [
                          Expanded(
                            child: OutlinedButton(
                              onPressed: _index > 0 ? () => setState(() => _index--) : null,
                              child: const Text('Previous'),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: ElevatedButton(
                              onPressed: () {
                                if (_index < _cards.length - 1) {
                                  setState(() => _index++);
                                } else {
                                  setState(() {
                                    _isLearnMode = false;
                                    _index = 0;
                                  });
                                }
                              },
                              style: ElevatedButton.styleFrom(
                                backgroundColor: StudyMateColors.lemonYellow,
                                foregroundColor: StudyMateColors.charcoal,
                              ),
                              child: Text(_index < _cards.length - 1 ? 'Next Concept' : 'Ready to Practise'),
                            ),
                          ),
                        ],
                      ),
                    ] else ...[
                      GestureDetector(
                        onTap: _toggleFlip,
                        onHorizontalDragEnd: _onHorizontalSwipe,
                        child: AnimatedBuilder(
                          animation: _flipCtrl,
                          builder: (context, _) {
                            final angle = _flipCtrl.value * math.pi;
                            final isBack = angle > math.pi / 2;
                            return Transform(
                              alignment: Alignment.center,
                              transform: Matrix4.identity()
                                ..setEntry(3, 2, 0.001)
                                ..rotateY(angle),
                              child: Container(
                                height: 270,
                                padding: const EdgeInsets.all(20),
                                decoration: BoxDecoration(
                                  color: isBack ? StudyMateColors.mintGreen : StudyMateColors.surfaceWhite,
                                  borderRadius: BorderRadius.circular(20),
                                  border: Border.all(color: StudyMateColors.charcoal, width: 2),
                                  boxShadow: const [BoxShadow(color: StudyMateColors.charcoal, offset: Offset(4, 4))],
                                ),
                                child: isBack
                                    ? Transform(
                                        alignment: Alignment.center,
                                        transform: Matrix4.identity()..rotateY(math.pi),
                                        child: Scrollbar(
                                          thumbVisibility: true,
                                          child: SingleChildScrollView(
                                            physics: const BouncingScrollPhysics(),
                                            child: ConstrainedBox(
                                              constraints: const BoxConstraints(minHeight: 226),
                                              child: Column(
                                                mainAxisAlignment: MainAxisAlignment.center,
                                                children: [
                                                  Text(current['answer'] ?? '', textAlign: TextAlign.center, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800)),
                                                  if ((current['simple_explanation'] ?? '').toString().isNotEmpty) ...[
                                                    const SizedBox(height: 10),
                                                    Text(current['simple_explanation'] ?? '', textAlign: TextAlign.center, style: const TextStyle(fontSize: 13)),
                                                  ],
                                                ],
                                              ),
                                            ),
                                          ),
                                        ),
                                      )
                                    : Scrollbar(
                                        thumbVisibility: true,
                                        child: SingleChildScrollView(
                                          physics: const BouncingScrollPhysics(),
                                          child: ConstrainedBox(
                                            constraints: const BoxConstraints(minHeight: 226),
                                            child: Column(
                                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                              children: [
                                                Align(
                                                  alignment: Alignment.centerLeft,
                                                  child: Container(
                                                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                                                    decoration: BoxDecoration(
                                                      color: StudyMateColors.coralSoft,
                                                      borderRadius: BorderRadius.circular(8),
                                                      border: Border.all(color: StudyMateColors.charcoal, width: 1.5),
                                                    ),
                                                    child: Text('${current['topic'] ?? 'General'}', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
                                                  ),
                                                ),
                                                Padding(
                                                  padding: const EdgeInsets.symmetric(vertical: 12),
                                                  child: Text(current['question'] ?? '', textAlign: TextAlign.center, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                                                ),
                                                const Text('Tap to flip • Swipe for next', style: TextStyle(fontSize: 12, color: StudyMateColors.onSurfaceMuted)),
                                              ],
                                            ),
                                          ),
                                        ),
                                      ),
                              ),
                            );
                          },
                        ),
                      ),
                      if (_feedback != null) ...[
                        const SizedBox(height: 10),
                        Text(_feedback!, textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700)),
                      ],
                      const SizedBox(height: 12),
                      const Text(
                        'How well did you remember?',
                        textAlign: TextAlign.center,
                        style: TextStyle(fontWeight: FontWeight.w800, fontSize: 14),
                      ),
                      const SizedBox(height: 2),
                      const Text(
                        'Your rating decides when this card appears again.',
                        textAlign: TextAlign.center,
                        style: TextStyle(fontSize: 11, color: StudyMateColors.onSurfaceMuted),
                      ),
                      const SizedBox(height: 10),
                      Row(
                        children: [
                          _RateBtn(label: 'Again', color: StudyMateColors.coralSoft, onTap: () => _rate('again')),
                          const SizedBox(width: 8),
                          _RateBtn(label: 'Hard', color: StudyMateColors.lemonYellow, onTap: () => _rate('hard')),
                          const SizedBox(width: 8),
                          _RateBtn(label: 'Good', color: StudyMateColors.skyBlueSoft, onTap: () => _rate('good')),
                          const SizedBox(width: 8),
                          _RateBtn(label: 'Easy', color: StudyMateColors.mintGreen, onTap: () => _rate('easy')),
                        ],
                      ),
                    ],
                  ],
                ),
    );
  }
}

class _RateBtn extends StatelessWidget {
  final String label;
  final Color color;
  final VoidCallback onTap;

  const _RateBtn({required this.label, required this.color, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Container(
          height: 46,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: color,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: StudyMateColors.charcoal, width: 2),
          ),
          child: Text(label, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
        ),
      ),
    );
  }
}
