import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Smile, Sparkles, AlertCircle, Lightbulb } from 'lucide-react';
import { AppShell } from '../layouts/AppShell';
import { BentoCard, EmptyStateBanner } from '../components/ui';
import { api, type Flashcard, type MemeAttachment } from '../services/api';

export const MemeMindPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialCardId = searchParams.get('card') || '';

  const [memes, setMemes] = useState<MemeAttachment[]>([]);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [selectedCardId, setSelectedCardId] = useState(initialCardId);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([api.getMemes(), api.getFlashcards()])
      .then(([m, c]) => {
        if (!mounted) return;
        setMemes(m);
        setCards(c);
        if (!initialCardId && c.length > 0) {
          setSelectedCardId(c[0].id);
        }
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Could not load MemeMind visuals.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [initialCardId]);

  const handleGenerateMeme = async () => {
    if (!selectedCardId) return;
    setGenerating(true);
    setError(null);
    try {
      const created = await api.generateMeme(selectedCardId);
      setMemes((prev) => [created, ...prev.filter((m) => m.id !== created.id)]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate MemeMind visual.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <AppShell
      title="MemeMind"
      subtitle="Humorous, concept-matched educational visuals that make tough ideas stick."
    >
      {error && (
        <div className="mb-5 bg-error-container text-on-error-container rounded-lg p-4 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Generator Bar */}
      <BentoCard className="bg-lavender-soft mb-6 flex flex-col md:flex-row items-stretch md:items-center gap-4 justify-between">
        <div className="flex-1 space-y-1">
          <label htmlFor="meme-card-select" className="text-xs font-bold text-deep-plum block">
            Choose a flashcard concept to visualize
          </label>
          <select
            id="meme-card-select"
            value={selectedCardId}
            onChange={(e) => setSelectedCardId(e.target.value)}
            disabled={cards.length === 0}
            className="w-full px-4 min-h-[44px] rounded-full bg-surface-white border border-outline-soft text-sm focus:outline-none focus:ring-2 focus:ring-lavender"
          >
            {cards.length === 0 ? (
              <option value="">No flashcards available yet</option>
            ) : (
              cards.map((c) => (
                <option key={c.id} value={c.id}>
                  [{c.topic}] {c.question.slice(0, 80)}
                </option>
              ))
            )}
          </select>
        </div>

        <button
          type="button"
          disabled={!selectedCardId || generating}
          onClick={handleGenerateMeme}
          className="bg-charcoal text-on-charcoal px-6 min-h-[46px] rounded-full text-sm font-bold inline-flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform disabled:opacity-50 shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>{generating ? 'Creating Visual...' : 'Generate MemeMind Hook'}</span>
        </button>
      </BentoCard>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-72 bg-surface-white rounded-xl animate-pulse" />
          ))}
        </div>
      ) : memes.length === 0 ? (
        <EmptyStateBanner
          title="No MemeMind visuals yet"
          description={
            cards.length > 0
              ? 'Pick a flashcard above and click Generate MemeMind Hook to attach a visual memory aid.'
              : 'Generate your first flashcards first, then turn tricky concepts into visual hooks.'
          }
          actionLabel={cards.length > 0 ? 'Generate First Visual' : 'Go to Generator'}
          onAction={cards.length > 0 ? handleGenerateMeme : () => navigate('/generator')}
          icon={<Smile className="w-6 h-6" />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {memes.map((meme) => (
            <BentoCard key={meme.id} className="bg-surface-white flex flex-col justify-between gap-4">
              <div className="space-y-3">
                {meme.image_url && !meme.is_fallback ? (
                  <div className="rounded-lg overflow-hidden bg-pastel-pink-soft aspect-video">
                    <img
                      src={meme.image_url}
                      alt={meme.caption}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  /* Original StudyMate Pastel-and-Clay Fallback Illustration */
                  <div className="rounded-lg bg-gradient-to-br from-pastel-pink via-warm-peach-soft to-lavender-soft p-5 aspect-video flex flex-col items-center justify-center text-center gap-2">
                    <div className="w-12 h-12 rounded-full bg-surface-white flex items-center justify-center shadow-sm">
                      <Lightbulb className="w-6 h-6 text-tangerine" />
                    </div>
                    <p className="text-sm font-extrabold text-charcoal leading-snug">
                      &ldquo;{meme.caption}&rdquo;
                    </p>
                  </div>
                )}

                <h3 className="font-bold text-base leading-snug">{meme.caption}</h3>
                <p className="text-xs text-on-surface-muted leading-relaxed">
                  {meme.concept_explanation}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-outline-soft">
                {meme.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="bg-lavender-soft text-deep-plum px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                  >
                    #{kw}
                  </span>
                ))}
              </div>
            </BentoCard>
          ))}
        </div>
      )}
    </AppShell>
  );
};
