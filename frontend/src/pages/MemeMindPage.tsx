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
  const [realMemes, setRealMemes] = useState<Array<{ title: string; url: string; subreddit: string }>>([]);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [selectedCardId, setSelectedCardId] = useState(initialCardId);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      api.getMemes(),
      api.getFlashcards(),
      api.getRealMemeFeed().catch(() => []),
    ])
      .then(([m, c, feed]) => {
        if (!mounted) return;
        setMemes(m);
        setCards(c);
        setRealMemes(feed);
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
      setError(err instanceof Error ? err.message : 'Could not generate meme. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleBlobDownload = async (imageUrl: string, id: string) => {
    try {
      const resp = await fetch(imageUrl);
      const blob = await resp.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = `mememind-${id}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objUrl);
    } catch {
      window.open(imageUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <AppShell
      title="MemeMind"
      subtitle="See and understand tough concepts through educational memes."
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
            Select a concept to meme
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
          <span>{generating ? 'Generating Meme...' : 'Generate Topic Meme'}</span>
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
          title="No topic memes yet"
          description={
            cards.length > 0
              ? 'Pick a concept above and click Generate Topic Meme to create an educational meme.'
              : 'Create your first study deck first, then turn tricky concepts into memes.'
          }
          actionLabel={cards.length > 0 ? 'Generate First Meme' : 'Create Study Deck'}
          onAction={cards.length > 0 ? () => handleGenerateMeme() : () => navigate('/generator')}
          icon={<Smile className="w-6 h-6" />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {memes.map((meme) => (
            <BentoCard key={meme.id} className="bg-nb-white flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <span className="bg-nb-yellow border border-nb-black px-2.5 py-0.5 rounded text-[11px] font-bold uppercase">
                  Topic Meme
                </span>
              </div>

              {meme.image_url && (
                <div className="rounded-lg overflow-hidden border-2 border-nb-black bg-nb-cream aspect-video flex items-center justify-center">
                  <img
                    src={meme.image_url}
                    alt={meme.caption}
                    className="w-full h-full object-contain"
                    loading="lazy"
                  />
                </div>
              )}

              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display font-bold text-base leading-snug">{meme.caption}</h3>
                <div className="flex items-center gap-2 shrink-0">
                  {meme.image_url && (
                    <button
                      type="button"
                      onClick={() => handleBlobDownload(meme.image_url!, meme.id)}
                      className="p-2 rounded-lg border-2 border-nb-black bg-nb-mint hover:-translate-y-0.5 transition-transform"
                      title="Download meme"
                      aria-label="Download meme"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={generating}
                    onClick={() => handleGenerateMeme(meme.flashcard_id)}
                    className="p-2 rounded-lg border-2 border-nb-black bg-nb-yellow hover:-translate-y-0.5 transition-transform disabled:opacity-50"
                    title="Regenerate meme"
                    aria-label="Regenerate meme"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </BentoCard>
          ))}
        </div>
      )}

      {/* Real Fetched Memes (D3vd API) */}
      {realMemes.length > 0 && (
        <div className="mt-10 space-y-4">
          <div className="flex items-center gap-2">
            <span className="bg-nb-blue border-2 border-nb-black px-3 py-1 rounded-md text-xs font-bold uppercase">
              Study Break • Real Meme Feed
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {realMemes.map((rm, idx) => (
              <BentoCard key={`${rm.url}-${idx}`} className="bg-nb-white space-y-3">
                <div className="rounded-lg overflow-hidden border-2 border-nb-black bg-nb-cream aspect-video flex items-center justify-center">
                  <img
                    src={rm.url}
                    alt={rm.title}
                    className="w-full h-full object-contain"
                    loading="lazy"
                  />
                </div>
                <p className="text-xs font-bold line-clamp-2">{rm.title}</p>
              </BentoCard>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
};
