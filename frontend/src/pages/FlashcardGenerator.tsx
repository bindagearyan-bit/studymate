import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  X,
  RotateCw,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { AppShell } from '../layouts/AppShell';
import { BentoCard } from '../components/ui';
import { api, ApiError } from '../services/api';

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt'];
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

const PROCESSING_STAGES = [
  'Uploading document...',
  'Extracting study material...',
  'Analysing content...',
  'Generating flashcards with Gemini...',
  'Saving to your study deck...',
];

export const FlashcardGenerator: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [count, setCount] = useState<number>(10);

  const [error, setError] = useState<{ message: string; retryable: boolean } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [result, setResult] = useState<{
    setId: string;
    title: string;
    topic: string;
    difficulty: string;
    count: number;
    xp: number;
    pageCount?: number;
  } | null>(null);

  const validateAndSetFile = (selected: File | null) => {
    setError(null);
    if (!selected) {
      setFile(null);
      return;
    }
    const lower = selected.name.toLowerCase();
    const validExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
    if (!validExt) {
      setError({
        message: 'Unsupported file type. Please upload a PDF, DOCX, or TXT file.',
        retryable: false,
      });
      return;
    }
    if (selected.size === 0) {
      setError({ message: 'The selected file is empty.', retryable: false });
      return;
    }
    if (selected.size > MAX_FILE_BYTES) {
      setError({ message: 'File exceeds the 10 MB limit.', retryable: false });
      return;
    }
    setFile(selected);
    if (!title.trim()) {
      setTitle(selected.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const runGeneration = async () => {
    if (processing) return;
    setError(null);
    setResult(null);

    if (!file && notes.trim().length < 30) {
      setError({
        message: 'Please upload a PDF/DOCX/TXT file or paste at least 30 characters of study notes.',
        retryable: false,
      });
      return;
    }

    const formData = new FormData();
    if (file) formData.append('file', file);
    if (notes.trim()) formData.append('notes', notes.trim());
    formData.append('title', title.trim() || 'Study Deck');
    formData.append('topic', topic.trim() || 'General');
    formData.append('difficulty', difficulty);
    formData.append('count', String(count));

    setProcessing(true);
    setStageIndex(0);

    const timer = window.setInterval(() => {
      setStageIndex((prev) => (prev < PROCESSING_STAGES.length - 1 ? prev + 1 : prev));
    }, 1500);

    try {
      const res = await api.generateFlashcards(formData);
      window.clearInterval(timer);
      setResult({
        setId: res.set.id,
        title: res.set.title,
        topic: res.set.topic,
        difficulty,
        count: res.flashcards.length,
        xp: res.xp_earned,
        pageCount: res.page_count,
      });
    } catch (err) {
      window.clearInterval(timer);
      if (err instanceof ApiError) {
        const retryable = !['DOCUMENT_EMPTY', 'DOCUMENT_TOO_LARGE', 'UNSUPPORTED_FILE', 'DOCUMENT_INVALID'].includes(
          err.code
        );
        setError({ message: err.message, retryable });
      } else {
        setError({
          message: err instanceof Error ? err.message : 'Failed to generate flashcards.',
          retryable: true,
        });
      }
    } finally {
      setProcessing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runGeneration();
  };

  return (
    <AppShell
      title="Create Your Study Deck"
      subtitle="Transform your notes into intelligent flashcards using AI."
    >
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input Section */}
        <BentoCard className="lg:col-span-7 bg-surface-white space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1.5" htmlFor="deck-title">
                Collection Title
              </label>
              <input
                id="deck-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Cell Biology Ch. 4"
                className="w-full px-4 min-h-[44px] rounded-full bg-cream-white border border-outline-soft text-sm focus:outline-none focus:ring-2 focus:ring-muted-teal"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5" htmlFor="deck-topic">
                Subject / Topic
              </label>
              <input
                id="deck-topic"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Biology"
                className="w-full px-4 min-h-[44px] rounded-full bg-cream-white border border-outline-soft text-sm focus:outline-none focus:ring-2 focus:ring-muted-teal"
              />
            </div>
          </div>

          {/* Dropzone */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              validateAndSetFile(e.dataTransfer.files?.[0] ?? null);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className="border-2 border-dashed border-coral-pink bg-pastel-pink-soft rounded-xl p-6 text-center cursor-pointer hover:bg-pastel-pink/50 transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt"
              className="hidden"
              onChange={(e) => validateAndSetFile(e.target.files?.[0] ?? null)}
            />
            <UploadCloud className="w-8 h-8 mx-auto text-coral-deep mb-2" />
            {file ? (
              <div className="flex items-center justify-center gap-2 text-sm font-bold flex-wrap">
                <FileText className="w-4 h-4 text-teal-deep" />
                <span>{file.name}</span>
                <span className="text-xs font-semibold text-on-surface-muted">
                  ({(file.size / 1024).toFixed(1)} KB)
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                  }}
                  className="p-1 rounded-full hover:bg-surface-white"
                  aria-label="Remove file"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <p className="text-sm font-bold">
                  Drop your PDF, DOCX, or TXT here, or click to browse
                </p>
                <p className="text-xs text-on-surface-muted mt-1">
                  Supported formats: PDF, DOCX, TXT • Max 10 MB
                </p>
              </>
            )}
          </div>

          {/* Paste Notes */}
          <div>
            <label className="block text-xs font-bold mb-1.5" htmlFor="pasted-notes">
              Or Paste Study Notes
            </label>
            <textarea
              id="pasted-notes"
              rows={7}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Paste lecture notes, definitions, or textbook paragraphs here..."
              className="w-full p-4 rounded-lg bg-cream-white border border-outline-soft text-sm focus:outline-none focus:ring-2 focus:ring-muted-teal"
            />
          </div>
        </BentoCard>

        {/* Right: Settings, Progress, Success & Error States */}
        <div className="lg:col-span-5 space-y-5">
          <BentoCard className="bg-warm-peach space-y-5">
            <h2 className="text-lg font-bold">Generation Settings</h2>

            <div>
              <span className="block text-xs font-bold mb-2">Difficulty Level</span>
              <div className="flex gap-2">
                {(['easy', 'medium', 'hard'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDifficulty(lvl)}
                    className={`flex-1 min-h-[42px] rounded-full text-xs font-bold capitalize transition-colors ${
                      difficulty === lvl
                        ? 'bg-charcoal text-on-charcoal shadow-sm'
                        : 'bg-surface-white text-on-surface hover:bg-cream-white'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-bold mb-2">Number of Flashcards</span>
              <div className="flex gap-2">
                {[5, 10, 15, 20].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setCount(num)}
                    className={`flex-1 min-h-[42px] rounded-full text-xs font-bold tabular-nums transition-colors ${
                      count === num
                        ? 'bg-charcoal text-on-charcoal shadow-sm'
                        : 'bg-surface-white text-on-surface hover:bg-cream-white'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="bg-error-container text-on-error-container rounded-lg p-3.5 text-xs font-semibold space-y-2.5">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error.message}</span>
                </div>
                {error.retryable && (
                  <button
                    type="button"
                    onClick={runGeneration}
                    className="bg-surface-white text-charcoal px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 hover:bg-cream-white"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Retry</span>
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={processing}
              className="w-full bg-tangerine text-on-tangerine min-h-[48px] rounded-full font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-sm hover:scale-[1.01] active:scale-[0.99] transition-transform disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              <span>{processing ? 'Generating...' : 'Generate My Flashcards'}</span>
            </button>
          </BentoCard>

          {/* Processing Stages */}
          {processing && (
            <BentoCard className="bg-teal-soft space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-teal-deep">AI Pipeline Running</span>
                <span className="text-xs font-bold bg-surface-white px-2.5 py-0.5 rounded-full">
                  Step {stageIndex + 1} of {PROCESSING_STAGES.length}
                </span>
              </div>
              {file && (
                <p className="text-xs text-on-surface-muted font-semibold truncate">
                  Document: {file.name}
                </p>
              )}
              <div className="space-y-1.5 pt-1">
                {PROCESSING_STAGES.map((label, idx) => (
                  <div
                    key={label}
                    className={`text-xs font-semibold flex items-center gap-2 ${
                      idx <= stageIndex ? 'text-teal-deep' : 'text-on-surface-muted/60'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        idx < stageIndex
                          ? 'bg-teal-deep'
                          : idx === stageIndex
                          ? 'bg-tangerine animate-pulse'
                          : 'bg-outline-soft'
                      }`}
                    />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </BentoCard>
          )}

          {/* Success State */}
          {result && (
            <BentoCard className="bg-mint-green text-on-mint-green space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-teal-deep" />
                  <h3 className="text-lg font-extrabold">Your study deck is ready!</h3>
                </div>
                <span className="bg-lemon-yellow text-on-lemon-yellow px-3 py-1 rounded-full text-xs font-extrabold tabular-nums">
                  +{result.xp} XP
                </span>
              </div>

              <div className="bg-surface-white/80 rounded-lg p-3.5 text-xs space-y-1 font-semibold">
                <p>
                  <span className="text-on-surface-muted">Collection:</span> {result.title}
                </p>
                <p>
                  <span className="text-on-surface-muted">Subject:</span> {result.topic} •{' '}
                  <span className="capitalize">{result.difficulty}</span>
                </p>
                <p>
                  <span className="text-on-surface-muted">Flashcards:</span> {result.count} cards
                  {result.pageCount ? ` • ${result.pageCount} page(s)` : ''}
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/study?set=${result.setId}`)}
                className="w-full bg-charcoal text-on-charcoal min-h-[46px] rounded-full text-sm font-bold inline-flex items-center justify-center gap-2"
              >
                <Layers className="w-4 h-4" />
                <span>Start Studying</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </BentoCard>
          )}
        </div>
      </form>
    </AppShell>
  );
};
