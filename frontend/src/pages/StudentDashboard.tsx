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
  'bg-pastel-pink-soft',
  'bg-warm-peach-soft',
  'bg-teal-soft',
  'bg-lavender-soft',
  'bg-sky-blue-soft',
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
      subtitle="Here is your personalized study overview for today."
    >
      {error && (
        <div className="mb-5 bg-error-container text-on-error-container rounded-lg p-4 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="md:col-span-6 h-44 bg-surface-white rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Warm Peach Welcome Banner */}
          <BentoCard className="md:col-span-7 bg-warm-peach flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 bg-surface-white px-3 py-1 rounded-full text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-tangerine" />
                Daily Study Coach
              </span>
              <h2 className="text-2xl font-extrabold">
                Ready to turn today&apos;s notes into mastery?
              </h2>
              <p className="text-sm text-on-surface-muted">
                Upload a PDF, DOCX, or paste notes to generate AI flashcards with MemeMind visual hooks.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/generator"
                className="bg-charcoal text-on-charcoal px-6 min-h-[44px] rounded-full text-sm font-bold inline-flex items-center gap-2 hover:scale-[1.02] transition-transform"
              >
                <Sparkles className="w-4 h-4" />
                <span>Generate Flashcards</span>
              </Link>
              <Link
                to="/study"
                className="bg-surface-white text-on-surface px-5 min-h-[44px] rounded-full text-sm font-semibold inline-flex items-center gap-2 hover:bg-pastel-pink-soft transition-colors"
              >
                <span>Start Studying</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </BentoCard>

          {/* Muted Teal Learning Progress Ring */}
          <BentoCard className="md:col-span-5 bg-muted-teal text-on-muted-teal flex items-center justify-between gap-4" delay={0.05}>
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider opacity-80">
                Daily Progress
              </span>
              <h2 className="text-2xl font-extrabold">
                {overview?.mastered_flashcards ?? 0} / {overview?.total_flashcards ?? 0}
              </h2>
              <p className="text-sm opacity-85">Cards mastered across all collections</p>
              <div className="inline-flex items-center gap-1.5 bg-lemon-yellow text-on-lemon-yellow px-3 py-1 rounded-full text-xs font-bold tabular-nums">
                <Flame className="w-3.5 h-3.5" />
                <span>{overview?.streak_days ?? profile?.streak_days ?? 0} day streak</span>
              </div>
            </div>
            <ProgressRingSVG
              percent={masteryPercent}
              size={108}
              strokeColor="#FFF9E9"
              trackColor="rgba(255,249,233,0.24)"
              label="Mastered"
            />
          </BentoCard>

          {/* Pending Revisions Card */}
          <BentoCard className="md:col-span-4 bg-coral-soft flex flex-col justify-between gap-3" delay={0.1}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-coral-deep">Due Today</span>
              <Clock className="w-4 h-4 text-coral-deep" />
            </div>
            <div>
              <p className="text-3xl font-extrabold tabular-nums">
                {overview?.due_today ?? 0}
              </p>
              <p className="text-xs text-on-surface-muted mt-0.5">
                {overview?.upcoming_revisions ?? 0} upcoming • {overview?.completed_revisions ?? 0} completed
              </p>
            </div>
            <Link
              to="/study?mode=due"
              className="bg-coral-deep text-on-coral-deep px-4 min-h-[40px] rounded-full text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-95"
            >
              <span>Review Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </BentoCard>

          {/* Quick Actions */}
          <BentoCard className="md:col-span-8 bg-surface-white flex flex-col justify-between gap-4" delay={0.14}>
            <h3 className="text-lg font-bold">Quick Actions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Link
                to="/generator"
                className="bg-warm-orange-soft rounded-lg p-4 hover:scale-[1.01] transition-transform flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-full bg-tangerine flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-sm">Upload Notes</p>
                  <p className="text-xs text-on-surface-muted">PDF, DOCX, TXT</p>
                </div>
              </Link>

              <Link
                to="/mememind"
                className="bg-lavender-soft rounded-lg p-4 hover:scale-[1.01] transition-transform flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-full bg-lavender flex items-center justify-center shrink-0">
                  <Smile className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-sm">MemeMind</p>
                  <p className="text-xs text-on-surface-muted">Visual hooks</p>
                </div>
              </Link>

              <Link
                to="/quiz"
                className="bg-sky-blue-soft rounded-lg p-4 hover:scale-[1.01] transition-transform flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-full bg-sky-blue flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-sm">Quiz Arena</p>
                  <p className="text-xs text-on-surface-muted">
                    {Math.round(overview?.quiz_accuracy ?? 0)}% avg accuracy
                  </p>
                </div>
              </Link>
            </div>
          </BentoCard>

          {/* Recent Collections */}
          <div className="md:col-span-12 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">Your Flashcard Collections</h3>
              <Link
                to="/generator"
                className="text-sm font-bold text-teal-deep hover:underline"
              >
                + New Collection
              </Link>
            </div>

            {collections.length === 0 ? (
              <EmptyStateBanner
                title="No flashcard collections yet"
                description="Upload your first PDF, DOCX, TXT file or paste study notes to let Gemini generate your first interactive deck."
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
                    } rounded-xl p-6 shadow-sm hover:scale-[1.01] transition-transform flex flex-col justify-between gap-4`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="bg-surface-white px-3 py-1 rounded-full text-xs font-bold">
                        {col.topic || 'General'}
                      </span>
                      <BookOpen className="w-4 h-4 text-on-surface-muted" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold line-clamp-1">{col.title}</h4>
                      <p className="text-xs text-on-surface-muted mt-1 tabular-nums">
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
