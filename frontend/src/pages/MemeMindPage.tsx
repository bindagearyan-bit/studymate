import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Smile, Sparkles, AlertCircle, Download, RotateCw } from 'lucide-react';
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

  const handleGenerateMeme = async (cardIdOverride?: string) => {
    const targetId = cardIdOverride || selectedCardId;
    if (!targetId) return;
    setGenerating(true);
    setError(null);
    try {
      const created = await api.generateMeme(targetId);
      setMemes((prev) => [created, ...prev.filter((m) => m.id !== created.id)]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate visual. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <AppShell
      title="MemeMind"
      subtitle="See and understand tough concepts through AI-generated visual analogies."
    >
      {error && (
        <div className="mb-5 bg-nb-error-bg text-nb-error border-2 border-nb-black rounded-lg p-4 text-sm font-bold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => handleGenerateMeme()}
            className="bg-nb-white text-nb-black border-2 border-nb-black px-3 py-1 rounded-md text-xs font-bold shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      <BentoCard className="bg-nb-lavender mb-6 flex flex-col md:flex-row items-stretch md:items-center gap-4 justify-between">
        <div className="flex-1 space-y-1">
          <label htmlFor="meme-card-select" className="text-xs font-bold uppercase block">
            Select a concept to illustrate
          </label>
          <select
            id="meme-card-select"
            value={selectedCardId}
            onChange={(e) => setSelectedCardId(e.target.value)}
            disabled={cards.length === 0}
            className="w-full px-4 min-h-[44px] rounded-lg bg-nb-white border-2 border-nb-black text-sm font-medium focus:outline-none"
          >
            {cards.length === 0 ? (
              <option value="">No study cards available yet</option>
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
          onClick={() => handleGenerateMeme()}
          className="bg-nb-yellow text-nb-black border-2 border-nb-black shadow-brutal-sm px-6 min-h-[46px] rounded-lg text-sm font-bold inline-flex items-center justify-center gap-2 hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-50 shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>{generating ? 'Generating Visual...' : 'Generate Visual'}</span>
        </button>
      </BentoCard>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <div key={i} className="h-80 bg-nb-white border-2 border-nb-black rounded-xl animate-pulse" />
          ))}
        </div>
      ) : memes.length === 0 ? (
        <EmptyStateBanner
          title="No MemeMind visuals yet"
          description={
            cards.length > 0
              ? 'Pick a concept above and click Generate Visual to create an educational illustration.'
              : 'Create your first study deck first, then turn tricky concepts into visuals.'
          }
          actionLabel={cards.length > 0 ? 'Generate First Visual' : 'Create Study Deck'}
          onAction={cards.length > 0 ? () => handleGenerateMeme() : () => navigate('/generator')}
          icon={<Smile className="w-6 h-6" />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {memes.map((meme) => (
            <BentoCard key={meme.id} className="bg-nb-white flex flex-col justify-between gap-4">
              {meme.image_url && (
                <div className="rounded-lg overflow-hidden border-2 border-nb-black bg-nb-cream aspect-video">
                  <img
                    src={meme.image_url}
                    alt={meme.caption}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              )}

              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display font-bold text-base leading-snug">{meme.caption}</h3>
                <div className="flex items-center gap-2 shrink-0">
                  {meme.image_url && (
                    <a
                      href={meme.image_url}
                      download={`mememind-${meme.id}.jpg`}
                      className="p-2 rounded-lg border-2 border-nb-black bg-nb-mint hover:-translate-y-0.5 transition-transform"
                      title="Download visual"
                      aria-label="Download visual"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={generating}
                    onClick={() => handleGenerateMeme(meme.flashcard_id)}
                    className="p-2 rounded-lg border-2 border-nb-black bg-nb-yellow hover:-translate-y-0.5 transition-transform disabled:opacity-50"
                    title="Regenerate visual"
                    aria-label="Regenerate visual"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </BentoCard>
          ))}
        </div>
      )}
    </AppShell>
  );
};
