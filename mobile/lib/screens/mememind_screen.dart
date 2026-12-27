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
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final data = await ref.read(apiClientProvider).getMemes();
      if (mounted) setState(() => _memes = data);
    } catch (_) {} finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return MobileAppShell(
      title: 'MemeMind',
      subtitle: 'Visual memory hooks',
      currentPath: '/mememind',
      child: _loading
          ? const Center(child: Padding(padding: EdgeInsets.all(32), child: CircularProgressIndicator()))
          : _memes.isEmpty
              ? Container(
                  padding: const EdgeInsets.all(24),
                  decoration: BoxDecoration(color: StudyMateColors.lavenderSoft, borderRadius: BorderRadius.circular(28)),
                  child: const Text('No MemeMind visuals yet. Generate one from your web or study deck!'),
                )
              : Column(
                  children: _memes
                      .map(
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
                              Container(
                                height: 140,
                                width: double.infinity,
                                alignment: Alignment.center,
                                padding: const EdgeInsets.all(16),
                                decoration: BoxDecoration(
                                  color: StudyMateColors.lavenderSoft,
                                  borderRadius: BorderRadius.circular(20),
                                ),
                                child: Text(
                                  '"${m['caption'] ?? ''}"',
                                  textAlign: TextAlign.center,
                                  style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15),
                                ),
                              ),
                              const SizedBox(height: 10),
                              Text(
                                m['concept_explanation'] ?? '',
                                style: const TextStyle(fontSize: 13, color: StudyMateColors.onSurfaceMuted),
                              ),
                            ],
                          ),
                        ),
                      )
                      .toList(),
                ),
    );
  }
}
