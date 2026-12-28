import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BookOpen, Mail, Lock, User, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../store/AuthContext';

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
    <div className="min-h-screen bg-nb-cream bg-dots flex flex-col items-center justify-center p-4">
      <Link to="/" className="flex items-center gap-3 mb-6">
        <div className="w-11 h-11 rounded-lg bg-nb-yellow border-2 border-nb-black shadow-brutal-sm flex items-center justify-center">
          <BookOpen className="w-5 h-5" />
        </div>
        <span className="font-display font-bold text-2xl tracking-tight">StudyMate AI</span>
      </Link>

      <div className="w-full max-w-md bg-nb-white border-2 border-nb-black shadow-brutal-lg rounded-xl p-8 space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-display font-bold">
            {mode === 'signin' ? 'Welcome back!' : 'Create your study account'}
          </h1>
          <p className="text-sm text-nb-muted">
            {mode === 'signin'
              ? 'Sign in to continue your flashcards and streak.'
              : 'Start turning your notes into smart flashcards.'}
          </p>
        </div>

        {!isConfigured && (
          <div className="bg-nb-yellow border-2 border-nb-black rounded-lg p-3.5 text-xs font-bold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Supabase environment variables are not set yet. Add{' '}
              <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>.
            </span>
          </div>
        )}

        {error && (
          <div className="bg-nb-error-bg text-nb-error border-2 border-nb-black rounded-lg p-3.5 text-xs font-bold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {info && (
          <div className="bg-nb-mint border-2 border-nb-black rounded-lg p-3.5 text-xs font-bold flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{info}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-bold uppercase mb-1.5" htmlFor="fullName">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-nb-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aryan Bindage"
                  className="w-full pl-10 pr-4 min-h-[44px] rounded-lg bg-nb-cream border-2 border-nb-black text-sm font-medium focus:outline-none focus:bg-nb-white"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase mb-1.5" htmlFor="email">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-nb-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 min-h-[44px] rounded-lg bg-nb-cream border-2 border-nb-black text-sm font-medium focus:outline-none focus:bg-nb-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1.5" htmlFor="password">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-nb-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 min-h-[44px] rounded-lg bg-nb-cream border-2 border-nb-black text-sm font-medium focus:outline-none focus:bg-nb-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-nb-yellow text-nb-black border-2 border-nb-black shadow-brutal-sm min-h-[48px] rounded-lg font-bold text-sm inline-flex items-center justify-center gap-2 hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-60"
          >
            <span>
              {submitting ? 'Please wait...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs font-medium text-nb-muted">
          {mode === 'signin' ? (
            <>
              New to StudyMate AI?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className="font-bold text-nb-black underline"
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
                className="font-bold text-nb-black underline"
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
