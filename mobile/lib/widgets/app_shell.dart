import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../core/theme.dart';
import '../providers/auth_provider.dart';

class MobileAppShell extends ConsumerStatefulWidget {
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

  @override
  ConsumerState<MobileAppShell> createState() => _MobileAppShellState();
}

class _MobileAppShellState extends ConsumerState<MobileAppShell> {
  static const _defaultAvatar =
      'https://api.dicebear.com/9.x/notionists/png?seed=studymate&backgroundColor=FFE45C';
  String _avatarUrl = _defaultAvatar;

  static const _tabs = [
    (path: '/dashboard', icon: Icons.dashboard_rounded, label: 'Dashboard'),
    (path: '/generator', icon: Icons.auto_awesome_rounded, label: 'Generator'),
    (path: '/study', icon: Icons.layers_rounded, label: 'Study Deck'),
    (path: '/mememind', icon: Icons.emoji_emotions_rounded, label: 'MemeMind'),
    (path: '/quiz', icon: Icons.emoji_events_rounded, label: 'Quiz Arena'),
    (path: '/examready', icon: Icons.school_rounded, label: 'ExamReady'),
    (path: '/analytics', icon: Icons.bar_chart_rounded, label: 'Analytics'),
  ];

  @override
  void initState() {
    super.initState();
    _loadAvatar();
  }

  Future<void> _loadAvatar() async {
    try {
      final me = await ref.read(apiClientProvider).getMe();
      final url = (me['avatar_url'] ?? '').toString();
      if (mounted && url.isNotEmpty) {
        setState(() => _avatarUrl = url.replaceFirst('/svg?', '/png?'));
      }
    } catch (_) {}
  }

