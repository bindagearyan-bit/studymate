import 'package:dio/dio.dart';
import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/theme.dart';
import '../providers/auth_provider.dart';
import '../widgets/app_shell.dart';

class ExamReadyScreen extends ConsumerStatefulWidget {
  const ExamReadyScreen({super.key});

  @override
  ConsumerState<ExamReadyScreen> createState() => _ExamReadyScreenState();
}

class _ExamReadyScreenState extends ConsumerState<ExamReadyScreen> {
  String _examType = 'ESE';
  int _marks = 6;
  final _subjectCtrl = TextEditingController();
  final _questionCtrl = TextEditingController();
  final _notesCtrl = TextEditingController();
  PlatformFile? _pickedFile;
  bool _generating = false;
  String? _error;
  Map<String, dynamic>? _answer;

  @override
  void dispose() {
    _subjectCtrl.dispose();
    _questionCtrl.dispose();
    _notesCtrl.dispose();
    super.dispose();
  }

  Future<void> _pickFile() async {
    final res = await FilePicker.pickFiles(
      type: FileType.custom,
      allowedExtensions: ['pdf', 'docx', 'txt', 'pptx'],
    );
    if (res.isNotEmpty) {
      setState(() => _pickedFile = res.first);
    }
  }

  Future<void> _generate() async {
    if (_questionCtrl.text.trim().isEmpty) {
      setState(() => _error = 'Please enter an exam question or topic.');
      return;
    }
    setState(() {
      _generating = true;
      _error = null;
    });
    try {
      final form = FormData.fromMap({
        'exam_type': _examType,
        'subject': _subjectCtrl.text.trim().isEmpty ? 'General' : _subjectCtrl.text.trim(),
        'marks': _marks.toString(),
        'style': 'simple_english',
        'question': _questionCtrl.text.trim(),
        if (_notesCtrl.text.trim().isNotEmpty) 'notes': _notesCtrl.text.trim(),
        if (_pickedFile?.path != null)
          'file': await MultipartFile.fromFile(_pickedFile!.path!, filename: _pickedFile!.name),
      });
      final res = await ref.read(apiClientProvider).generateExamReady(form);
      if (mounted) setState(() => _answer = res);
    } on DioException catch (e) {
      String msg = 'Could not generate exam answer. Please try again.';
      if (e.type == DioExceptionType.connectionTimeout ||
          e.type == DioExceptionType.receiveTimeout ||
          e.type == DioExceptionType.sendTimeout) {
        msg = 'The request took too long. Please try again.';
      } else if (e.type == DioExceptionType.connectionError) {
        msg = 'No internet connection. Please check your network.';
      } else if (e.response?.statusCode == 401) {
        msg = 'Your session has expired. Please sign in again.';
      } else {
        final data = e.response?.data;
        if (data is Map) {
          final err = data['error'];
          if (err is Map && err['message'] != null) {
            msg = err['message'].toString();
          } else if (data['detail'] != null) {
            msg = data['detail'].toString();
          }
        }
      }
      if (mounted) setState(() => _error = msg);
    } catch (_) {
      if (mounted) setState(() => _error = 'Could not generate exam answer.');
    } finally {
      if (mounted) setState(() => _generating = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return MobileAppShell(
      title: 'ExamReady',
      subtitle: 'MSE & ESE university exam answers',
      currentPath: '/examready',
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Container(
            padding: const EdgeInsets.all(16),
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
                  children: ['MSE', 'ESE'].map((t) {
                    final selected = _examType == t;
                    return Expanded(
                      child: Padding(
                        padding: EdgeInsets.only(right: t == 'MSE' ? 8 : 0),
                        child: ChoiceChip(
                          label: Center(child: Text('$t Exam')),
                          selected: selected,
                          onSelected: (_) => setState(() => _examType = t),
                          selectedColor: t == 'MSE' ? const Color(0xFFFFE45C) : const Color(0xFF8BD5F5),
                          backgroundColor: StudyMateColors.creamWhite,
                          side: const BorderSide(color: StudyMateColors.charcoal, width: 1.5),
                        ),
                      ),
                    );
                  }).toList(),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _subjectCtrl,
                  decoration: const InputDecoration(
                    labelText: 'Subject (e.g. DBMS, OS)',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 10),
                Wrap(
                  spacing: 8,
                  children: [2, 4, 6, 8, 10].map((m) {
                    return ChoiceChip(
                      label: Text('${m}M'),
                      selected: _marks == m,
                      onSelected: (_) => setState(() => _marks = m),
                      selectedColor: const Color(0xFFB8E6C9),
                      backgroundColor: StudyMateColors.creamWhite,
                    );
                  }).toList(),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: _questionCtrl,
                  maxLines: 2,
                  decoration: const InputDecoration(
                    labelText: 'Exam Question / Topic',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 10),
                OutlinedButton.icon(
                  onPressed: _pickFile,
                  icon: const Icon(Icons.upload_file_rounded, size: 18),
                  label: Text(_pickedFile?.name ?? 'Upload Notes (PDF/DOCX/TXT)'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: _notesCtrl,
                  maxLines: 2,
                  decoration: const InputDecoration(
                    labelText: 'Or paste notes (optional)',
                    border: OutlineInputBorder(),
                  ),
                ),
                if (_error != null) ...[
                  const SizedBox(height: 10),
                  Text(_error!, style: const TextStyle(color: Colors.red, fontWeight: FontWeight.w700)),
                ],
                const SizedBox(height: 14),
                ElevatedButton.icon(
                  onPressed: _generating ? null : _generate,
                  icon: _generating
                      ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2))
                      : const Icon(Icons.auto_awesome_rounded, size: 18),
                  label: Text(_generating ? 'Generating...' : 'Generate Exam Answer'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFFFFE45C),
                    foregroundColor: StudyMateColors.charcoal,
                    padding: const EdgeInsets.symmetric(vertical: 14),
                  ),
                ),
              ],
            ),
          ),
          if (_answer != null) ...[
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: StudyMateColors.surfaceWhite,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: StudyMateColors.charcoal, width: 2),
                boxShadow: const [BoxShadow(color: StudyMateColors.charcoal, offset: Offset(4, 4))],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '${_answer!['exam_type']} • ${_answer!['marks']} Marks • ${_answer!['estimated_length'] ?? ''}',
                    style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w800),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    (_answer!['question'] ?? '').toString(),
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800),
                  ),
                  const Divider(height: 20),
                  const Text('Introduction', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
                  const SizedBox(height: 4),
                  Text((_answer!['introduction'] ?? '').toString()),
                  const SizedBox(height: 12),
                  const Text('Key Points', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
                  const SizedBox(height: 4),
                  ...((_answer!['key_points'] as List?) ?? []).asMap().entries.map(
                        (e) => Padding(
                          padding: const EdgeInsets.only(bottom: 4),
                          child: Text('${e.key + 1}. ${e.value}'),
                        ),
                      ),
                  const SizedBox(height: 12),
                  const Text('Example / Comparison', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
                  const SizedBox(height: 4),
                  Text((_answer!['example_or_table'] ?? '').toString()),
                  const SizedBox(height: 12),
                  const Text('Conclusion', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
                  const SizedBox(height: 4),
                  Text((_answer!['conclusion'] ?? '').toString()),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }
}
