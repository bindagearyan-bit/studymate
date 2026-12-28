import React, { useEffect, useState } from 'react';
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
  Clock,
  FileText,
  Zap,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';

const demoSteps = [
  {
    id: 'upload',
    label: '1. Upload',
    title: 'Cellular_Respiration.pdf',
    subtitle: '12 pages • Extracted 2,480 words',
    badge: 'PDF Ready',
    color: 'bg-pastel-pink-soft',
  },
  {
    id: 'ai',
    label: '2. AI Analysis',
    title: 'Gemini 2.5 Flash',
    subtitle: 'Identifying key concepts, examples & difficulty',
    badge: 'Processing',
    color: 'bg-warm-orange-soft',
  },
  {
    id: 'cards',
    label: '3. Flashcards',
    title: '10 Structured Cards',
    subtitle: 'Q&A, plain-English explanation & real examples',
    badge: 'Generated',
    color: 'bg-teal-soft',
  },
  {
    id: 'quiz',
    label: '4. Quiz Arena',
    title: '5-Question MCQ Quiz',
    subtitle: 'Instant feedback & +85 XP earned',
    badge: '92% Score',
    color: 'bg-lavender-soft',
  },
  {
    id: 'progress',
    label: '5. Progress',
    title: '7-Day Streak Active',
    subtitle: '84% mastery • Next revision scheduled',
    badge: 'SM-2 Synced',
    color: 'bg-sky-blue-soft',
  },
];

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const [flipped, setFlipped] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [activeNav, setActiveNav] = useState<'home' | 'how-it-works' | 'features'>('home');

  useEffect(() => {
    const sections: Array<'home' | 'how-it-works' | 'features'> = ['home', 'how-it-works', 'features'];
    const onScroll = () => {
      const y = window.scrollY + 140;
      let current: 'home' | 'how-it-works' | 'features' = 'home';
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y) {
          current = id;
        }
      }
      setActiveNav(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % demoSteps.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-cream-white text-on-surface">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-cream-white/95 backdrop-blur border-b border-outline-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-pastel-pink flex items-center justify-center text-charcoal">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight block leading-none">
                StudyMate AI
              </span>
              <span className="text-[11px] font-semibold text-on-surface-muted hidden sm:block">
                Learn Smarter. Remember Longer.
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1 bg-surface-white rounded-full p-1 shadow-sm">
            {(
              [
                { id: 'home', label: 'Home' },
                { id: 'how-it-works', label: 'How It Works' },
                { id: 'features', label: 'Features' },
              ] as const
            ).map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveNav(item.id)}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                  activeNav === item.id
                    ? 'bg-charcoal text-on-charcoal'
                    : 'text-on-surface-muted hover:text-charcoal'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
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
                  <span>Start Learning Free</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 1. Premium Hero Section */}
      <section id="home" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <span className="inline-flex items-center gap-2 bg-pastel-pink text-on-pastel-pink px-4 py-1.5 rounded-full text-xs font-extrabold">
              <Sparkles className="w-3.5 h-3.5" />
              AI-Powered Personal Study Coach
            </span>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
              Turn Your Notes Into{' '}
              <span className="text-teal-deep">Smarter Learning.</span>
            </h1>

            <p className="text-base sm:text-lg text-on-surface-muted leading-relaxed max-w-xl">
              Upload your study materials and let StudyMate AI transform them into intelligent
              flashcards, interactive quizzes and personalized revision sessions. Learn faster,
              remember longer and study with confidence.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={user ? '/generator' : '/auth?mode=signup'}
                className="bg-charcoal text-on-charcoal px-7 min-h-[48px] rounded-full font-bold text-sm inline-flex items-center gap-2 shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-transform"
              >
                <Sparkles className="w-4 h-4 text-tangerine" />
                <span>Start Learning Free</span>
              </Link>
              <a
                href="#how-it-works"
                className="bg-surface-white text-on-surface px-6 min-h-[48px] rounded-full font-semibold text-sm inline-flex items-center shadow-sm hover:bg-pastel-pink-soft transition-colors"
              >
                Explore How It Works
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-semibold text-on-surface-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-deep" /> PDF, DOCX &amp; TXT
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-deep" /> SM-2 Spaced Repetition
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-deep" /> MemeMind Visuals
              </span>
            </div>
          </motion.div>

          {/* Interactive Product Demonstration */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="bg-surface-white rounded-xl p-6 sm:p-7 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-teal-deep">
                  Live Product Demo
                </span>
                <span className="text-xs font-bold bg-lemon-yellow px-3 py-1 rounded-full">
                  Sample Workflow
                </span>
              </div>

              {/* Step Selector Pills */}
              <div className="flex flex-wrap gap-1.5">
                {demoSteps.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                      activeStep === idx
                        ? 'bg-charcoal text-on-charcoal'
                        : 'bg-cream-white text-on-surface-muted hover:text-charcoal'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {/* Active Demo Card */}
              <motion.div
                key={demoSteps[activeStep].id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={`${demoSteps[activeStep].color} rounded-lg p-5 flex items-center justify-between gap-4`}
              >
                <div className="space-y-1">
                  <span className="text-xs font-extrabold bg-surface-white px-2.5 py-0.5 rounded-full inline-block">
                    {demoSteps[activeStep].badge}
                  </span>
                  <h3 className="text-lg font-extrabold">{demoSteps[activeStep].title}</h3>
                  <p className="text-xs text-on-surface-muted font-semibold">
                    {demoSteps[activeStep].subtitle}
                  </p>
                </div>
                <FileText className="w-8 h-8 text-charcoal shrink-0 opacity-80" />
              </motion.div>

              {/* Interactive 3D Flashcard Preview */}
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
                className="perspective-1200 cursor-pointer h-44"
              >
                <div
                  className={`relative w-full h-full preserve-3d transition-transform duration-500 ${
                    flipped ? 'rotate-y-180' : ''
                  }`}
                >
                  <div className="absolute inset-0 backface-hidden bg-pastel-pink rounded-lg p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="bg-surface-white px-3 py-0.5 rounded-full">Biology • Easy</span>
                      <span className="inline-flex items-center gap-1 text-on-surface-muted">
                        <RotateCw className="w-3 h-3" /> Tap to flip
                      </span>
                    </div>
                    <p className="font-bold text-center text-base">
                      Why are mitochondria called the powerhouse of the cell?
                    </p>
                    <span className="text-[11px] text-center text-on-surface-muted font-semibold">
                      Interactive 3D Flashcard
                    </span>
                  </div>

                  <div className="absolute inset-0 backface-hidden rotate-y-180 bg-warm-peach rounded-lg p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="bg-mint-green px-3 py-0.5 rounded-full">Answer</span>
                      <span className="text-on-surface-muted">Tap to flip back</span>
                    </div>
                    <p className="text-sm font-bold text-center">
                      They convert nutrients into ATP—like a phone charger turning raw electricity into usable battery power.
                    </p>
                    <div className="flex justify-center gap-1.5 text-[11px] font-bold">
                      <span className="bg-coral-soft px-2.5 py-0.5 rounded-full">Again</span>
                      <span className="bg-warm-orange-soft px-2.5 py-0.5 rounded-full">Hard</span>
                      <span className="bg-pastel-pink px-2.5 py-0.5 rounded-full">Good</span>
                      <span className="bg-mint-green px-2.5 py-0.5 rounded-full">Easy</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. How StudyMate Works */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-surface-white rounded-xl p-8 sm:p-10 shadow-sm">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-3xl font-extrabold tracking-tight mb-2">How StudyMate Works</h2>
            <p className="text-on-surface-muted text-sm sm:text-base">
              Go from messy lecture notes to structured, long-term mastery in three simple steps.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-pastel-pink-soft rounded-lg p-6 space-y-2.5">
              <div className="w-10 h-10 rounded-full bg-pastel-pink flex items-center justify-center">
                <UploadCloud className="w-5 h-5" />
              </div>
              <span className="text-xs font-extrabold text-coral-deep block">STEP 1</span>
              <h3 className="font-bold text-lg">Upload Your Notes</h3>
              <p className="text-sm text-on-surface-muted">
                Upload PDF, DOCX or TXT files, or paste lecture notes directly.
              </p>
            </div>
            <div className="bg-warm-peach-soft rounded-lg p-6 space-y-2.5">
              <div className="w-10 h-10 rounded-full bg-warm-peach flex items-center justify-center">
                <Brain className="w-5 h-5" />
              </div>
              <span className="text-xs font-extrabold text-charcoal block">STEP 2</span>
              <h3 className="font-bold text-lg">AI Creates Your Study Material</h3>
              <p className="text-sm text-on-surface-muted">
                Gemini analyses the content and generates structured flashcards and quizzes.
              </p>
            </div>
            <div className="bg-teal-soft rounded-lg p-6 space-y-2.5">
              <div className="w-10 h-10 rounded-full bg-mint-green flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <span className="text-xs font-extrabold text-teal-deep block">STEP 3</span>
              <h3 className="font-bold text-lg">Learn and Revise</h3>
              <p className="text-sm text-on-surface-muted">
                Study using flashcards, attempt quizzes and track your progress.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3–8. Feature Sections */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="text-center max-w-2xl mx-auto mb-6">
          <h2 className="text-3xl font-extrabold tracking-tight mb-2">
            Built for how students actually learn
          </h2>
          <p className="text-on-surface-muted">
            Six integrated study tools working together in one calm, distraction-free workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-warm-orange-soft rounded-xl p-6 shadow-sm space-y-3">
            <div className="w-11 h-11 rounded-full bg-tangerine flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold">AI Flashcard Generator</h3>
            <p className="text-sm text-on-surface-muted">
              Extracts text from PDF, DOCX, and TXT files and builds structured Q&amp;A cards with plain-English explanations and examples.
            </p>
          </div>

          <div className="bg-pastel-pink-soft rounded-xl p-6 shadow-sm space-y-3">
            <div className="w-11 h-11 rounded-full bg-pastel-pink flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold">Interactive Flashcards</h3>
            <p className="text-sm text-on-surface-muted">
              Smooth 3D flip cards with topic tags, difficulty badges, and keyboard-friendly study navigation.
            </p>
          </div>

          <div className="bg-lavender-soft rounded-xl p-6 shadow-sm space-y-3">
            <div className="w-11 h-11 rounded-full bg-lavender flex items-center justify-center">
              <Smile className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold">MemeMind</h3>
            <p className="text-sm text-on-surface-muted">
              Pairs difficult concepts with humorous, concept-matched educational visuals and memorable captions.
            </p>
          </div>

          <div className="bg-lemon-yellow/45 rounded-xl p-6 shadow-sm space-y-3">
            <div className="w-11 h-11 rounded-full bg-lemon-yellow flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold">Quiz Arena</h3>
            <p className="text-sm text-on-surface-muted">
              Timed multiple-choice quizzes generated from your own collections with instant answer explanations and XP.
            </p>
          </div>

          <div className="bg-coral-soft rounded-xl p-6 shadow-sm space-y-3">
            <div className="w-11 h-11 rounded-full bg-coral-pink flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold">Smart Revision</h3>
            <p className="text-sm text-on-surface-muted">
              SM-2 spaced repetition schedules cards right before you forget them using Again, Hard, Good, and Easy ratings.
            </p>
          </div>

          <div className="bg-sky-blue-soft rounded-xl p-6 shadow-sm space-y-3">
            <div className="w-11 h-11 rounded-full bg-sky-blue flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold">Learning Analytics</h3>
            <p className="text-sm text-on-surface-muted">
              Track daily study streaks, topic mastery, quiz accuracy, and 7-day retention curves in real time.
            </p>
          </div>
        </div>
      </section>

      {/* 9. Why Choose StudyMate */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-teal-soft rounded-xl p-8 sm:p-10 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <Zap className="w-6 h-6 text-teal-deep shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-base">Minutes, Not Hours</h3>
              <p className="text-sm text-on-surface-muted mt-1">
                Stop spending all evening formatting flashcards—generate a complete deck in seconds.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Brain className="w-6 h-6 text-teal-deep shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-base">Science-Backed Recall</h3>
              <p className="text-sm text-on-surface-muted mt-1">
                Active recall, spaced repetition, and visual hooks work together for exam-ready memory.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-teal-deep shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-base">Private &amp; Secure</h3>
              <p className="text-sm text-on-surface-muted mt-1">
                Your study materials and progress are protected with row-level security.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Final CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-pastel-pink rounded-xl p-8 sm:p-12 text-center shadow-sm space-y-4">
          <h2 className="text-3xl font-extrabold tracking-tight">
            Ready to turn your notes into lasting knowledge?
          </h2>
          <p className="text-on-surface-muted max-w-xl mx-auto">
            Create your free StudyMate AI account and generate your first study deck today.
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

      {/* 11. Footer */}
      <footer className="border-t border-outline-soft py-8 mt-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-on-surface-muted">
          <span className="font-bold text-on-surface">
            StudyMate AI — Learn Smarter. Remember Longer.
          </span>
          <span>Powered by React, FastAPI, Gemini AI &amp; Supabase</span>
        </div>
      </footer>
    </div>
  );
};
