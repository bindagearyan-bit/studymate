import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Flame,
  Clock,
  BookOpen,
  ArrowRight,
  Trophy,
  Smile,
  Layers,
  AlertCircle,
} from 'lucide-react';
import { AppShell } from '../layouts/AppShell';
import { BentoCard, ProgressRingSVG, EmptyStateBanner } from '../components/ui';
import { useAuth } from '../store/AuthContext';
import { api, type AnalyticsOverview, type Collection } from '../services/api';

const collectionPalette = [
  'bg-nb-yellow',
  'bg-nb-blue',
  'bg-nb-mint',
  'bg-nb-lavender',
  'bg-nb-coral',
];

export const StudentDashboard: React.FC = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([api.getCollections(), api.getAnalyticsOverview()])
      .then(([cols, stats]) => {
        if (!mounted) return;
        setCollections(cols);
        setOverview(stats);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Could not load dashboard data.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const firstName = (profile?.full_name || 'Student').split(' ')[0];
  const masteryPercent =
    overview && overview.total_flashcards > 0
      ? (overview.mastered_flashcards / overview.total_flashcards) * 100
      : 0;

  return (
    <AppShell
      title={`Welcome back, ${firstName}!`}
      subtitle="Your Neo-Brutalist study command center."
    >
      {error && (
        <div className="mb-5 bg-nb-error-bg text-nb-error border-2 border-nb-black rounded-lg p-4 text-sm font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="md:col-span-6 h-44 bg-nb-white border-2 border-nb-black rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Welcome Banner */}
          <BentoCard className="md:col-span-7 bg-nb-yellow flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 bg-nb-white border-2 border-nb-black px-3 py-1 rounded-md text-xs font-bold uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                {collections.length > 0 ? 'Continue Learning' : 'Start Your First Topic'}
              </span>
              <h2 className="text-2xl font-display font-bold">
                {collections.length > 0
                  ? 'Understand concepts first, then test your recall.'
                  : 'Ready to turn today\u2019s notes into mastery?'}
              </h2>
              <p className="text-sm font-medium text-nb-black/80">
                Upload a PDF, DOCX, or paste notes to generate AI flashcards with MemeMind hooks.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/generator"
                className="bg-nb-black text-nb-white border-2 border-nb-black shadow-brutal-sm px-6 min-h-[44px] rounded-lg text-sm font-bold inline-flex items-center gap-2 hover:-translate-y-0.5 transition-transform"
              >
                <Sparkles className="w-4 h-4 text-nb-yellow" />
                <span>Generate Flashcards</span>
              </Link>
              <Link
                to="/study"
                className="bg-nb-white text-nb-black border-2 border-nb-black shadow-brutal-sm px-5 min-h-[44px] rounded-lg text-sm font-bold inline-flex items-center gap-2 hover:bg-nb-cream transition-colors"
              >
                <span>Start Studying</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </BentoCard>

          {/* Learning Progress Ring */}
          <BentoCard className="md:col-span-5 bg-nb-mint flex items-center justify-between gap-4" delay={0.05}>
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider">Daily Progress</span>
              <h2 className="text-3xl font-display font-bold tabular-nums">
                {overview?.mastered_flashcards ?? 0} / {overview?.total_flashcards ?? 0}
              </h2>
              <p className="text-xs font-bold text-nb-black/75">Cards mastered across decks</p>
              <div className="inline-flex items-center gap-1.5 bg-nb-yellow border-2 border-nb-black px-3 py-1 rounded-md text-xs font-bold tabular-nums">
                <Flame className="w-3.5 h-3.5" />
                <span>{overview?.streak_days ?? profile?.streak_days ?? 0} day streak</span>
              </div>
            </div>
            <ProgressRingSVG percent={masteryPercent} size={108} label="Mastered" />
          </BentoCard>

          {/* Due Today */}
          <BentoCard className="md:col-span-4 bg-nb-coral flex flex-col justify-between gap-3" delay={0.1}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase">Due Today</span>
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <p className="text-4xl font-display font-bold tabular-nums">
                {overview?.due_today ?? 0}
              </p>
              <p className="text-xs font-bold mt-1">
                {overview?.upcoming_revisions ?? 0} upcoming • {overview?.completed_revisions ?? 0} completed
              </p>
            </div>
            <Link
              to="/study?mode=due"
              className="bg-nb-white text-nb-black border-2 border-nb-black shadow-brutal-sm px-4 min-h-[42px] rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:-translate-y-0.5 transition-transform"
            >
              <span>Review Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </BentoCard>

          {/* Quick Actions */}
          <BentoCard className="md:col-span-8 bg-nb-white flex flex-col justify-between gap-4" delay={0.14}>
            <h3 className="text-lg font-display font-bold">Quick Actions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Link
                to="/generator"
                className="bg-nb-yellow border-2 border-nb-black shadow-brutal-sm rounded-lg p-4 hover:-translate-y-0.5 transition-transform flex items-center gap-3"
              >
                <Sparkles className="w-5 h-5 shrink-0" />
                <div>
                  <p className="font-bold text-sm">Upload Notes</p>
                  <p className="text-xs font-medium">PDF, DOCX, TXT</p>
                </div>
              </Link>

              <Link
                to="/mememind"
                className="bg-nb-lavender border-2 border-nb-black shadow-brutal-sm rounded-lg p-4 hover:-translate-y-0.5 transition-transform flex items-center gap-3"
              >
                <Smile className="w-5 h-5 shrink-0" />
                <div>
                  <p className="font-bold text-sm">MemeMind</p>
                  <p className="text-xs font-medium">Visual hooks</p>
                </div>
              </Link>

              <Link
                to="/quiz"
                className="bg-nb-blue border-2 border-nb-black shadow-brutal-sm rounded-lg p-4 hover:-translate-y-0.5 transition-transform flex items-center gap-3"
              >
                <Trophy className="w-5 h-5 shrink-0" />
                <div>
                  <p className="font-bold text-sm">Quiz Arena</p>
                  <p className="text-xs font-medium">
                    {Math.round(overview?.quiz_accuracy ?? 0)}% avg accuracy
                  </p>
                </div>
              </Link>
            </div>
          </BentoCard>

          {/* Collections */}
          <div className="md:col-span-12 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-display font-bold">Your Flashcard Collections</h3>
              <Link
                to="/generator"
                className="bg-nb-yellow border-2 border-nb-black shadow-brutal-sm px-4 py-1.5 rounded-lg text-xs font-bold hover:-translate-y-0.5 transition-transform"
              >
                + New Collection
              </Link>
            </div>

            {collections.length === 0 ? (
              <EmptyStateBanner
                title="No flashcard collections yet"
                description="Upload your first PDF, DOCX, TXT file or paste study notes to generate your first interactive deck."
                actionLabel="Generate My Flashcards"
                onAction={() => navigate('/generator')}
                icon={<Layers className="w-6 h-6" />}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {collections.map((col, idx) => (
                  <Link
                    key={col.id}
                    to={`/study?set=${col.id}`}
                    className={`${
                      collectionPalette[idx % collectionPalette.length]
                    } border-2 border-nb-black shadow-brutal rounded-xl p-6 hover:-translate-y-1 transition-transform flex flex-col justify-between gap-4`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="bg-nb-white border-2 border-nb-black px-3 py-0.5 rounded-md text-xs font-bold">
                        {col.topic || 'General'}
                      </span>
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-lg font-display font-bold line-clamp-1">{col.title}</h4>
                      <p className="text-xs font-bold mt-1 tabular-nums">
                        {col.card_count} cards • {col.mastered_count} mastered
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
};
