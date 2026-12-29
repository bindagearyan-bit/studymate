import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Smile,
  Layers,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  Sparkles,
  Lightbulb,
} from 'lucide-react';
import { AppShell } from '../layouts/AppShell';
import { BentoCard, EmptyStateBanner } from '../components/ui';
import { api, type Flashcard } from '../services/api';
import { useAuth } from '../store/AuthContext';

const ratings: Array<{
  key: 'again' | 'hard' | 'good' | 'easy';
  label: string;
  hint: string;
  cls: string;
}> = [
  { key: 'again', label: 'Again', hint: '< 1 day', cls: 'bg-nb-coral hover:opacity-95' },
  { key: 'hard', label: 'Hard', hint: '1-2 days', cls: 'bg-nb-yellow hover:opacity-95' },
  { key: 'good', label: 'Good', hint: '3-6 days', cls: 'bg-nb-blue hover:opacity-95' },
  { key: 'easy', label: 'Easy', hint: '7+ days', cls: 'bg-nb-mint hover:opacity-95' },
];

export const InteractiveFlashcards: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
  const setId = searchParams.get('set') || undefined;
  const initialMode = searchParams.get('mode');

  const [studyMode, setStudyMode] = useState<'learn' | 'practise'>(
    initialMode === 'due' ? 'practise' : 'learn'
  );
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [index, setIndex] = useState(0);
  const [learnedIndices, setLearnedIndices] = useState<Set<number>>(new Set([0]));
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submittingRating, setSubmittingRating] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    const req = initialMode === 'due' ? api.getDueRevisions() : api.getFlashcards(setId);
    req
      .then((data) => {
        if (!mounted) return;
        setCards(data);
        setIndex(0);
        setLearnedIndices(new Set(data.length > 0 ? [0] : []));
        setFlipped(false);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load study deck.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [setId, initialMode]);

  const current = cards[index];

  const goPrev = () => {
    setFlipped(false);
    setFeedback(null);
    setIndex((i) => Math.max(0, i - 1));
  };

  const goNext = () => {
    setFlipped(false);
    setFeedback(null);
    setIndex((i) => {
      const next = Math.min(cards.length - 1, i + 1);
      setLearnedIndices((prev) => new Set(prev).add(next));
      return next;
    });
  };

  const handleRate = async (rating: 'again' | 'hard' | 'good' | 'easy') => {
    if (!current || submittingRating) return;
    setSubmittingRating(true);
    setFeedback(null);
    try {
      const res = await api.submitReview(current.id, rating);
      refreshProfile();
      setFeedback(`Scheduled in ${res.interval_days} day(s) • +${res.xp_earned} XP`);
      setTimeout(() => {
        if (index < cards.length - 1) {
          setFlipped(false);
          setIndex((i) => i + 1);
          setFeedback(null);
        }
      }, 650);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save review.');
    } finally {
      setSubmittingRating(false);
    }
  };

  return (
    <AppShell
      title={initialMode === 'due' ? 'Due Revisions' : 'Study Deck'}
      subtitle={
        studyMode === 'learn'
          ? 'Understand each concept first, then switch to Practise.'
          : 'Tap the card to flip, then rate how well you remembered it.'
      }
    >
      {error && (
        <div className="mb-5 bg-nb-error-bg text-nb-error border-2 border-nb-black rounded-lg p-4 text-sm font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="h-80 bg-nb-white border-2 border-nb-black rounded-xl animate-pulse" />
      ) : cards.length === 0 ? (
        <EmptyStateBanner
          title={initialMode === 'due' ? 'All caught up!' : 'No study cards in this deck'}
          description={
            initialMode === 'due'
              ? 'You have no pending spaced-repetition cards due right now.'
              : 'Generate your first study deck from notes or a document.'
          }
          actionLabel="Create Study Deck"
          onAction={() => navigate('/generator')}
          icon={<Layers className="w-6 h-6" />}
        />
      ) : (
        <div className="max-w-3xl mx-auto space-y-5">
          {/* Mode Switcher: LEARN vs PRACTISE */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex bg-nb-white border-2 border-nb-black rounded-lg p-1 shadow-brutal-sm gap-1">
              <button
                type="button"
                onClick={() => {
                  setStudyMode('learn');
                  setFlipped(false);
                }}
                className={`px-4 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                  studyMode === 'learn' ? 'bg-nb-yellow border border-nb-black' : 'text-nb-muted'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>1. Learn ({learnedIndices.size}/{cards.length})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStudyMode('practise');
                  setFlipped(false);
                }}
                className={`px-4 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                  studyMode === 'practise' ? 'bg-nb-mint border border-nb-black' : 'text-nb-muted'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>2. Practise</span>
              </button>
            </div>

            <Link
              to={`/mememind?card=${current.id}`}
              className="inline-flex items-center gap-1.5 bg-nb-lavender border-2 border-nb-black shadow-brutal-sm px-4 py-1.5 rounded-lg text-xs font-bold hover:-translate-y-0.5 transition-transform"
            >
              <Smile className="w-3.5 h-3.5" />
              <span>Visualise in MemeMind</span>
            </Link>
          </div>

          {/* Progress Bar */}
          <div className="flex items-center gap-4">
            <span className="text-xs font-bold bg-nb-white border-2 border-nb-black shadow-brutal-sm px-3.5 py-1.5 rounded-lg tabular-nums">
              Card {index + 1} of {cards.length}
            </span>
            <div className="flex-1 h-4 bg-nb-white border-2 border-nb-black rounded-lg overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  studyMode === 'learn' ? 'bg-nb-yellow' : 'bg-nb-mint'
                }`}
                style={{ width: `${((index + 1) / cards.length) * 100}%` }}
              />
            </div>
          </div>

          {studyMode === 'learn' ? (
            /* MODE A — LEARN: Concept-First Educational Card */
            <BentoCard className="bg-nb-white space-y-5">
              <div className="flex items-center justify-between gap-2 border-b-2 border-nb-black pb-3">
                <span className="bg-nb-yellow border-2 border-nb-black px-3 py-1 rounded-md text-xs font-bold uppercase">
                  {current.topic} • {current.difficulty}
                </span>
                <span className="text-xs font-bold uppercase text-nb-muted">Concept Card</span>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="text-[11px] font-bold uppercase text-nb-muted block mb-1">
                    Topic / Concept
                  </span>
                  <h2 className="text-xl sm:text-2xl font-display font-bold leading-snug">
                    {current.question}
                  </h2>
                </div>

                <div className="bg-nb-mint border-2 border-nb-black rounded-lg p-4 space-y-1">
                  <span className="text-xs font-bold uppercase block">Key Explanation</span>
                  <p className="text-base font-bold leading-relaxed">{current.answer}</p>
                  {current.simple_explanation && (
                    <p className="text-sm font-medium pt-1">{current.simple_explanation}</p>
                  )}
                </div>

                {current.example && (
                  <div className="bg-nb-blue border-2 border-nb-black rounded-lg p-4 space-y-1">
                    <span className="text-xs font-bold uppercase inline-flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5" /> Practical Example
                    </span>
                    <p className="text-sm font-medium">{current.example}</p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t-2 border-nb-black">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={index === 0}
                  className="bg-nb-cream border-2 border-nb-black shadow-brutal-sm px-5 min-h-[42px] rounded-lg text-sm font-bold inline-flex items-center gap-1.5 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                {index < cards.length - 1 ? (
                  <button
                    type="button"
                    onClick={goNext}
                    className="bg-nb-yellow border-2 border-nb-black shadow-brutal-sm px-5 min-h-[42px] rounded-lg text-sm font-bold inline-flex items-center gap-1.5"
                  >
                    <span>Next Concept</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setStudyMode('practise');
                      setIndex(0);
                      setFlipped(false);
                    }}
                    className="bg-nb-mint border-2 border-nb-black shadow-brutal-sm px-5 min-h-[42px] rounded-lg text-sm font-bold inline-flex items-center gap-1.5"
                  >
                    <span>Ready to Practise</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </BentoCard>
          ) : (
            /* MODE B — PRACTISE: 3D Flip + SM-2 Ratings */
            <>
              <div
                onClick={() => setFlipped((f) => !f)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setFlipped((f) => !f);
                  }
                }}
                className="perspective-1200 cursor-pointer h-80 sm:h-96"
              >
                <div
                  className={`relative w-full h-full preserve-3d transition-transform duration-500 ${
                    flipped ? 'rotate-y-180' : ''
                  }`}
                >
                  <div className="absolute inset-0 backface-hidden bg-nb-white border-2 border-nb-black shadow-brutal-lg rounded-xl p-6 sm:p-8 flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2">
                      <span className="bg-nb-coral border-2 border-nb-black px-3.5 py-1 rounded-md text-xs font-bold uppercase">
                        {current.topic} • {current.difficulty}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-nb-muted">
                        <RotateCw className="w-3.5 h-3.5" /> Tap to flip
                      </span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-display font-bold text-center px-2 leading-snug">
                      {current.question}
                    </h2>
                    <div className="text-center text-xs font-bold text-nb-muted uppercase">
                      Recall Question
                    </div>
                  </div>

                  <div className="absolute inset-0 backface-hidden rotate-y-180 bg-nb-mint border-2 border-nb-black shadow-brutal-lg rounded-xl p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
                    <div className="flex items-center justify-between gap-2">
                      <span className="bg-nb-white border-2 border-nb-black px-3.5 py-1 rounded-md text-xs font-bold uppercase">
                        Answer &amp; Explanation
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold">
                        <RotateCw className="w-3.5 h-3.5" /> Tap to flip back
                      </span>
                    </div>
                    <div className="space-y-3 my-auto py-2">
                      <p className="text-lg sm:text-xl font-display font-bold">{current.answer}</p>
                      {current.simple_explanation && (
                        <div className="bg-nb-white border-2 border-nb-black rounded-lg p-3.5 text-sm">
                          <span className="font-bold block text-xs uppercase mb-0.5">
                            Simple Explanation
                          </span>
                          {current.simple_explanation}
                        </div>
                      )}
                      {current.example && (
                        <div className="bg-nb-yellow border-2 border-nb-black rounded-lg p-3.5 text-sm">
                          <span className="font-bold block text-xs uppercase mb-0.5">Example</span>
                          {current.example}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {feedback && (
                <div className="bg-nb-mint border-2 border-nb-black rounded-lg px-4 py-2 text-xs font-bold text-center inline-flex items-center justify-center gap-1.5 w-full">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{feedback}</span>
                </div>
              )}

              <BentoCard className="bg-nb-white p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {ratings.map((r) => (
                    <button
                      key={r.key}
                      type="button"
                      disabled={submittingRating}
                      onClick={() => handleRate(r.key)}
                      className={`${r.cls} border-2 border-nb-black shadow-brutal-sm min-h-[50px] rounded-lg px-4 py-2 flex flex-col items-center justify-center hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-60`}
                    >
                      <span className="text-sm font-display font-bold">{r.label}</span>
                      <span className="text-[11px] font-bold">{r.hint}</span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={goPrev}
                    disabled={index === 0}
                    className="bg-nb-cream border-2 border-nb-black shadow-brutal-sm px-5 min-h-[42px] rounded-lg text-sm font-bold inline-flex items-center gap-1.5 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    disabled={index === cards.length - 1}
                    className="bg-nb-yellow border-2 border-nb-black shadow-brutal-sm px-5 min-h-[42px] rounded-lg text-sm font-bold inline-flex items-center gap-1.5 disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </BentoCard>
            </>
          )}
        </div>
      )}
    </AppShell>
  );
};
