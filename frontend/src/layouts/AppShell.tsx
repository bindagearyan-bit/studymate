import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  Layers,
  Smile,
  Trophy,
  BarChart3,
  BookOpen,
  LogOut,
  Flame,
  Bell,
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/generator', label: 'Generator', icon: Sparkles },
  { to: '/study', label: 'Study Deck', icon: Layers },
  { to: '/mememind', label: 'MemeMind', icon: Smile },
  { to: '/quiz', label: 'Quiz Arena', icon: Trophy },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];

export const AppShell: React.FC<{
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ title, subtitle, children }) => {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const initials = (profile?.full_name || 'SM')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-cream-white text-on-surface">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-4 lg:py-6 flex gap-6">
        {/* Desktop Sticky Sidebar (240px) */}
        <aside className="hidden lg:flex flex-col w-60 shrink-0 sticky top-6 h-[calc(100vh-3rem)] bg-surface-white rounded-xl shadow-sm p-5 justify-between">
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-2.5 px-2">
              <div className="w-10 h-10 rounded-full bg-pastel-pink flex items-center justify-center text-charcoal">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold text-lg tracking-tight block leading-none">
                  StudyMate AI
                </span>
                <span className="text-[11px] font-semibold text-on-surface-muted">
                  Learn Smarter
                </span>
              </div>
            </Link>

            <nav className="space-y-1.5" aria-label="Main navigation">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 min-h-[44px] rounded-full text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-charcoal text-on-charcoal shadow-sm'
                        : 'text-on-surface-muted hover:bg-pastel-pink-soft hover:text-charcoal'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Contextual Companion Tip Card */}
          <div className="space-y-3">
            <div className="bg-teal-soft rounded-lg p-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-teal-deep">Study Tip</span>
                <span className="inline-flex items-center gap-1 text-xs font-bold bg-lemon-yellow px-2.5 py-0.5 rounded-full tabular-nums">
                  <Flame className="w-3 h-3" /> {profile?.streak_days ?? 0}d
                </span>
              </div>
              <p className="text-xs text-on-surface-muted leading-relaxed">
                Short 15-minute spaced repetition sessions boost 7-day recall by up to 2x.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 px-4 min-h-[42px] rounded-full text-sm font-semibold text-on-surface-muted hover:bg-coral-soft hover:text-coral-deep transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex-1 min-w-0 pb-24 lg:pb-8">
          {/* Top Header */}
          <header className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                to="/"
                className="lg:hidden w-11 h-11 rounded-full bg-surface-white shadow-sm flex items-center justify-center text-charcoal shrink-0"
                aria-label="Home"
              >
                <BookOpen className="w-5 h-5" />
              </Link>
              <div className="min-w-0">
                <h1 className="text-xl lg:text-[28px] font-extrabold tracking-tight truncate">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs lg:text-sm text-on-surface-muted truncate">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <ThemeToggle />
              <div className="hidden sm:inline-flex items-center gap-1.5 bg-lemon-yellow text-on-lemon-yellow px-3.5 py-1.5 rounded-full text-xs font-extrabold tabular-nums">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{profile?.xp_total ?? 0} XP</span>
              </div>
              <Link
                to="/study"
                className="w-11 h-11 rounded-full bg-surface-white shadow-sm flex items-center justify-center text-charcoal hover:bg-pastel-pink-soft transition-colors relative"
                aria-label="Due revisions"
              >
                <Bell className="w-4 h-4" />
              </Link>
              <div
                className="w-11 h-11 rounded-full bg-pastel-pink text-charcoal font-extrabold text-sm flex items-center justify-center shadow-sm"
                title={profile?.full_name || 'Student'}
              >
                {initials}
              </div>
            </div>
          </header>

          <main>{children}</main>
        </div>
      </div>

      {/* Mobile Floating Charcoal Bottom Pill Dock */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-3 inset-x-3 z-40 bg-charcoal rounded-full px-2 py-1.5 shadow-lg flex items-center justify-around"
      >
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            aria-label={label}
            className={({ isActive }) =>
              `w-11 h-11 rounded-full flex items-center justify-center transition-all ${
                isActive
                  ? 'bg-cream-white text-on-cream-white'
                  : 'text-cream-white/75 hover:text-cream-white'
              }`
            }
          >
            <Icon className="w-5 h-5" />
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
