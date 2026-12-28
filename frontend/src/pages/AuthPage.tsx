import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BookOpen, Mail, Lock, User, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';

export const AuthPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { signIn, signUp, isConfigured } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    if (mode === 'signup' && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signIn(email.trim(), password);
        navigate('/dashboard');
      } else {
        const res = await signUp(email.trim(), password, fullName.trim() || 'Student');
        if (res.needsConfirmation) {
          setInfo('Account created! Please check your email to confirm your address, then sign in.');
          setMode('signin');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-white flex flex-col items-center justify-center p-4 relative">
      <div className="fixed top-4 right-4">
        <ThemeToggle />
      </div>
      <Link to="/" className="flex items-center gap-2.5 mb-6">
        <div className="w-10 h-10 rounded-full bg-pastel-pink flex items-center justify-center text-charcoal">
          <BookOpen className="w-5 h-5" />
        </div>
        <span className="font-extrabold text-xl tracking-tight">StudyMate AI</span>
      </Link>

      <div className="w-full max-w-md bg-surface-white rounded-xl shadow-sm p-8 space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-extrabold">
            {mode === 'signin' ? 'Welcome back!' : 'Create your study account'}
          </h1>
          <p className="text-sm text-on-surface-muted">
            {mode === 'signin'
              ? 'Sign in to continue your flashcards and streak.'
              : 'Start turning your notes into smart flashcards.'}
          </p>
        </div>

        {!isConfigured && (
          <div className="bg-warm-orange-soft rounded-lg p-3.5 text-xs text-on-surface flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Supabase environment variables are not set yet. Add{' '}
              <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to{' '}
              <code>frontend/.env</code>.
            </span>
          </div>
        )}

        {error && (
          <div className="bg-error-container text-on-error-container rounded-lg p-3.5 text-xs font-semibold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {info && (
          <div className="bg-teal-soft text-teal-deep rounded-lg p-3.5 text-xs font-semibold flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{info}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-bold mb-1.5" htmlFor="fullName">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aryan Bindage"
                  className="w-full pl-10 pr-4 min-h-[44px] rounded-full bg-cream-white border border-outline-soft text-sm focus:outline-none focus:ring-2 focus:ring-muted-teal"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold mb-1.5" htmlFor="email">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 min-h-[44px] rounded-full bg-cream-white border border-outline-soft text-sm focus:outline-none focus:ring-2 focus:ring-muted-teal"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1.5" htmlFor="password">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 min-h-[44px] rounded-full bg-cream-white border border-outline-soft text-sm focus:outline-none focus:ring-2 focus:ring-muted-teal"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-charcoal text-on-charcoal min-h-[48px] rounded-full font-bold text-sm inline-flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-transform disabled:opacity-60"
          >
            <span>
              {submitting
                ? 'Please wait...'
                : mode === 'signin'
                ? 'Sign In'
                : 'Create Account'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs text-on-surface-muted">
          {mode === 'signin' ? (
            <>
              New to StudyMate AI?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className="font-bold text-teal-deep hover:underline"
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError(null);
                }}
                className="font-bold text-teal-deep hover:underline"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
