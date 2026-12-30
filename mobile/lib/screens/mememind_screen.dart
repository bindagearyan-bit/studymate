import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/theme.dart';
import '../providers/auth_provider.dart';
import '../widgets/app_shell.dart';

class MemeMindScreen extends ConsumerStatefulWidget {
  const MemeMindScreen({super.key});

  @override
  ConsumerState<MemeMindScreen> createState() => _MemeMindScreenState();
}

class _MemeMindScreenState extends ConsumerState<MemeMindScreen> {
  List<Map<String, dynamic>> _memes = [];
  List<Map<String, dynamic>> _cards = [];
  String? _selectedCardId;
  bool _loading = true;
  bool _generating = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final api = ref.read(apiClientProvider);
      final results = await Future.wait([api.getMemes(), api.getFlashcards()]);
      final data = results[0];
      final cards = results[1];
      if (mounted) {
        setState(() {
          _memes = data
              .where((m) {
                final url = (m['image_url'] ?? '').toString();
                return url.isNotEmpty && !url.startsWith('data:');
              })
              .toList();
          _cards = cards;
          if (_selectedCardId == null && cards.isNotEmpty) {
            _selectedCardId = cards.first['id']?.toString();
          }
        });
      }
    } catch (_) {
      if (mounted) setState(() => _error = 'Could not load MemeMind visuals.');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _generateMeme() async {
    if (_selectedCardId == null || _generating) return;
    setState(() {
      _generating = true;
      _error = null;
    });
    try {
      final created = await ref.read(apiClientProvider).generateMeme(_selectedCardId!);
      if (mounted) {
        setState(() {
          _memes = [
            created,
            ..._memes.where((m) => m['id'] != created['id']),
          ];
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() => _error = 'Could not generate meme. Please try again.');
      }
    } finally {
      if (mounted) setState(() => _generating = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return MobileAppShell(
      title: 'MemeMind',
      subtitle: 'See and understand tough concepts through educational memes.',
      currentPath: '/mememind',
      child: _loading
          ? const Center(child: Padding(padding: EdgeInsets.all(32), child: CircularProgressIndicator()))
          : Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                if (_error != null)
                  Container(
                    margin: const EdgeInsets.only(bottom: 12),
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: const Color(0xFFFDE8E8),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: StudyMateColors.charcoal, width: 2),
                    ),
                    child: Text(
                      _error!,
                      style: const TextStyle(
                        color: Color(0xFF9B1C1C),
                        fontWeight: FontWeight.w700,
                        fontSize: 13,
                      ),
                    ),
                  ),
                Container(
                  margin: const EdgeInsets.only(bottom: 16),
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: StudyMateColors.lavender,
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: StudyMateColors.charcoal, width: 2),
                    boxShadow: const [
                      BoxShadow(color: StudyMateColors.charcoal, offset: Offset(4, 4)),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      const Text(
                        'SELECT A CONCEPT TO MEME',
                        style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800),
                      ),
                      const SizedBox(height: 8),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12),
                        decoration: BoxDecoration(
                          color: StudyMateColors.surfaceWhite,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: StudyMateColors.charcoal, width: 2),
                        ),
                        child: DropdownButtonHideUnderline(
                          child: DropdownButton<String>(
                            isExpanded: true,
                            value: _selectedCardId,
                            hint: const Text('No flashcards yet'),
                            items: _cards.map((c) {
                              final topic = (c['topic'] ?? 'General').toString();
                              final q = (c['question'] ?? '').toString();
                              return DropdownMenuItem<String>(
                                value: c['id']?.toString(),
                                child: Text(
                                  '[$topic] $q',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
                                ),
                              );
                            }).toList(),
                            onChanged: _generating
                                ? null
                                : (val) => setState(() => _selectedCardId = val),
                          ),
                        ),
                      ),
                      const SizedBox(height: 12),
                      ElevatedButton.icon(
                        onPressed: (_cards.isEmpty || _generating) ? null : _generateMeme,
                        icon: _generating
                            ? const SizedBox(
                                width: 16,
                                height: 16,
                                child: CircularProgressIndicator(strokeWidth: 2),
                              )
                            : const Icon(Icons.auto_awesome_rounded, size: 18),
                        label: Text(_generating ? 'Generating Meme...' : 'Generate Topic Meme'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFFFFE45C),
                          foregroundColor: StudyMateColors.charcoal,
                          padding: const EdgeInsets.symmetric(vertical: 14),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(12),
                            side: const BorderSide(color: StudyMateColors.charcoal, width: 2),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                if (_memes.isEmpty)
                  Container(
                    padding: const EdgeInsets.all(24),
                    decoration: BoxDecoration(
                      color: StudyMateColors.lavenderSoft,
                      borderRadius: BorderRadius.circular(28),
                    ),
                    child: const Text('No MemeMind visuals yet. Select a concept above and tap Generate Topic Meme!'),
                  )
                else
                  ..._memes.map(
                        (m) => Container(
                          margin: const EdgeInsets.only(bottom: 14),
                          padding: const EdgeInsets.all(18),
                          decoration: BoxDecoration(
                            color: StudyMateColors.surfaceWhite,
                            borderRadius: BorderRadius.circular(28),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              if ((m['image_url'] ?? '').toString().isNotEmpty)
                                ClipRRect(
                                  borderRadius: BorderRadius.circular(18),
                                  child: Image.network(
                                    m['image_url'],
                                    width: double.infinity,
                                    height: 200,
                                    fit: BoxFit.contain,
                                    errorBuilder: (_, __, ___) => const SizedBox.shrink(),
                                  ),
                                ),
                              const SizedBox(height: 10),
                              Text(
                                m['caption'] ?? '',
                                style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15),
                              ),
                            ],
                          ),
                        ),
                      ),
              ],
            ),
    );
  }
}
