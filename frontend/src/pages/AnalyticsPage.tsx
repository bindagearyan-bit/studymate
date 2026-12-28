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
        <div className="mb-5 bg-nb-error-bg text-nb-error border-2 border-nb-black rounded-lg p-4 text-sm font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading || !data ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-nb-white border-2 border-nb-black rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <BentoCard className="md:col-span-3 bg-nb-mint space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase">Mastered Cards</span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <p className="text-3xl font-display font-bold tabular-nums">
              {data.mastered_flashcards} / {data.total_flashcards}
            </p>
          </BentoCard>

          <BentoCard className="md:col-span-3 bg-nb-yellow space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase">Study Streak</span>
              <Flame className="w-4 h-4" />
            </div>
            <p className="text-3xl font-display font-bold tabular-nums">{data.streak_days} days</p>
          </BentoCard>

          <BentoCard className="md:col-span-3 bg-nb-blue space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase">Quiz Accuracy</span>
              <Trophy className="w-4 h-4" />
            </div>
            <p className="text-3xl font-display font-bold tabular-nums">
              {Math.round(data.quiz_accuracy)}%
            </p>
          </BentoCard>

          <BentoCard className="md:col-span-3 bg-nb-coral space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase">Due Today</span>
              <Clock className="w-4 h-4" />
            </div>
            <p className="text-3xl font-display font-bold tabular-nums">{data.due_today}</p>
          </BentoCard>

          <BentoCard className="md:col-span-6 bg-nb-white space-y-4">
            <h2 className="text-lg font-display font-bold">7-Day Study Activity (Cards)</h2>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.daily_activity}>
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#171717' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#171717' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '2px solid #171717',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="cards" fill="#FFE45C" stroke="#171717" strokeWidth={2} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </BentoCard>

          <BentoCard className="md:col-span-6 bg-nb-blue space-y-4">
            <h2 className="text-lg font-display font-bold">Retention Curve (%)</h2>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.retention_curve}>
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#171717' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#171717' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '2px solid #171717',
                      borderRadius: '8px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="retention"
                    stroke="#171717"
                    fill="#B8E6C9"
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </BentoCard>

          <BentoCard className="md:col-span-12 bg-nb-white space-y-4">
            <h2 className="text-lg font-display font-bold">Topic-Wise Mastery</h2>
            {data.topic_performance.length === 0 ? (
              <p className="text-sm font-medium text-nb-muted">
                Review flashcards or take a quiz to see topic-by-topic mastery.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.topic_performance.map((t) => (
                  <div key={t.topic} className="bg-nb-cream border-2 border-nb-black rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between text-sm font-bold">
                      <span>{t.topic}</span>
                      <span className="tabular-nums">{Math.round(t.mastery_percent)}%</span>
                    </div>
                    <div className="w-full h-3 bg-nb-white border border-nb-black rounded overflow-hidden">
                      <div
                        className="h-full bg-nb-mint"
                        style={{ width: `${t.mastery_percent}%` }}
                      />
                    </div>
                    <p className="text-xs font-bold text-nb-muted tabular-nums">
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
