import 'package:dio/dio.dart';
import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../core/theme.dart';
import '../providers/auth_provider.dart';
import '../widgets/app_shell.dart';

class GeneratorScreen extends ConsumerStatefulWidget {
  const GeneratorScreen({super.key});

  @override
  ConsumerState<GeneratorScreen> createState() => _GeneratorScreenState();
}

class _GeneratorScreenState extends ConsumerState<GeneratorScreen> {
  final _titleCtrl = TextEditingController();
  final _topicCtrl = TextEditingController();
  final _notesCtrl = TextEditingController();
  PlatformFile? _pickedFile;
  String _difficulty = 'medium';
  int _count = 10;
  bool _generating = false;
  String? _error;

  @override
  void dispose() {
    _titleCtrl.dispose();
    _topicCtrl.dispose();
    _notesCtrl.dispose();
    super.dispose();
  }

  Future<void> _pickFile() async {
    final res = await FilePicker.platform.pickFiles(
      type: FileType.custom,
      allowedExtensions: ['pdf', 'docx', 'txt'],
      withData: true,
    );
    if (res != null && res.files.isNotEmpty) {
      setState(() => _pickedFile = res.files.first);
    }
  }

  Future<void> _generate() async {
    if (_pickedFile == null && _notesCtrl.text.trim().length < 30) {
      setState(() => _error = 'Pick a PDF/DOCX/TXT file or paste at least 30 characters of notes.');
      return;
    }
    setState(() {
      _generating = true;
      _error = null;
    });
    try {
      final form = FormData.fromMap({
        'title': _titleCtrl.text.trim().isEmpty ? 'Study Deck' : _titleCtrl.text.trim(),
        'topic': _topicCtrl.text.trim().isEmpty ? 'General' : _topicCtrl.text.trim(),
        'difficulty': _difficulty,
        'count': _count.toString(),
        if (_notesCtrl.text.trim().isNotEmpty) 'notes': _notesCtrl.text.trim(),
        if (_pickedFile?.bytes != null)
          'file': MultipartFile.fromBytes(_pickedFile!.bytes!, filename: _pickedFile!.name),
      });
      final res = await ref.read(apiClientProvider).generateFlashcards(form);
      if (mounted) {
        context.go('/study?set=${res['set']['id']}');
      }
    } on DioException catch (e) {
      final data = e.response?.data;
      String msg = 'Could not generate flashcards. Please try again.';
      if (data is Map && data['error'] is Map && data['error']['message'] != null) {
        msg = data['error']['message'].toString();
      } else if (e.type == DioExceptionType.receiveTimeout || e.type == DioExceptionType.connectionTimeout) {
        msg = 'The server took too long to respond. Please try again.';
      }
      setState(() => _error = msg);
    } catch (e) {
      setState(() => _error = 'Something went wrong. Please try again.');
    } finally {
      if (mounted) setState(() => _generating = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return MobileAppShell(
      title: 'Generator',
      subtitle: 'Turn notes into AI flashcards',
      currentPath: '/generator',
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: StudyMateColors.surfaceWhite,
              borderRadius: BorderRadius.circular(28),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                TextField(controller: _titleCtrl, decoration: const InputDecoration(labelText: 'Collection Title')),
                const SizedBox(height: 10),
                TextField(controller: _topicCtrl, decoration: const InputDecoration(labelText: 'Topic (e.g., Biology)')),
                const SizedBox(height: 14),
                OutlinedButton.icon(
                  onPressed: _pickFile,
                  icon: const Icon(Icons.upload_file_rounded),
                  label: Text(_pickedFile != null ? _pickedFile!.name : 'Upload PDF, DOCX, or TXT'),
                  style: OutlinedButton.styleFrom(
                    minimumSize: const Size(0, 48),
                    shape: const StadiumBorder(),
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _notesCtrl,
                  maxLines: 4,
                  decoration: const InputDecoration(labelText: 'Or Paste Study Notes'),
                ),
                const SizedBox(height: 14),
                Wrap(
                  spacing: 8,
                  children: ['easy', 'medium', 'hard'].map((d) {
                    final selected = _difficulty == d;
                    return ChoiceChip(
                      label: Text(d.toUpperCase()),
                      selected: selected,
                      onSelected: (_) => setState(() => _difficulty = d),
                    );
                  }).toList(),
                ),
                const SizedBox(height: 10),
                Wrap(
                  spacing: 8,
                  children: [5, 10, 15].map((n) {
                    return ChoiceChip(
                      label: Text('$n cards'),
                      selected: _count == n,
                      onSelected: (_) => setState(() => _count = n),
                    );
                  }).toList(),
                ),
                if (_error != null) ...[
                  const SizedBox(height: 12),
                  Text(_error!, style: const TextStyle(color: StudyMateColors.error, fontSize: 12)),
                ],
                const SizedBox(height: 16),
                SizedBox(
                  height: 48,
                  child: ElevatedButton(
                    onPressed: _generating ? null : _generate,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: StudyMateColors.tangerine,
                      foregroundColor: StudyMateColors.charcoal,
                      shape: const StadiumBorder(),
                    ),
                    child: Text(
                      _generating ? 'Generating with Gemini...' : 'Generate My Flashcards',
                      style: const TextStyle(fontWeight: FontWeight.w800),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
