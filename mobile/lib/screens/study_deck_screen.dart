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
  bool _loading = true;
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
    } catch (_) {} finally {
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

  Future<void> _rate(String rating) async {
    if (_cards.isEmpty) return;
    final card = _cards[_index];
    try {
      final res = await ref.read(apiClientProvider).submitReview(card['id'], rating);
      setState(() => _feedback = 'Next review in ${res['interval_days']}d (+${res['xp_earned']} XP)');
      Future.delayed(const Duration(milliseconds: 600), () {
        if (!mounted) return;
        if (_index < _cards.length - 1) {
          _flipCtrl.reset();
          setState(() {
            _flipped = false;
            _index++;
            _feedback = null;
          });
        }
      });
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    final current = _cards.isNotEmpty ? _cards[_index] : null;
    return MobileAppShell(
      title: 'Study Deck',
      subtitle: 'Tap card to flip & rate recall',
      currentPath: '/study',
      child: _loading
          ? const Center(child: Padding(padding: EdgeInsets.all(32), child: CircularProgressIndicator()))
          : current == null
              ? Container(
                  padding: const EdgeInsets.all(24),
                  decoration: BoxDecoration(color: StudyMateColors.surfaceWhite, borderRadius: BorderRadius.circular(28)),
                  child: const Text('No flashcards available yet. Generate a deck first!'),
                )
              : Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      'Card ${_index + 1} of ${_cards.length}',
                      style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13),
                    ),
                    const SizedBox(height: 12),
                    GestureDetector(
                      onTap: _toggleFlip,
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
                              height: 280,
                              padding: const EdgeInsets.all(24),
                              decoration: BoxDecoration(
                                color: isBack ? StudyMateColors.warmPeach : StudyMateColors.surfaceWhite,
                                borderRadius: BorderRadius.circular(32),
                              ),
                              child: isBack
                                  ? Transform(
                                      alignment: Alignment.center,
                                      transform: Matrix4.identity()..rotateY(math.pi),
                                      child: Column(
                                        mainAxisAlignment: MainAxisAlignment.center,
                                        children: [
                                          Text(
                                            current['answer'] ?? '',
                                            textAlign: TextAlign.center,
                                            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
                                          ),
                                          const SizedBox(height: 10),
                                          Text(
                                            current['simple_explanation'] ?? '',
                                            textAlign: TextAlign.center,
                                            style: const TextStyle(fontSize: 13, color: StudyMateColors.onSurfaceMuted),
                                          ),
                                        ],
                                      ),
                                    )
                                  : Column(
                                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                      children: [
                                        Align(
                                          alignment: Alignment.centerLeft,
                                          child: Container(
                                            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                                            decoration: BoxDecoration(
                                              color: StudyMateColors.coralSoft,
                                              borderRadius: BorderRadius.circular(9999),
                                            ),
                                            child: Text(
                                              '${current['topic'] ?? 'General'}',
                                              style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700),
                                            ),
                                          ),
                                        ),
                                        Text(
                                          current['question'] ?? '',
                                          textAlign: TextAlign.center,
                                          style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800),
                                        ),
                                        const Text('Tap to flip', style: TextStyle(fontSize: 12, color: StudyMateColors.onSurfaceMuted)),
                                      ],
                                    ),
                            ),
                          );
                        },
                      ),
                    ),
                    if (_feedback != null) ...[
                      const SizedBox(height: 12),
                      Text(_feedback!, textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700, color: StudyMateColors.tealDeep)),
                    ],
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        _RateBtn(label: 'Again', color: StudyMateColors.coralSoft, onTap: () => _rate('again')),
                        const SizedBox(width: 8),
                        _RateBtn(label: 'Hard', color: StudyMateColors.warmOrangeSoft, onTap: () => _rate('hard')),
                        const SizedBox(width: 8),
                        _RateBtn(label: 'Good', color: StudyMateColors.pastelPink, onTap: () => _rate('good')),
                        const SizedBox(width: 8),
                        _RateBtn(label: 'Easy', color: StudyMateColors.mintGreen, onTap: () => _rate('easy')),
                      ],
                    ),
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
        borderRadius: BorderRadius.circular(9999),
        child: Container(
          height: 46,
          alignment: Alignment.center,
          decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(9999)),
          child: Text(label, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
        ),
      ),
    );
  }
}
