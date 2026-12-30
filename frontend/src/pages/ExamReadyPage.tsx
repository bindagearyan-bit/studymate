import React, { useEffect, useState } from 'react';
import {
  GraduationCap,
  FileText,
  Upload,
  Sparkles,
  Copy,
  Check,
  Bookmark,
  Trash2,
  ExternalLink,
  Download,
  Search,
  AlertCircle,
  Printer,
} from 'lucide-react';
import { AppShell } from '../layouts/AppShell';
import { BentoCard } from '../components/ui';
import { apiRequest } from '../services/api';

interface ExamAnswer {
  question: string;
  subject: string;
  exam_type: string;
  marks: number;
  estimated_length: string;
  introduction: string;
  key_points: string[];
  example_or_table: string;
  conclusion: string;
  keywords: string[];
  missing_from_notes?: string | null;
  source_reference?: string | null;
}

interface PyqPaper {
  id: string;
  name: string;
  subject: string;
  exam_type: string;
  year: string;
  view_url: string;
  download_url: string;
}

interface SavedExamAnswer {
  id: string;
  question: string;
  subject: string;
  exam_type: string;
  marks: number;
  answer_json: ExamAnswer;
  created_at: string;
}

export const ExamReadyPage: React.FC = () => {
  const [examType, setExamType] = useState<'MSE' | 'ESE'>('ESE');
  const [subject, setSubject] = useState('');
  const [unit, setUnit] = useState('');
  const [marks, setMarks] = useState<number>(6);
  const [style, setStyle] = useState('simple_english');
  const [question, setQuestion] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState<ExamAnswer | null>(null);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const [papers, setPapers] = useState<PyqPaper[]>([]);
  const [driveUrl, setDriveUrl] = useState('https://drive.google.com/drive/folders/1N2QMVN2CjH6V5SIlSyTijkN3R3F1MJn0');
  const [driveMsg, setDriveMsg] = useState<string | null>(null);
  const [paperQuery, setPaperQuery] = useState('');
  const [history, setHistory] = useState<SavedExamAnswer[]>([]);

  useEffect(() => {
    Promise.all([
      apiRequest<{ papers: PyqPaper[]; folder_url?: string; message?: string }>('/examready/papers').catch(() => null),
      apiRequest<SavedExamAnswer[]>('/examready/history').catch(() => []),
    ]).then(([pRes, hRes]) => {
      if (pRes) {
        setPapers(pRes.papers || []);
        if (pRes.folder_url) setDriveUrl(pRes.folder_url);
        if (pRes.message) setDriveMsg(pRes.message);
      }
      setHistory(hRes || []);
    });
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) {
      setError('Please enter an exam question or topic.');
      return;
    }
    setGenerating(true);
    setError(null);
    setSavedMsg(null);
    try {
      const form = new FormData();
      form.append('exam_type', examType);
      form.append('subject', subject.trim() || 'General');
      form.append('unit', unit.trim());
      form.append('marks', String(marks));
      form.append('style', style);
      form.append('question', question.trim());
      if (notes.trim()) form.append('notes', notes.trim());
      if (file) form.append('file', file);

      const res = await apiRequest<ExamAnswer>('/examready/generate', {
        method: 'POST',
        body: form,
      });
      setAnswer(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate exam answer.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!answer) return;
    const text = [
      `${answer.question} (${answer.exam_type} - ${answer.marks} Marks)`,
      '',
      `Introduction:\n${answer.introduction}`,
      '',
      `Key Points:\n${answer.key_points.map((p, i) => `${i + 1}. ${p}`).join('\n')}`,
      '',
      `Example / Comparison:\n${answer.example_or_table}`,
      '',
      `Conclusion:\n${answer.conclusion}`,
    ].join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = async () => {
    if (!answer || saving) return;
    setSaving(true);
    try {
      const saved = await apiRequest<SavedExamAnswer>('/examready/save', {
        method: 'POST',
        body: JSON.stringify({
          question: answer.question,
          subject: answer.subject,
          exam_type: answer.exam_type,
          marks: answer.marks,
          answer_json: answer,
        }),
      });
      setHistory((prev) => [saved, ...prev]);
      setSavedMsg('Saved to ExamReady History!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save answer.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteHistory = async (id: string) => {
    try {
      await apiRequest(`/examready/${id}`, { method: 'DELETE' });
      setHistory((prev) => prev.filter((h) => h.id !== id));
    } catch {
      // ignore
    }
  };

  const filteredPapers = papers.filter((p) => {
    const q = paperQuery.toLowerCase();
    return !q || p.name.toLowerCase().includes(q) || p.subject.toLowerCase().includes(q);
  });

  return (
    <AppShell
      title="ExamReady"
      subtitle="MSE & ESE exam-oriented answers from your notes + PYQ library."
    >
      {error && (
        <div className="mb-5 bg-nb-error-bg text-nb-error border-2 border-nb-black rounded-lg p-4 text-sm font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: ExamReady Generator Form */}
        <div className="lg:col-span-5 space-y-6">
          <BentoCard className="bg-nb-white space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {(['MSE', 'ESE'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setExamType(type)}
                  className={`py-3 rounded-xl border-2 border-nb-black font-display font-bold text-sm transition-all ${
                    examType === type
                      ? type === 'MSE'
                        ? 'bg-nb-yellow shadow-brutal-sm'
                        : 'bg-nb-blue shadow-brutal-sm'
                      : 'bg-nb-cream hover:bg-nb-white'
                  }`}
                >
                  {type} Exam
                </button>
              ))}
            </div>

            <form onSubmit={handleGenerate} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase block mb-1">Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. DBMS, OS"
                    className="w-full px-3 py-2 rounded-lg border-2 border-nb-black bg-nb-cream text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase block mb-1">Unit (Optional)</label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="e.g. Unit 3"
                    className="w-full px-3 py-2 rounded-lg border-2 border-nb-black bg-nb-cream text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase block mb-1">Marks</label>
                <div className="flex flex-wrap gap-2">
                  {[2, 4, 6, 8, 10].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMarks(m)}
                      className={`px-3 py-1.5 rounded-lg border-2 border-nb-black text-xs font-bold ${
                        marks === m ? 'bg-nb-mint shadow-brutal-sm' : 'bg-nb-cream'
                      }`}
                    >
                      {m}M
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase block mb-1">Answer Style</label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border-2 border-nb-black bg-nb-cream text-sm font-bold"
                >
                  <option value="simple_english">Simple English</option>
                  <option value="easy_memorize">Easy-to-Memorize Format</option>
                  <option value="step_by_step">Step-by-Step Explanation</option>
                  <option value="quick_revision">Quick Revision Version</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase block mb-1">Exam Question / Topic</label>
                <textarea
                  rows={2}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="e.g. Explain normalization forms (1NF, 2NF, 3NF, BCNF) with examples."
                  className="w-full px-3 py-2 rounded-lg border-2 border-nb-black bg-nb-cream text-sm font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase block mb-1">Upload Notes (PDF/DOCX/TXT)</label>
                <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border-2 border-dashed border-nb-black bg-nb-cream cursor-pointer hover:bg-nb-yellow/30 text-xs font-bold">
                  <Upload className="w-4 h-4" />
                  <span>{file ? file.name : 'Choose study material file'}</span>
                  <input
                    type="file"
                    accept=".pdf,.docx,.txt,.pptx"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <div>
                <label className="text-xs font-bold uppercase block mb-1">Or Paste Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Paste key points from your notes..."
                  className="w-full px-3 py-2 rounded-lg border-2 border-nb-black bg-nb-cream text-sm font-medium"
                />
              </div>

              <button
                type="submit"
                disabled={generating}
                className="w-full py-3 rounded-xl border-2 border-nb-black bg-nb-yellow shadow-brutal font-display font-bold text-sm flex items-center justify-center gap-2 hover:-translate-y-0.5 transition-transform disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" />
                <span>{generating ? 'Generating Exam Answer...' : 'Generate Exam-Ready Answer'}</span>
              </button>
            </form>
          </BentoCard>

          {/* PYQ Library */}
          <BentoCard className="bg-nb-lavender space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base flex items-center gap-2">
                <FileText className="w-4 h-4" /> PYQ Library
              </h3>
              <a
                href={driveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold underline inline-flex items-center gap-1"
              >
                Open Drive Folder <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-nb-muted" />
              <input
                type="text"
                value={paperQuery}
                onChange={(e) => setPaperQuery(e.target.value)}
                placeholder="Search papers by subject..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border-2 border-nb-black bg-nb-white text-xs font-bold"
              />
            </div>
            {filteredPapers.length > 0 ? (
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {filteredPapers.map((p) => (
                  <div
                    key={p.id}
                    className="bg-nb-white border-2 border-nb-black rounded-lg p-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{p.name}</p>
                      <span className="text-[11px] text-nb-muted font-bold">
                        {p.exam_type} • {p.year}
                      </span>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <a
                        href={p.view_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded border border-nb-black bg-nb-cream"
                        title="Preview"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href={p.download_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded border border-nb-black bg-nb-yellow"
                        title="Download"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs font-medium text-nb-black/80">
                {driveMsg || 'Open the Google Drive folder above to browse or download original MSE/ESE papers.'}
              </p>
            )}
          </BentoCard>
        </div>

        {/* Right: Structured Exam Answer & Saved History */}
        <div className="lg:col-span-7 space-y-6">
          {answer ? (
            <BentoCard className="bg-nb-white space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-nb-black pb-3">
                <div>
                  <div className="flex flex-wrap gap-2 mb-1.5">
                    <span className="px-2.5 py-0.5 rounded border border-nb-black bg-nb-yellow text-xs font-bold">
                      {answer.exam_type}
                    </span>
                    <span className="px-2.5 py-0.5 rounded border border-nb-black bg-nb-blue text-xs font-bold">
                      {answer.subject}
                    </span>
                    <span className="px-2.5 py-0.5 rounded border border-nb-black bg-nb-mint text-xs font-bold">
                      {answer.marks} Marks • {answer.estimated_length}
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-lg">{answer.question}</h2>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="px-3 py-1.5 rounded-lg border-2 border-nb-black bg-nb-cream text-xs font-bold inline-flex items-center gap-1"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3 py-1.5 rounded-lg border-2 border-nb-black bg-nb-cream text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Printer className="w-3.5 h-3.5" /> PDF
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="px-3 py-1.5 rounded-lg border-2 border-nb-black bg-nb-mint text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Bookmark className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>

              {savedMsg && (
                <div className="bg-nb-mint border-2 border-nb-black rounded-lg px-3 py-2 text-xs font-bold">
                  {savedMsg}
                </div>
              )}

              {answer.missing_from_notes && (
                <div className="bg-nb-yellow/40 border-2 border-nb-black rounded-lg p-3 text-xs font-bold">
                  Note: {answer.missing_from_notes}
                </div>
              )}

              <div className="space-y-3 text-sm leading-relaxed">
                <div>
                  <h4 className="font-display font-bold uppercase text-xs text-nb-muted mb-1">Introduction</h4>
                  <p>{answer.introduction}</p>
                </div>
                <div>
                  <h4 className="font-display font-bold uppercase text-xs text-nb-muted mb-1">Key Points</h4>
                  <ol className="list-decimal pl-5 space-y-1.5">
                    {answer.key_points.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ol>
                </div>
                <div>
                  <h4 className="font-display font-bold uppercase text-xs text-nb-muted mb-1">Example / Comparison</h4>
                  <p className="bg-nb-cream border-2 border-nb-black rounded-lg p-3 whitespace-pre-wrap">
                    {answer.example_or_table}
                  </p>
                </div>
                <div>
                  <h4 className="font-display font-bold uppercase text-xs text-nb-muted mb-1">Conclusion</h4>
                  <p>{answer.conclusion}</p>
                </div>
                {answer.keywords?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {answer.keywords.map((kw, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-md border border-nb-black bg-nb-lavender/50 text-xs font-bold"
                      >
                        #{kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </BentoCard>
          ) : (
            <BentoCard className="bg-nb-cream flex flex-col items-center justify-center text-center py-14 gap-3">
              <GraduationCap className="w-10 h-10" />
              <h3 className="font-display font-bold text-lg">Ready for MSE & ESE</h3>
              <p className="text-sm text-nb-muted max-w-md">
                Select your exam type, marks, and question on the left to generate a structured university-format answer.
              </p>
            </BentoCard>
          )}

          {history.length > 0 && (
            <BentoCard className="bg-nb-white space-y-3">
              <h3 className="font-display font-bold text-base">Saved Exam Answers</h3>
              <div className="space-y-2">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="border-2 border-nb-black rounded-lg p-3 bg-nb-cream flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => setAnswer(item.answer_json)}
                      className="text-left min-w-0 flex-1"
                    >
                      <p className="text-sm font-bold truncate">{item.question}</p>
                      <span className="text-xs text-nb-muted font-bold">
                        {item.exam_type} • {item.subject} • {item.marks} Marks
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteHistory(item.id)}
                      className="p-1.5 rounded border border-nb-black bg-nb-white hover:bg-nb-coral"
                      aria-label="Delete saved answer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </BentoCard>
          )}
        </div>
      </div>
    </AppShell>
  );
};