  void _openAvatarModal() {
    showDialog<void>(
      context: context,
      barrierDismissible: true,
      builder: (ctx) => _AvatarCustomizeDialog(
        initialUrl: _avatarUrl,
        onSaved: (newUrl) {
          if (mounted) setState(() => _avatarUrl = newUrl);
        },
      ),
    );
  }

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
                              widget.title,
                              style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                            if (widget.subtitle != null)
                              Text(
                                widget.subtitle!,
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
                      GestureDetector(
                        onTap: _openAvatarModal,
                        child: Container(
                          width: 42,
                          height: 42,
                          decoration: BoxDecoration(
                            color: StudyMateColors.lavender,
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(color: StudyMateColors.charcoal, width: 2),
                          ),
                          child: ClipRRect(
                            borderRadius: BorderRadius.circular(10),
                            child: Image.network(
                              _avatarUrl,
                              fit: BoxFit.cover,
                              errorBuilder: (_, __, ___) => const Icon(Icons.person_rounded, size: 20),
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                Expanded(
                  child: SingleChildScrollView(
                    padding: const EdgeInsets.fromLTRB(16, 8, 16, 104),
                    child: widget.child,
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
                      final active = widget.currentPath.startsWith(tab.path);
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

class _AvatarCustomizeDialog extends ConsumerStatefulWidget {
  final String initialUrl;
  final ValueChanged<String> onSaved;

  const _AvatarCustomizeDialog({
    required this.initialUrl,
    required this.onSaved,
  });

  @override
  ConsumerState<_AvatarCustomizeDialog> createState() => _AvatarCustomizeDialogState();
}

class _AvatarCustomizeDialogState extends ConsumerState<_AvatarCustomizeDialog> {
  static const _styles = [
    (id: 'notionists', label: 'Notionists'),
    (id: 'adventurer', label: 'Adventurer'),
    (id: 'avataaars', label: 'Avataaars'),
    (id: 'bottts', label: 'Bottts'),
    (id: 'fun-emoji', label: 'Fun Emoji'),
  ];

  static const _colors = [
    (hex: 'FFE45C', color: Color(0xFFFFE45C)),
    (hex: '8BD5F5', color: Color(0xFF8BD5F5)),
    (hex: 'C6B5FF', color: Color(0xFFC6B5FF)),
    (hex: 'B8E6C9', color: Color(0xFFB8E6C9)),
    (hex: 'FF8066', color: Color(0xFFFF8066)),
  ];

  String _style = 'notionists';
  String _bgHex = 'FFE45C';
  String _seed = 'studymate';
  bool _saving = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    final uri = Uri.tryParse(widget.initialUrl);
    if (uri != null && uri.host.contains('dicebear.com')) {
      final segs = uri.pathSegments;
      if (segs.length >= 2 && _styles.any((s) => s.id == segs[1])) {
        _style = segs[1];
      }
      final s = uri.queryParameters['seed'];
      final bg = uri.queryParameters['backgroundColor'];
      if (s != null && s.isNotEmpty) _seed = s;
      if (bg != null && bg.isNotEmpty) _bgHex = bg;
    }
  }

  String get _previewUrl =>
      'https://api.dicebear.com/9.x/$_style/png?seed=${Uri.encodeComponent(_seed)}&backgroundColor=$_bgHex';

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: !_saving,
      child: Dialog(
        backgroundColor: StudyMateColors.surfaceWhite,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: const BorderSide(color: StudyMateColors.charcoal, width: 2),
        ),
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Customize Avatar',
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
                  ),
                  IconButton(
                    onPressed: _saving ? null : () => Navigator.of(context).pop(),
                    icon: const Icon(Icons.close_rounded),
                  ),
                ],
              ),
              const Divider(color: StudyMateColors.charcoal, thickness: 1.5),
              const SizedBox(height: 12),
              Center(
                child: Container(
                  width: 108,
                  height: 108,
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: StudyMateColors.charcoal, width: 2),
                  ),
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(16),
                    child: Image.network(_previewUrl, fit: BoxFit.cover),
                  ),
                ),
              ),
              const SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  ElevatedButton.icon(
                    onPressed: _saving
                        ? null
                        : () => setState(() {
                              _seed = 'sm-${Random().nextInt(999999)}';
                            }),
                    icon: const Icon(Icons.refresh_rounded, size: 16),
                    label: const Text('Generate Again'),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFFFFE45C),
                      foregroundColor: StudyMateColors.charcoal,
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                    ),
                  ),
                  const SizedBox(width: 8),
                  OutlinedButton.icon(
                    onPressed: _saving
                        ? null
                        : () => setState(() {
                              _style = 'notionists';
                              _bgHex = 'FFE45C';
                              _seed = 'studymate';
                            }),
                    icon: const Icon(Icons.restart_alt_rounded, size: 16),
                    label: const Text('Reset'),
                    style: OutlinedButton.styleFrom(
                      foregroundColor: StudyMateColors.charcoal,
                      side: const BorderSide(color: StudyMateColors.charcoal, width: 1.5),
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              const Text(
                'AVATAR STYLE',
                style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800),
              ),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: _styles.map((s) {
                  final selected = _style == s.id;
                  return ChoiceChip(
                    label: Text(s.label),
                    selected: selected,
                    onSelected: _saving ? null : (_) => setState(() => _style = s.id),
                    selectedColor: const Color(0xFFFFE45C),
                    backgroundColor: StudyMateColors.creamWhite,
                    side: const BorderSide(color: StudyMateColors.charcoal, width: 1.5),
                  );
                }).toList(),
              ),
              const SizedBox(height: 16),
              const Text(
                'BACKGROUND COLOR',
                style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800),
              ),
              const SizedBox(height: 8),
              Row(
                children: _colors.map((c) {
                  final selected = _bgHex == c.hex;
                  return GestureDetector(
                    onTap: _saving ? null : () => setState(() => _bgHex = c.hex),
                    child: Container(
                      width: 36,
                      height: 36,
                      margin: const EdgeInsets.only(right: 10),
                      decoration: BoxDecoration(
                        color: c.color,
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(
                          color: StudyMateColors.charcoal,
                          width: selected ? 3 : 1.5,
                        ),
                      ),
                    ),
                  );
                }).toList(),
              ),
              if (_error != null) ...[
                const SizedBox(height: 10),
                Text(_error!, style: const TextStyle(color: Colors.red, fontSize: 12)),
              ],
              const SizedBox(height: 18),
              ElevatedButton.icon(
                onPressed: _saving
                    ? null
                    : () async {
                        setState(() {
                          _saving = true;
                          _error = null;
                        });
                        try {
                          await ref
                              .read(apiClientProvider)
                              .updateMe({'avatar_url': _previewUrl});
                          widget.onSaved(_previewUrl);
                          if (context.mounted) Navigator.of(context).pop();
                        } catch (_) {
                          if (mounted) {
                            setState(() => _error = 'Could not save avatar. Try again.');
                          }
                        } finally {
                          if (mounted) setState(() => _saving = false);
                        }
                      },
                icon: _saving
                    ? const SizedBox(
                        width: 16,
                        height: 16,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : const Icon(Icons.check_rounded, size: 18),
                label: Text(_saving ? 'Saving...' : 'Save Avatar'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFFB8E6C9),
                  foregroundColor: StudyMateColors.charcoal,
                  padding: const EdgeInsets.symmetric(vertical: 14),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
