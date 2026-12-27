import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import { AppShell } from '../layouts/AppShell';
import { BentoCard } from '../components/ui';
import { api } from '../services/api';

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt'];
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

const stages = [
  { pct: 25, label: 'Extracting and validating text...' },
  { pct: 50, label: 'Analyzing key concepts with Gemini AI...' },
  { pct: 75, label: 'Structuring flashcards, examples & topics...' },
  { pct: 100, label: 'Saving collection to your Study Deck...' },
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

  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [result, setResult] = useState<{ setId: string; count: number; xp: number } | null>(null);

  const validateAndSetFile = (selected: File | null) => {
    setError(null);
    if (!selected) {
      setFile(null);
      return;
    }
    const lower = selected.name.toLowerCase();
    const validExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
    if (!validExt) {
      setError('Unsupported file type. Please upload a PDF, DOCX, or TXT file.');
      return;
    }
    if (selected.size === 0) {
      setError('The selected file is empty.');
      return;
    }
    if (selected.size > MAX_FILE_BYTES) {
      setError('File exceeds the 10 MB limit.');
      return;
    }
    setFile(selected);
    if (!title.trim()) {
      setTitle(selected.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!file && notes.trim().length < 30) {
      setError('Please upload a file or paste at least 30 characters of study notes.');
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
      setStageIndex((prev) => (prev < 2 ? prev + 1 : prev));
    }, 1200);

    try {
      const res = await api.generateFlashcards(formData);
      window.clearInterval(timer);
      setStageIndex(3);
      setResult({
        setId: res.set.id,
        count: res.flashcards.length,
        xp: res.xp_earned,
      });
    } catch (err) {
      window.clearInterval(timer);
      setError(err instanceof Error ? err.message : 'Failed to generate flashcards.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <AppShell
      title="Flashcard Generator"
      subtitle="Upload PDF, DOCX, TXT or paste notes — Gemini AI handles the rest."
    >
      <form onSubmit={handleGenerate} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload & Notes Input */}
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
              <div className="flex items-center justify-center gap-2 text-sm font-bold">
                <FileText className="w-4 h-4 text-teal-deep" />
                <span>{file.name}</span>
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
                  Maximum file size: 10 MB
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
              rows={6}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Paste lecture notes, definitions, or textbook paragraphs here..."
              className="w-full p-4 rounded-lg bg-cream-white border border-outline-soft text-sm focus:outline-none focus:ring-2 focus:ring-muted-teal"
            />
          </div>
        </BentoCard>

        {/* Generation Settings & Processing Panel */}
        <div className="lg:col-span-5 space-y-6">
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
                    className={`flex-1 min-h-[40px] rounded-full text-xs font-bold capitalize transition-colors ${
                      difficulty === lvl
                        ? 'bg-charcoal text-on-charcoal'
                        : 'bg-surface-white text-on-surface'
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
                    className={`flex-1 min-h-[40px] rounded-full text-xs font-bold tabular-nums transition-colors ${
                      count === num
                        ? 'bg-charcoal text-on-charcoal'
                        : 'bg-surface-white text-on-surface'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="bg-error-container text-on-error-container rounded-lg p-3 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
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

          {/* 4-Stage Processing / Completion Panel */}
          {(processing || result) && (
            <BentoCard className="bg-teal-soft space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-teal-deep">
                  {result ? 'Generation Complete!' : 'AI Pipeline Running'}
                </span>
                <span className="text-xs font-extrabold tabular-nums bg-surface-white px-2.5 py-1 rounded-full">
                  {stages[stageIndex].pct}%
                </span>
              </div>

              <div className="w-full h-2.5 bg-surface-white rounded-full overflow-hidden">
                <div
                  className="h-full bg-teal-deep transition-all duration-500 rounded-full"
                  style={{ width: `${stages[stageIndex].pct}%` }}
                />
              </div>

              <p className="text-xs text-on-surface-muted font-semibold">
                {stages[stageIndex].label}
              </p>

              {result && (
                <div className="pt-2 space-y-3">
                  <div className="flex items-center justify-between bg-mint-green text-on-mint-green px-4 py-2.5 rounded-lg text-xs font-bold">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      {result.count} flashcards created
                    </span>
                    <span className="bg-lemon-yellow text-on-lemon-yellow px-2.5 py-0.5 rounded-full tabular-nums">
                      +{result.xp} XP
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/study?set=${result.setId}`)}
                    className="w-full bg-charcoal text-on-charcoal min-h-[44px] rounded-full text-sm font-bold"
                  >
                    Open Study Deck
                  </button>
                </div>
              )}
            </BentoCard>
          )}
        </div>
      </form>
    </AppShell>
  );
};
