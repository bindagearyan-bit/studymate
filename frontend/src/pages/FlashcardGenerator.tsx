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
import { useAuth } from '../store/AuthContext';

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt'];
const MAX_FILE_BYTES = 10 * 1024 * 1024;

const PROCESSING_STAGES = [
  'Uploading document...',
  'Extracting study material...',
  'Analysing concepts and topics...',
  'Creating your learning cards...',
  'Saving to your study deck...',
];

export const FlashcardGenerator: React.FC = () => {
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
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
      refreshProfile();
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
      subtitle="Turn your study materials into intelligent learning cards."
    >
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <BentoCard className="lg:col-span-7 bg-nb-white space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1.5" htmlFor="deck-title">
                Collection Title
              </label>
              <input
                id="deck-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Cell Biology Ch. 4"
                className="w-full px-4 min-h-[44px] rounded-lg bg-nb-cream border-2 border-nb-black text-sm font-medium focus:outline-none focus:bg-nb-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1.5" htmlFor="deck-topic">
                Subject / Topic
              </label>
              <input
                id="deck-topic"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Biology"
                className="w-full px-4 min-h-[44px] rounded-lg bg-nb-cream border-2 border-nb-black text-sm font-medium focus:outline-none focus:bg-nb-white"
              />
            </div>
          </div>

          {/* Neo-Brutalist Upload Zone */}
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
            className="border-2 border-dashed border-nb-black bg-nb-yellow/40 rounded-xl p-6 text-center cursor-pointer hover:bg-nb-yellow/70 transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt"
              className="hidden"
              onChange={(e) => validateAndSetFile(e.target.files?.[0] ?? null)}
            />
            <div className="w-12 h-12 mx-auto mb-2 rounded-lg bg-nb-yellow border-2 border-nb-black shadow-brutal-sm flex items-center justify-center">
              <UploadCloud className="w-6 h-6" />
            </div>
            {file ? (
              <div className="flex items-center justify-center gap-2 text-sm font-bold flex-wrap">
                <FileText className="w-4 h-4" />
                <span>{file.name}</span>
                <span className="bg-nb-white border border-nb-black px-2 py-0.5 rounded text-xs">
                  {(file.size / 1024).toFixed(1)} KB
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                  }}
                  className="p-1 rounded-md border border-nb-black bg-nb-white hover:bg-nb-coral"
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
                <p className="text-xs font-medium text-nb-muted mt-1">
                  Supported formats: PDF, DOCX, TXT • Max 10 MB
                </p>
              </>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1.5" htmlFor="pasted-notes">
              Or Paste Study Notes
            </label>
            <textarea
              id="pasted-notes"
              rows={7}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Paste lecture notes, definitions, or textbook paragraphs here..."
              className="w-full p-4 rounded-lg bg-nb-cream border-2 border-nb-black text-sm font-medium focus:outline-none focus:bg-nb-white"
            />
          </div>
        </BentoCard>

        <div className="lg:col-span-5 space-y-5">
          <BentoCard className="bg-nb-blue space-y-5">
            <h2 className="text-lg font-display font-bold">Generation Settings</h2>

            <div>
              <span className="block text-xs font-bold uppercase mb-2">Difficulty Level</span>
              <div className="flex gap-2">
                {(['easy', 'medium', 'hard'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDifficulty(lvl)}
                    className={`flex-1 min-h-[42px] rounded-lg text-xs font-bold uppercase border-2 border-nb-black transition-all ${
                      difficulty === lvl
                        ? 'bg-nb-yellow shadow-brutal-sm'
                        : 'bg-nb-white hover:bg-nb-cream'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-bold uppercase mb-2">Number of Flashcards</span>
              <div className="flex gap-2">
                {[5, 10, 15, 20].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setCount(num)}
                    className={`flex-1 min-h-[42px] rounded-lg text-xs font-bold tabular-nums border-2 border-nb-black transition-all ${
                      count === num
                        ? 'bg-nb-yellow shadow-brutal-sm'
                        : 'bg-nb-white hover:bg-nb-cream'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="bg-nb-error-bg text-nb-error border-2 border-nb-black rounded-lg p-3.5 text-xs font-bold space-y-2.5">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error.message}</span>
                </div>
                {error.retryable && (
                  <button
                    type="button"
                    onClick={runGeneration}
                    className="bg-nb-white text-nb-black border-2 border-nb-black px-4 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5"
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
              className="w-full bg-nb-yellow text-nb-black border-2 border-nb-black shadow-brutal-sm min-h-[48px] rounded-lg font-display font-bold text-sm inline-flex items-center justify-center gap-2 hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              <span>{processing ? 'Generating...' : 'Generate My Flashcards'}</span>
            </button>
          </BentoCard>

          {processing && (
            <BentoCard className="bg-nb-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-display font-bold">AI Pipeline Running</span>
                <span className="text-xs font-bold bg-nb-yellow border border-nb-black px-2.5 py-0.5 rounded">
                  Step {stageIndex + 1} of {PROCESSING_STAGES.length}
                </span>
              </div>
              {file && <p className="text-xs font-bold text-nb-muted truncate">Document: {file.name}</p>}
              <div className="space-y-1.5 pt-1">
                {PROCESSING_STAGES.map((label, idx) => (
                  <div
                    key={label}
                    className={`text-xs font-bold flex items-center gap-2 ${
                      idx <= stageIndex ? 'text-nb-black' : 'text-nb-muted/50'
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-sm border border-nb-black ${
                        idx < stageIndex
                          ? 'bg-nb-mint'
                          : idx === stageIndex
                          ? 'bg-nb-yellow animate-pulse'
                          : 'bg-nb-white'
                      }`}
                    />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </BentoCard>
          )}

          {result && (
            <BentoCard className="bg-nb-mint space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  <h3 className="text-lg font-display font-bold">Your study deck is ready!</h3>
                </div>
                <span className="bg-nb-yellow border-2 border-nb-black px-3 py-0.5 rounded-md text-xs font-bold tabular-nums">
                  +{result.xp} XP
                </span>
              </div>

              <div className="bg-nb-white border-2 border-nb-black rounded-lg p-3.5 text-xs space-y-1 font-bold">
                <p>Collection: {result.title}</p>
                <p>
                  Subject: {result.topic} • <span className="uppercase">{result.difficulty}</span>
                </p>
                <p>
                  Flashcards: {result.count} cards
                  {result.pageCount ? ` • ${result.pageCount} page(s)` : ''}
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/study?set=${result.setId}`)}
                className="w-full bg-nb-black text-nb-white border-2 border-nb-black shadow-brutal-sm min-h-[46px] rounded-lg text-sm font-bold inline-flex items-center justify-center gap-2"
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
