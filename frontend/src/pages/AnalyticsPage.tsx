import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
} from 'recharts';
import { Flame, CheckCircle2, Trophy, Clock, AlertCircle } from 'lucide-react';
import { AppShell } from '../layouts/AppShell';
import { BentoCard } from '../components/ui';
import { api, type AnalyticsOverview } from '../services/api';

export const AnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getAnalyticsOverview()
      .then(setData)
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load analytics.');
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell
      title="Learning Analytics"
      subtitle="Track mastery, quiz accuracy, streaks, and retention over time."
    >
      {error && (
        <div className="mb-5 bg-error-container text-on-error-container rounded-lg p-4 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading || !data ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-surface-white rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* KPI Row */}
          <BentoCard className="md:col-span-3 bg-mint-green text-on-mint-green space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">Mastered Cards</span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <p className="text-3xl font-extrabold tabular-nums">
              {data.mastered_flashcards} / {data.total_flashcards}
            </p>
          </BentoCard>

          <BentoCard className="md:col-span-3 bg-lemon-yellow text-on-lemon-yellow space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">Study Streak</span>
              <Flame className="w-4 h-4" />
            </div>
            <p className="text-3xl font-extrabold tabular-nums">{data.streak_days} days</p>
          </BentoCard>

          <BentoCard className="md:col-span-3 bg-sky-blue-soft text-on-sky-blue space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">Quiz Accuracy</span>
              <Trophy className="w-4 h-4" />
            </div>
            <p className="text-3xl font-extrabold tabular-nums">
              {Math.round(data.quiz_accuracy)}%
            </p>
          </BentoCard>

          <BentoCard className="md:col-span-3 bg-coral-soft space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-coral-deep">Due Today</span>
              <Clock className="w-4 h-4 text-coral-deep" />
            </div>
            <p className="text-3xl font-extrabold tabular-nums">{data.due_today}</p>
          </BentoCard>

          {/* 7-Day Activity Bar Chart */}
          <BentoCard className="md:col-span-6 bg-surface-white space-y-4">
            <h2 className="text-lg font-bold">7-Day Study Activity (Cards)</h2>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.daily_activity}>
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--color-on-surface-muted)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: 'var(--color-on-surface-muted)' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-surface-white)',
                      borderColor: 'var(--color-outline-soft)',
                      borderRadius: '16px',
                      color: 'var(--color-on-surface)',
                    }}
                  />
                  <Bar dataKey="cards" fill="var(--color-teal-deep)" radius={[12, 12, 12, 12]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </BentoCard>

          {/* Retention Curve */}
          <BentoCard className="md:col-span-6 bg-sky-blue-soft space-y-4">
            <h2 className="text-lg font-bold">Retention Curve (%)</h2>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.retention_curve}>
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--color-on-surface-muted)' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: 'var(--color-on-surface-muted)' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-surface-white)',
                      borderColor: 'var(--color-outline-soft)',
                      borderRadius: '16px',
                      color: 'var(--color-on-surface)',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="retention"
                    stroke="var(--color-teal-deep)"
                    fill="var(--color-mint-green)"
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </BentoCard>

          {/* Topic Performance */}
          <BentoCard className="md:col-span-12 bg-surface-white space-y-4">
            <h2 className="text-lg font-bold">Topic-Wise Mastery</h2>
            {data.topic_performance.length === 0 ? (
              <p className="text-sm text-on-surface-muted">
                Review flashcards or take a quiz to see topic-by-topic mastery.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.topic_performance.map((t) => (
                  <div key={t.topic} className="bg-cream-white rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between text-sm font-bold">
                      <span>{t.topic}</span>
                      <span className="tabular-nums text-teal-deep">
                        {Math.round(t.mastery_percent)}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-surface-white rounded-full overflow-hidden">
                      <div
                        className="h-full bg-teal-deep rounded-full"
                        style={{ width: `${t.mastery_percent}%` }}
                      />
                    </div>
                    <p className="text-xs text-on-surface-muted tabular-nums">
                      {t.card_count} cards
                    </p>
                  </div>
                ))}
              </div>
            )}
          </BentoCard>
        </div>
      )}
    </AppShell>
  );
};
