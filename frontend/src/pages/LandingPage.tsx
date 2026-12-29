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
  Star,
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import {
  FloatingHeroDecorations,
  DecorativeArrow,
  SectionDivider,
} from '../components/Decorations';
import { NbMarquee } from '../components/ui/nb-components';

const workflowSteps = [
  { num: '01', title: 'UPLOAD', desc: 'Upload PDFs, DOCX files or paste study notes.', color: 'bg-nb-yellow' },
  { num: '02', title: 'GENERATE', desc: 'AI converts your material into structured flashcards.', color: 'bg-nb-coral' },
  { num: '03', title: 'LEARN', desc: 'Study using interactive flashcards and explanations.', color: 'bg-nb-blue' },
  { num: '04', title: 'TEST', desc: 'Challenge yourself with AI-generated quizzes.', color: 'bg-nb-lavender' },
  { num: '05', title: 'IMPROVE', desc: 'Track your progress and revise using spaced repetition.', color: 'bg-nb-mint' },
];

const demoSteps = [
  { id: 'upload', label: '01 Upload', title: 'Cellular_Respiration.pdf', sub: '12 pages • 2,480 words extracted', bg: 'bg-nb-yellow' },
  { id: 'ai', label: '02 Generate', title: 'StudyMate AI Engine', sub: 'Structuring concepts, examples & topics', bg: 'bg-nb-coral' },
  { id: 'cards', label: '03 Learn', title: '10 Flashcards Ready', sub: 'Interactive 3D cards + MemeMind hooks', bg: 'bg-nb-blue' },
  { id: 'quiz', label: '04 Test', title: 'Quiz Arena: 92%', sub: '5 MCQs completed • +85 XP', bg: 'bg-nb-lavender' },
  { id: 'improve', label: '05 Improve', title: '7-Day Streak Active', sub: 'SM-2 spaced repetition scheduled', bg: 'bg-nb-mint' },
];

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const [flipped, setFlipped] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [activeNav, setActiveNav] = useState<'features' | 'how-it-works' | 'benefits'>('how-it-works');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % demoSteps.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const sections: Array<'how-it-works' | 'features' | 'benefits'> = ['how-it-works', 'features', 'benefits'];
    const onScroll = () => {
      const y = window.scrollY + 140;
      let current: 'how-it-works' | 'features' | 'benefits' = 'how-it-works';
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y) current = id;
      }
      setActiveNav(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-nb-cream bg-dots text-nb-black">
      {/* Navigation Bar */}
      <header className="sticky top-0 z-30 bg-nb-cream/95 backdrop-blur border-b-2 border-nb-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-lg bg-nb-yellow border-2 border-nb-black shadow-brutal-sm flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">StudyMate AI</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1.5 bg-nb-white border-2 border-nb-black rounded-lg p-1 shadow-brutal-sm">
            {(
              [
                { id: 'how-it-works', label: 'How It Works' },
                { id: 'features', label: 'Features' },
                { id: 'benefits', label: 'Benefits' },
              ] as const
            ).map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveNav(item.id)}
                className={`px-4 py-1.5 rounded-md text-sm font-bold transition-colors ${
                  activeNav === item.id
                    ? 'bg-nb-yellow text-nb-black border border-nb-black'
                    : 'text-nb-muted hover:text-nb-black'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <Link
                to="/dashboard"
                className="bg-nb-yellow text-nb-black border-2 border-nb-black shadow-brutal-sm px-5 min-h-[42px] rounded-lg text-sm font-bold inline-flex items-center gap-2 hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-all"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/auth?mode=signin"
                  className="bg-nb-white text-nb-black border-2 border-nb-black shadow-brutal-sm px-4 min-h-[42px] rounded-lg text-sm font-bold inline-flex items-center hover:bg-nb-blue transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/auth?mode=signup"
                  className="bg-nb-yellow text-nb-black border-2 border-nb-black shadow-brutal-sm px-5 min-h-[42px] rounded-lg text-sm font-bold inline-flex items-center gap-1.5 hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-all"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 1. Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 relative">
        <FloatingHeroDecorations />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 bg-nb-lavender border-2 border-nb-black shadow-brutal-sm px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Learn Smarter. Remember Longer.
            </div>

            <h1 className="text-4xl sm:text-6xl font-display font-bold tracking-tight leading-[1.06]">
              Turn Your Notes Into{' '}
              <span className="bg-nb-yellow px-2 border-2 border-nb-black inline-block -rotate-1">
                Your Next A+.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-nb-muted leading-relaxed max-w-xl font-medium">
              Upload your study material, generate AI-powered flashcards, test your knowledge and
              remember more with smarter revision.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1 relative">
              <Link
                to={user ? '/generator' : '/auth?mode=signup'}
                className="bg-nb-yellow text-nb-black border-2 border-nb-black shadow-brutal px-7 min-h-[50px] rounded-lg font-bold text-sm inline-flex items-center gap-2 hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Start Learning Free</span>
              </Link>
              <a
                href="#features"
                className="bg-nb-white text-nb-black border-2 border-nb-black shadow-brutal px-6 min-h-[50px] rounded-lg font-bold text-sm inline-flex items-center hover:bg-nb-blue transition-colors"
              >
                Explore Features
              </a>
              <DecorativeArrow className="hidden xl:block -mt-4 ml-2" />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 bg-nb-white border-2 border-nb-black px-3 py-1 rounded-md">
                <CheckCircle2 className="w-4 h-4" /> PDF, DOCX &amp; TXT
              </span>
              <span className="inline-flex items-center gap-1.5 bg-nb-white border-2 border-nb-black px-3 py-1 rounded-md">
                <CheckCircle2 className="w-4 h-4" /> SM-2 Spaced Repetition
              </span>
              <span className="inline-flex items-center gap-1.5 bg-nb-white border-2 border-nb-black px-3 py-1 rounded-md">
                <CheckCircle2 className="w-4 h-4" /> Quiz Arena &amp; MemeMind
              </span>
            </div>
          </motion.div>

          {/* Animated Product Preview */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="bg-nb-white border-2 border-nb-black shadow-brutal-lg rounded-xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between border-b-2 border-nb-black pb-3">
                <span className="font-display font-bold text-sm uppercase tracking-wider">
                  StudyMate Workflow Preview
                </span>
                <span className="bg-nb-mint border-2 border-nb-black px-2.5 py-0.5 rounded-md text-xs font-bold">
                  LIVE DEMO
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {demoSteps.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`px-3 py-1 rounded-md text-xs font-bold border-2 border-nb-black transition-all ${
                      activeStep === idx ? 'bg-nb-yellow shadow-brutal-sm' : 'bg-nb-cream hover:bg-nb-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <motion.div
                key={demoSteps[activeStep].id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`${demoSteps[activeStep].bg} border-2 border-nb-black rounded-lg p-4 flex items-center justify-between gap-3`}
              >
                <div>
                  <h3 className="font-display font-bold text-lg">{demoSteps[activeStep].title}</h3>
                  <p className="text-xs font-bold text-nb-black/80">{demoSteps[activeStep].sub}</p>
                </div>
                <FileText className="w-7 h-7 shrink-0" />
              </motion.div>

              {/* Interactive 3D Flashcard */}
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
                  <div className="absolute inset-0 backface-hidden bg-nb-cream border-2 border-nb-black rounded-lg p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="bg-nb-coral border border-nb-black px-2.5 py-0.5 rounded-md">
                        Biology • Easy
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <RotateCw className="w-3.5 h-3.5" /> Click to flip
                      </span>
                    </div>
                    <p className="font-display font-bold text-center text-base sm:text-lg">
                      Why are mitochondria called the powerhouse of the cell?
                    </p>
                    <span className="text-[11px] text-center font-bold text-nb-muted uppercase">
                      Interactive Flashcard
                    </span>
                  </div>

                  <div className="absolute inset-0 backface-hidden rotate-y-180 bg-nb-mint border-2 border-nb-black rounded-lg p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="bg-nb-white border border-nb-black px-2.5 py-0.5 rounded-md">
                        Answer
                      </span>
                      <span>Click to flip back</span>
                    </div>
                    <p className="text-sm font-bold text-center">
                      They convert nutrients into ATP—the cell&apos;s usable energy currency.
                    </p>
                    <div className="flex justify-center gap-1.5 text-[11px] font-bold">
                      <span className="bg-nb-coral border border-nb-black px-2 py-0.5 rounded">Again</span>
                      <span className="bg-nb-yellow border border-nb-black px-2 py-0.5 rounded">Hard</span>
                      <span className="bg-nb-blue border border-nb-black px-2 py-0.5 rounded">Good</span>
                      <span className="bg-nb-white border border-nb-black px-2 py-0.5 rounded">Easy</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <NbMarquee
        items={[
          'Upload PDF, DOCX & TXT',
          'Concept-First Learning Cards',
          '3D Practice Flashcards',
          'MemeMind Visual Hooks',
          'Quiz Arena & XP Streaks',
          'Smart Spaced Repetition',
        ]}
      />

      <SectionDivider label="5-Step Workflow" />

      {/* 2. 01-05 Learning Workflow */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-micro-grid rounded-xl">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="bg-nb-yellow border-2 border-nb-black px-3 py-1 rounded-md text-xs font-bold uppercase">
              5-Step Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-bold mt-3">
              How StudyMate AI Works
            </h2>
          </div>
          <p className="text-sm text-nb-muted max-w-md font-medium">
            From raw lecture PDFs to long-term exam recall in five structured stages.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {workflowSteps.map((step) => (
            <div
              key={step.num}
              className={`${step.color} border-2 border-nb-black shadow-brutal rounded-xl p-5 flex flex-col justify-between gap-4 hover:-translate-y-1 transition-transform`}
            >
              <span className="font-display font-bold text-3xl">{step.num}</span>
              <div>
                <h3 className="font-display font-bold text-lg">{step.title}</h3>
                <p className="text-xs font-medium mt-1 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Main Features Bento Grid */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-3xl sm:text-4xl font-display font-bold mb-8">
          Everything You Need to Study Smarter
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-nb-white border-2 border-nb-black shadow-brutal rounded-xl p-6 space-y-3">
            <div className="w-11 h-11 rounded-lg bg-nb-yellow border-2 border-nb-black flex items-center justify-center">
              <UploadCloud className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-display font-bold">AI Flashcard Generator</h3>
            <p className="text-sm text-nb-muted">
              Upload PDF, DOCX, TXT, or paste notes. StudyMate AI turns them into clear concept cards and practice decks.
            </p>
          </div>

          <div className="bg-nb-white border-2 border-nb-black shadow-brutal rounded-xl p-6 space-y-3">
            <div className="w-11 h-11 rounded-lg bg-nb-coral border-2 border-nb-black flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-display font-bold">Interactive Study Deck</h3>
            <p className="text-sm text-nb-muted">
              3D flip cards with plain-English explanations, real examples, and difficulty tags.
            </p>
          </div>

          <div className="bg-nb-white border-2 border-nb-black shadow-brutal rounded-xl p-6 space-y-3">
            <div className="w-11 h-11 rounded-lg bg-nb-lavender border-2 border-nb-black flex items-center justify-center">
              <Smile className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-display font-bold">MemeMind Visuals</h3>
            <p className="text-sm text-nb-muted">
              Pairs tough concepts with humorous, concept-matched educational visuals and captions.
            </p>
          </div>

          <div className="bg-nb-white border-2 border-nb-black shadow-brutal rounded-xl p-6 space-y-3">
            <div className="w-11 h-11 rounded-lg bg-nb-blue border-2 border-nb-black flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-display font-bold">Quiz Arena</h3>
            <p className="text-sm text-nb-muted">
              Challenge yourself with timed multiple-choice quizzes, instant explanations, and XP.
            </p>
          </div>

          <div className="bg-nb-white border-2 border-nb-black shadow-brutal rounded-xl p-6 space-y-3">
            <div className="w-11 h-11 rounded-lg bg-nb-mint border-2 border-nb-black flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-display font-bold">Smart Revision</h3>
            <p className="text-sm text-nb-muted">
              SM-2 spaced repetition schedules due cards using Again, Hard, Good, and Easy ratings.
            </p>
          </div>

          <div className="bg-nb-white border-2 border-nb-black shadow-brutal rounded-xl p-6 space-y-3">
            <div className="w-11 h-11 rounded-lg bg-nb-yellow border-2 border-nb-black flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-display font-bold">Learning Analytics</h3>
            <p className="text-sm text-nb-muted">
              Real-time streaks, quiz accuracy, topic mastery, and 7-day study activity charts.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Why StudyMate AI */}
      <section id="benefits" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-nb-blue border-2 border-nb-black shadow-brutal-lg rounded-xl p-8 sm:p-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <Zap className="w-6 h-6 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display font-bold text-lg">Minutes, Not Hours</h3>
              <p className="text-sm font-medium mt-1">
                Turn 20 pages of notes into a complete study deck in seconds.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Brain className="w-6 h-6 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display font-bold text-lg">Science-Backed Recall</h3>
              <p className="text-sm font-medium mt-1">
                Active recall, spaced repetition, and visual hooks built into every session.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display font-bold text-lg">Private &amp; Secure</h3>
              <p className="text-sm font-medium mt-1">
                Your notes and progress are isolated with row-level security.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Final CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-nb-yellow border-2 border-nb-black shadow-brutal-lg rounded-xl p-8 sm:p-12 text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 bg-nb-white border-2 border-nb-black px-3 py-1 rounded-md text-xs font-bold">
            <Star className="w-3.5 h-3.5" /> READY TO START?
          </div>
          <h2 className="text-3xl sm:text-4xl font-display font-bold">
            Turn Your Notes Into Your Next A+.
          </h2>
          <p className="text-sm sm:text-base font-medium max-w-xl mx-auto">
            Create your free StudyMate AI account and generate your first study deck today.
          </p>
          <div className="pt-2">
            <Link
              to={user ? '/dashboard' : '/auth?mode=signup'}
              className="bg-nb-black text-nb-white border-2 border-nb-black shadow-brutal-sm px-8 min-h-[50px] rounded-lg font-bold text-sm inline-flex items-center gap-2 hover:-translate-y-0.5 transition-transform"
            >
              <span>Start Learning Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t-2 border-nb-black bg-nb-white py-8 mt-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm font-bold">
          <span>StudyMate AI — Learn Smarter. Remember Longer.</span>
          <span className="text-nb-muted">Your personal AI learning companion</span>
        </div>
      </footer>
    </div>
  );
};
