import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Sparkles,
  Smile,
  Trophy,
  BarChart3,
  ArrowRight,
  RotateCw,
  UploadCloud,
  Brain,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="min-h-screen bg-cream-white text-on-surface">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-cream-white/95 backdrop-blur border-b border-outline-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-pastel-pink flex items-center justify-center text-charcoal">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-lg tracking-tight">StudyMate AI</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 bg-surface-white rounded-full p-1 shadow-sm">
            <a
              href="#home"
              className="px-4 py-1.5 rounded-full text-sm font-semibold bg-charcoal text-on-charcoal"
            >
              Home
            </a>
            <a
              href="#features"
              className="px-4 py-1.5 rounded-full text-sm font-semibold text-on-surface-muted hover:text-charcoal"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="px-4 py-1.5 rounded-full text-sm font-semibold text-on-surface-muted hover:text-charcoal"
            >
              How It Works
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <Link
                to="/dashboard"
                className="bg-charcoal text-on-charcoal px-5 min-h-[42px] rounded-full text-sm font-semibold inline-flex items-center gap-2 hover:scale-[1.02] transition-transform"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/auth?mode=signin"
                  className="bg-surface-white text-on-surface px-4 min-h-[42px] rounded-full text-sm font-semibold inline-flex items-center shadow-sm hover:bg-pastel-pink-soft transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/auth?mode=signup"
                  className="bg-charcoal text-on-charcoal px-5 min-h-[42px] rounded-full text-sm font-semibold inline-flex items-center gap-1.5 hover:scale-[1.02] transition-transform"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="home" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-6 space-y-6"
          >
            <span className="inline-flex items-center gap-2 bg-pastel-pink text-on-pastel-pink px-4 py-1.5 rounded-full text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              AI-Powered Personal Study Coach
            </span>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.15]">
              Learn Smarter.{' '}
              <span className="text-teal-deep">Remember Longer.</span>
            </h1>

            <p className="text-base sm:text-lg text-on-surface-muted leading-relaxed max-w-xl">
              Turn dense PDFs, lecture notes, and textbooks into interactive 3D flashcards,
              memorable MemeMind visual hooks, smart spaced-repetition decks, and adaptive
              quizzes in seconds.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={user ? '/generator' : '/auth?mode=signup'}
                className="bg-tangerine text-on-tangerine px-7 min-h-[48px] rounded-full font-bold text-sm inline-flex items-center gap-2 shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-transform"
              >
                <Sparkles className="w-4 h-4" />
                <span>Try AI Generator</span>
              </Link>
              <a
                href="#features"
                className="bg-surface-white text-on-surface px-6 min-h-[48px] rounded-full font-semibold text-sm inline-flex items-center shadow-sm hover:bg-pastel-pink-soft transition-colors"
              >
                Explore Features
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-semibold text-on-surface-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-deep" /> PDF, DOCX &amp; TXT Support
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-deep" /> SM-2 Smart Revision
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-deep" /> Web &amp; Flutter Ready
              </span>
            </div>
          </motion.div>

          {/* Interactive 3D Flashcard Preview */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="bg-pastel-pink rounded-xl p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold bg-surface-white px-3 py-1 rounded-full">
                  Interactive Preview — Click Card to Flip
                </span>
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold bg-charcoal text-on-charcoal px-3 py-1.5 rounded-full"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  Flip
                </button>
              </div>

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
                className="perspective-1200 cursor-pointer h-64 sm:h-72"
              >
                <div
                  className={`relative w-full h-full preserve-3d transition-transform duration-500 ${
                    flipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Front */}
                  <div className="absolute inset-0 backface-hidden bg-surface-white rounded-xl p-6 flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="bg-coral-soft text-on-coral-pink text-xs font-bold px-3 py-1 rounded-full">
                        Biology • Medium
                      </span>
                      <span className="text-xs font-semibold text-on-surface-muted">Front</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-center px-2">
                      Why are mitochondria called the powerhouse of the cell?
                    </h2>
                    <p className="text-xs text-center text-on-surface-muted font-semibold">
                      Tap to reveal answer, simple explanation &amp; example
                    </p>
                  </div>

                  {/* Back */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 bg-warm-peach rounded-xl p-6 flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="bg-mint-green text-on-mint-green text-xs font-bold px-3 py-1 rounded-full">
                        Answer &amp; Hook
                      </span>
                      <span className="text-xs font-semibold text-on-surface-muted">Back</span>
                    </div>
                    <div className="space-y-2">
                      <p className="font-bold text-base">
                        They convert nutrients into ATP (adenosine triphosphate), the cell&apos;s usable energy currency.
                      </p>
                      <p className="text-sm text-on-surface-muted">
                        <strong>Simple explanation:</strong> Think of mitochondria like a phone charger—they turn raw power into the exact battery charge your cell can run on.
                      </p>
                    </div>
                    <div className="flex gap-2 justify-center">
                      <span className="bg-coral-soft text-xs font-bold px-3 py-1 rounded-full">Again</span>
                      <span className="bg-warm-orange-soft text-xs font-bold px-3 py-1 rounded-full">Hard</span>
                      <span className="bg-pastel-pink text-xs font-bold px-3 py-1 rounded-full">Good</span>
                      <span className="bg-mint-green text-xs font-bold px-3 py-1 rounded-full">Easy</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Core Features Bento Grid */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl font-extrabold tracking-tight mb-3">
            Everything you need to master any subject
          </h2>
          <p className="text-on-surface-muted">
            Built around cognitive science, playful visual hooks, and clean distraction-free study workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-warm-orange-soft rounded-xl p-6 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-full bg-tangerine flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-charcoal" />
            </div>
            <h3 className="text-lg font-bold">AI Flashcard Generator</h3>
            <p className="text-sm text-on-surface-muted">
              Upload PDFs, DOCX, TXT, or paste notes. Gemini extracts key concepts into structured Q&amp;A cards.
            </p>
          </div>

          <div className="bg-lavender-soft rounded-xl p-6 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-full bg-lavender flex items-center justify-center">
              <Smile className="w-6 h-6 text-charcoal" />
            </div>
            <h3 className="text-lg font-bold">MemeMind Visuals</h3>
            <p className="text-sm text-on-surface-muted">
              Pair tricky topics with humorous, concept-matched educational visuals and memorable captions.
            </p>
          </div>

          <div className="bg-teal-soft rounded-xl p-6 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-full bg-mint-green flex items-center justify-center">
              <Trophy className="w-6 h-6 text-charcoal" />
            </div>
            <h3 className="text-lg font-bold">Quiz Arena &amp; XP</h3>
            <p className="text-sm text-on-surface-muted">
              Test your recall with timed multiple-choice quizzes, instant explanations, and XP rewards.
            </p>
          </div>

          <div className="bg-sky-blue-soft rounded-xl p-6 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-full bg-sky-blue flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-charcoal" />
            </div>
            <h3 className="text-lg font-bold">Smart Revision Analytics</h3>
            <p className="text-sm text-on-surface-muted">
              Spaced-repetition scheduling tracks weak topics, daily streaks, and long-term retention curves.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-surface-white rounded-xl p-8 sm:p-10 shadow-sm">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-8 text-center">
            From messy notes to long-term mastery in 3 steps
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-pastel-pink-soft rounded-lg p-6 space-y-2">
              <div className="w-10 h-10 rounded-full bg-pastel-pink flex items-center justify-center font-extrabold">
                <UploadCloud className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg">1. Upload Study Material</h3>
              <p className="text-sm text-on-surface-muted">
                Drop a PDF, DOCX, TXT file or paste lecture notes directly into the generator.
              </p>
            </div>
            <div className="bg-warm-peach-soft rounded-lg p-6 space-y-2">
              <div className="w-10 h-10 rounded-full bg-warm-peach flex items-center justify-center font-extrabold">
                <Brain className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg">2. AI Structures &amp; Visualizes</h3>
              <p className="text-sm text-on-surface-muted">
                Gemini builds clear flashcards with examples while MemeMind attaches visual memory hooks.
              </p>
            </div>
            <div className="bg-teal-soft rounded-lg p-6 space-y-2">
              <div className="w-10 h-10 rounded-full bg-mint-green flex items-center justify-center font-extrabold">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg">3. Study, Quiz &amp; Retain</h3>
              <p className="text-sm text-on-surface-muted">
                Rate recall difficulty to schedule smart revisions and verify mastery in Quiz Arena.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-pastel-pink rounded-xl p-8 sm:p-12 text-center shadow-sm space-y-4">
          <h2 className="text-3xl font-extrabold tracking-tight">
            Ready to upgrade how you study?
          </h2>
          <p className="text-on-surface-muted max-w-xl mx-auto">
            Create your free StudyMate AI workspace and turn today&apos;s notes into lasting knowledge.
          </p>
          <div className="pt-2">
            <Link
              to={user ? '/dashboard' : '/auth?mode=signup'}
              className="bg-charcoal text-on-charcoal px-8 min-h-[48px] rounded-full font-bold text-sm inline-flex items-center gap-2 hover:scale-[1.02] transition-transform"
            >
              <span>Start Learning Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-outline-soft py-8 mt-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-on-surface-muted">
          <span className="font-bold text-on-surface">StudyMate AI — Learn Smarter. Remember Longer.</span>
          <span>Built with React, FastAPI, Gemini AI &amp; Supabase</span>
        </div>
      </footer>
    </div>
  );
};
