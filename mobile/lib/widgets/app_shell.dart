import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../core/theme.dart';

class MobileAppShell extends StatelessWidget {
  final String title;
  final String? subtitle;
  final String currentPath;
  final Widget child;

  const MobileAppShell({
    super.key,
    required this.title,
    this.subtitle,
    required this.currentPath,
    required this.child,
  });

  static const _tabs = [
    (path: '/dashboard', icon: Icons.dashboard_rounded, label: 'Dashboard'),
    (path: '/generator', icon: Icons.auto_awesome_rounded, label: 'Generator'),
    (path: '/study', icon: Icons.layers_rounded, label: 'Study Deck'),
    (path: '/mememind', icon: Icons.emoji_emotions_rounded, label: 'MemeMind'),
    (path: '/quiz', icon: Icons.emoji_events_rounded, label: 'Quiz Arena'),
    (path: '/analytics', icon: Icons.bar_chart_rounded, label: 'Analytics'),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: StudyMateColors.creamWhite,
      body: SafeArea(
        bottom: false,
        child: Stack(
          children: [
            Column(
              children: [
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
                  child: Row(
                    children: [
                      GestureDetector(
                        onTap: () => context.go('/'),
                        child: Container(
                          width: 44,
                          height: 44,
                          decoration: const BoxDecoration(
                            color: StudyMateColors.surfaceWhite,
                            shape: BoxShape.circle,
                          ),
                          child: const Icon(Icons.menu_book_rounded, color: StudyMateColors.charcoal, size: 20),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              title,
                              style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                            if (subtitle != null)
                              Text(
                                subtitle!,
                                style: const TextStyle(
                                  fontSize: 12,
                                  color: StudyMateColors.onSurfaceMuted,
                                ),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                Expanded(
                  child: SingleChildScrollView(
                    padding: const EdgeInsets.fromLTRB(16, 8, 16, 104),
                    child: child,
                  ),
                ),
              ],
            ),

            // Floating Charcoal Bottom Pill Dock
            Positioned(
              left: 12,
              right: 12,
              bottom: 14,
              child: SafeArea(
                top: false,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
                  decoration: BoxDecoration(
                    color: StudyMateColors.charcoal,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: StudyMateColors.charcoal, width: 2),
                    boxShadow: const [
                      BoxShadow(
                        color: StudyMateColors.charcoal,
                        offset: Offset(4, 4),
                      ),
                    ],
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceAround,
                    children: _tabs.map((tab) {
                      final active = currentPath.startsWith(tab.path);
                      return Semantics(
                        label: tab.label,
                        button: true,
                        child: InkWell(
                          onTap: () => context.go(tab.path),
                          borderRadius: BorderRadius.circular(9999),
                          child: Container(
                            width: 44,
                            height: 44,
                            decoration: BoxDecoration(
                              color: active ? StudyMateColors.creamWhite : Colors.transparent,
                              shape: BoxShape.circle,
                            ),
                            child: Icon(
                              tab.icon,
                              size: 20,
                              color: active
                                  ? StudyMateColors.charcoal
                                  : StudyMateColors.creamWhite.withValues(alpha: 0.78),
                            ),
                          ),
                        ),
                      );
                    }).toList(),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
