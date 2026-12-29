import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../core/theme.dart';
import '../providers/auth_provider.dart';

class LandingScreen extends ConsumerWidget {
  const LandingScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final auth = ref.watch(authProvider);

    return Scaffold(
      backgroundColor: StudyMateColors.creamWhite,
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Compact Header
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    children: [
                      Container(
                        width: 40,
                        height: 40,
                        decoration: const BoxDecoration(
                          color: StudyMateColors.pastelPink,
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(Icons.menu_book_rounded, color: StudyMateColors.charcoal, size: 20),
                      ),
                      const SizedBox(width: 10),
                      const Text(
                        'StudyMate AI',
                        style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
                      ),
                    ],
                  ),
                  ElevatedButton(
                    onPressed: () => context.go(auth.isAuthenticated ? '/dashboard' : '/auth'),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: StudyMateColors.charcoal,
                      foregroundColor: StudyMateColors.creamWhite,
                      shape: const StadiumBorder(),
                      minimumSize: const Size(0, 44),
                    ),
                    child: Text(auth.isAuthenticated ? 'Dashboard' : 'Get Started'),
                  ),
                ],
              ),
              const SizedBox(height: 24),

              // Hero Card
              Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  color: StudyMateColors.pastelPink,
                  borderRadius: BorderRadius.circular(32),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      decoration: BoxDecoration(
                        color: StudyMateColors.surfaceWhite,
                        borderRadius: BorderRadius.circular(9999),
                      ),
                      child: const Text(
                        'AI-Powered Personal Study Coach',
                        style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700),
                      ),
                    ),
                    const SizedBox(height: 16),
                    const Text(
                      'Learn Smarter.\nRemember Longer.',
                      style: TextStyle(fontSize: 32, fontWeight: FontWeight.w800, height: 1.18),
                    ),
                    const SizedBox(height: 12),
                    const Text(
                      'Turn PDFs, DOCX files, and notes into interactive 3D flashcards, MemeMind visual hooks, and adaptive quizzes.',
                      style: TextStyle(fontSize: 15, color: StudyMateColors.onSurfaceMuted, height: 1.5),
                    ),
                    const SizedBox(height: 20),
                    SizedBox(
                      width: double.infinity,
                      height: 48,
                      child: ElevatedButton(
                        onPressed: () => context.go(auth.isAuthenticated ? '/generator' : '/auth'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: StudyMateColors.tangerine,
                          foregroundColor: StudyMateColors.charcoal,
                          shape: const StadiumBorder(),
                        ),
                        child: const Text(
                          'Try AI Generator',
                          style: TextStyle(fontWeight: FontWeight.w800),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Neo-Brutalist Marquee Strip
              Container(
                padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 12),
                decoration: BoxDecoration(
                  color: StudyMateColors.lemonYellow,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: StudyMateColors.charcoal, width: 2),
                  boxShadow: const [BoxShadow(color: StudyMateColors.charcoal, offset: Offset(3, 3))],
                ),
                child: SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(
                    children: const [
                      Text('★ UPLOAD PDF, DOCX & TXT', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 12)),
                      SizedBox(width: 16),
                      Text('★ LEARN & PRACTISE MODES', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 12)),
                      SizedBox(width: 16),
                      Text('★ MEMEMIND VISUALS', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 12)),
                      SizedBox(width: 16),
                      Text('★ QUIZ ARENA & XP', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 12)),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),

              // Feature Tiles
              _FeatureTile(
                color: StudyMateColors.warmPeachSoft,
                icon: Icons.auto_awesome_rounded,
                title: 'AI Flashcard Generator',
                subtitle: 'Extract PDF, DOCX & TXT into Q&A decks.',
              ),
              const SizedBox(height: 12),
              _FeatureTile(
                color: StudyMateColors.lavenderSoft,
                icon: Icons.emoji_emotions_rounded,
                title: 'MemeMind Visuals',
                subtitle: 'Concept-matched humorous memory hooks.',
              ),
              const SizedBox(height: 12),
              _FeatureTile(
                color: StudyMateColors.tealSoft,
                icon: Icons.emoji_events_rounded,
                title: 'Quiz Arena & Smart Revision',
                subtitle: 'SM-2 spaced repetition + XP streaks.',
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _FeatureTile extends StatelessWidget {
  final Color color;
  final IconData icon;
  final String title;
  final String subtitle;

  const _FeatureTile({
    required this.color,
    required this.icon,
    required this.title,
    required this.subtitle,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(24),
      ),
      child: Row(
        children: [
          Container(
            width: 44,
            height: 44,
            decoration: const BoxDecoration(
              color: StudyMateColors.surfaceWhite,
              shape: BoxShape.circle,
            ),
            child: Icon(icon, color: StudyMateColors.charcoal),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                const SizedBox(height: 2),
                Text(
                  subtitle,
                  style: const TextStyle(fontSize: 13, color: StudyMateColors.onSurfaceMuted),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
