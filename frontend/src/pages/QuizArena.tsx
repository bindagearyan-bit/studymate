import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Trophy,
  Clock,
  CheckCircle2,
  XCircle,
  Sparkles,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { AppShell } from '../layouts/AppShell';
import { BentoCard, EmptyStateBanner } from '../components/ui';
import {
  api,
  type Collection,
  type Quiz,
  type QuizAttemptResult,
} from '../services/api';

export const QuizArena: React.FC = () => {
  const navigate = useNavigate();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [selectedSetId, setSelectedSetId] = useState('');
  const [questionCount, setQuestionCount] = useState(5);

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [result, setResult] = useState<QuizAttemptResult | null>(null);

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getCollections()
      .then((cols) => {
        setCollections(cols);
        if (cols.length > 0) setSelectedSetId(cols[0].id);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load collections.');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!quiz || result) return;
    const timer = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [quiz, result]);

  const handleStartQuiz = async () => {
    if (!selectedSetId) return;
    setGenerating(true);
    setError(null);
    setResult(null);
    setAnswers({});
    setCurrentIdx(0);
    setElapsedSec(0);
    try {
      const q = await api.generateQuiz({ set_id: selectedSetId, count: questionCount });
      setQuiz(q);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate quiz.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!quiz) return;
    setSubmitting(true);
    setError(null);
    try {
      const payload = quiz.questions.map((q) => ({
        question_id: q.id,
        selected_index: answers[q.id] ?? -1,
      }));
      const res = await api.submitQuiz(quiz.id, payload);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit quiz.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const activeQuestion = quiz?.questions[currentIdx];
  const allAnswered = quiz ? quiz.questions.every((q) => answers[q.id] !== undefined) : false;

  return (
    <AppShell
      title="Quiz Arena"
      subtitle="Test your recall with AI-generated multiple-choice quizzes."
    >
      {error && (
        <div className="mb-5 bg-error-container text-on-error-container rounded-lg p-4 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="h-64 bg-surface-white rounded-xl animate-pulse" />
      ) : collections.length === 0 ? (
        <EmptyStateBanner
          title="Create a flashcard deck first"
          description="Quiz Arena generates multiple-choice questions from your flashcard collections."
          actionLabel="Go to Generator"
          onAction={() => navigate('/generator')}
          icon={<Trophy className="w-6 h-6" />}
        />
      ) : result && quiz ? (
        /* Result Screen */
        <div className="max-w-3xl mx-auto space-y-6">
          <BentoCard className="bg-lemon-yellow text-on-lemon-yellow text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-surface-white mx-auto flex items-center justify-center">
              <Trophy className="w-7 h-7 text-tangerine" />
            </div>
            <h2 className="text-3xl font-extrabold tabular-nums">
              {result.score} / {result.total_questions} ({Math.round(result.accuracy_percent)}%)
            </h2>
            <p className="text-sm font-bold">
              Completed in {formatTime(elapsedSec)} • +{result.xp_earned} XP earned!
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setQuiz(null);
                  setResult(null);
                }}
                className="bg-charcoal text-on-charcoal px-6 min-h-[44px] rounded-full text-sm font-bold"
              >
                Take Another Quiz
              </button>
            </div>
          </BentoCard>

          <div className="space-y-4">
            {quiz.questions.map((q, idx) => {
              const r = result.results.find((item) => item.question_id === q.id);
              const isCorrect = r?.is_correct ?? false;
              return (
                <BentoCard
                  key={q.id}
                  className={isCorrect ? 'bg-teal-soft' : 'bg-coral-soft'}
                >
                  <div className="flex items-start gap-3">
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-teal-deep shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-coral-deep shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1.5">
                      <p className="font-bold text-sm">
                        {idx + 1}. {q.question}
                      </p>
                      <p className="text-xs font-semibold">
                        Correct answer: {q.options[r?.correct_index ?? 0]}
                      </p>
                      {r?.explanation && (
                        <p className="text-xs text-on-surface-muted">{r.explanation}</p>
                      )}
                    </div>
                  </div>
                </BentoCard>
              );
            })}
          </div>
        </div>
      ) : quiz && activeQuestion ? (
        /* Active Quiz Screen */
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex items-center justify-between gap-4">
            <span className="bg-surface-white px-4 py-1.5 rounded-full text-xs font-bold shadow-sm tabular-nums">
              Question {currentIdx + 1} of {quiz.questions.length}
            </span>
            <span className="bg-lemon-yellow px-4 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="w-3.5 h-3.5" />
              {formatTime(elapsedSec)}
            </span>
          </div>

          <BentoCard className="bg-surface-white space-y-5">
            <h2 className="text-xl font-bold leading-snug">{activeQuestion.question}</h2>

            <div className="space-y-3">
              {activeQuestion.options.map((opt, optIdx) => {
                const selected = answers[activeQuestion.id] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [activeQuestion.id]: optIdx }))
                    }
                    className={`w-full text-left px-5 py-3.5 min-h-[48px] rounded-lg text-sm font-semibold transition-all border ${
                      selected
                        ? 'bg-charcoal text-on-charcoal border-charcoal'
                        : 'bg-cream-white text-on-surface border-outline-soft hover:bg-pastel-pink-soft'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="bg-cream-white px-5 min-h-[44px] rounded-full text-sm font-bold disabled:opacity-40"
              >
                Previous
              </button>

              {currentIdx < quiz.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="bg-charcoal text-on-charcoal px-6 min-h-[44px] rounded-full text-sm font-bold inline-flex items-center gap-1.5"
                >
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!allAnswered || submitting}
                  onClick={handleSubmitQuiz}
                  className="bg-tangerine text-on-tangerine px-6 min-h-[44px] rounded-full text-sm font-extrabold disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Quiz'}
                </button>
              )}
            </div>
          </BentoCard>
        </div>
      ) : (
        /* Quiz Setup Screen */
        <BentoCard className="max-w-xl mx-auto bg-surface-white space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-lemon-yellow flex items-center justify-center">
              <Trophy className="w-6 h-6 text-charcoal" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Start a New Quiz</h2>
              <p className="text-xs text-on-surface-muted">
                Pick a collection and question count to test your memory.
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="quiz-collection" className="block text-xs font-bold mb-1.5">
              Flashcard Collection
            </label>
            <select
              id="quiz-collection"
              value={selectedSetId}
              onChange={(e) => setSelectedSetId(e.target.value)}
              className="w-full px-4 min-h-[44px] rounded-full bg-cream-white border border-outline-soft text-sm"
            >
              {collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.card_count} cards)
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-bold mb-2">Number of Questions</span>
            <div className="flex gap-2">
              {[5, 10].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setQuestionCount(num)}
                  className={`flex-1 min-h-[42px] rounded-full text-sm font-bold tabular-nums ${
                    questionCount === num
                      ? 'bg-charcoal text-on-charcoal'
                      : 'bg-cream-white text-on-surface'
                  }`}
                >
                  {num} Questions
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={generating}
            onClick={handleStartQuiz}
            className="w-full bg-charcoal text-on-charcoal min-h-[48px] rounded-full font-bold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            <span>{generating ? 'Generating Quiz...' : 'Start Quiz'}</span>
          </button>
        </BentoCard>
      )}
    </AppShell>
  );
};
