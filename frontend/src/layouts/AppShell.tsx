import React, { useState } from 'react';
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
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { WorkspaceDecorations } from '../components/Decorations';
import { AvatarModal, getDefaultAvatarUrl } from '../components/AvatarModal';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/generator', label: 'Generator', icon: Sparkles },
  { to: '/study', label: 'Study Deck', icon: Layers },
  { to: '/mememind', label: 'MemeMind', icon: Smile },
  { to: '/quiz', label: 'Quiz Arena', icon: Trophy },
  { to: '/examready', label: 'ExamReady', icon: GraduationCap },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];

export const AppShell: React.FC<{
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ title, subtitle, children }) => {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [avatarOpen, setAvatarOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const avatarSrc = profile?.avatar_url || getDefaultAvatarUrl(profile?.id);

  return (
    <div className="min-h-screen bg-nb-cream bg-dots text-nb-black relative">
      <WorkspaceDecorations />
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-4 lg:py-6 flex gap-6 relative z-10">
        {/* Desktop Sticky Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 sticky top-6 h-[calc(100vh-3rem)] bg-nb-white border-2 border-nb-black shadow-brutal rounded-xl p-5 justify-between">
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-3 px-1">
              <div className="w-10 h-10 rounded-lg bg-nb-yellow border-2 border-nb-black shadow-brutal-sm flex items-center justify-center text-nb-black">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <span className="font-display font-bold text-lg tracking-tight block leading-none">
                  StudyMate AI
                </span>
                <span className="text-[11px] font-bold text-nb-muted uppercase tracking-wider">
                  Learn Smarter
                </span>
              </div>
            </Link>

            <nav className="space-y-2" aria-label="Main navigation">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 min-h-[44px] rounded-lg text-sm font-bold border-2 transition-all ${
                      isActive
                        ? 'bg-nb-yellow text-nb-black border-nb-black shadow-brutal-sm'
                        : 'border-transparent text-nb-muted hover:border-nb-black hover:bg-nb-cream hover:text-nb-black'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="space-y-3">
            <div className="bg-nb-mint border-2 border-nb-black rounded-lg p-3.5 shadow-brutal-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-display font-bold uppercase">Study Tip</span>
                <span className="inline-flex items-center gap-1 text-xs font-bold bg-nb-yellow border border-nb-black px-2 py-0.5 rounded-md tabular-nums">
                  <Flame className="w-3 h-3" /> {profile?.streak_days ?? 0}d
                </span>
              </div>
              <p className="text-xs text-nb-black/80 leading-relaxed">
                15-minute spaced repetition sessions double 7-day recall.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 px-4 min-h-[42px] rounded-lg text-sm font-bold border-2 border-nb-black bg-nb-white hover:bg-nb-coral transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex-1 min-w-0 pb-24 lg:pb-8">
          <header className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                to="/"
                className="lg:hidden w-11 h-11 rounded-lg bg-nb-yellow border-2 border-nb-black shadow-brutal-sm flex items-center justify-center text-nb-black shrink-0"
                aria-label="Home"
              >
                <BookOpen className="w-5 h-5" />
              </Link>
              <div className="min-w-0">
                <h1 className="text-2xl lg:text-3xl font-display font-bold tracking-tight truncate">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs lg:text-sm text-nb-muted font-medium truncate">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden sm:inline-flex items-center gap-1.5 bg-nb-yellow border-2 border-nb-black shadow-brutal-sm px-3.5 py-1.5 rounded-lg text-xs font-bold tabular-nums">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{profile?.xp_total ?? 0} XP</span>
              </div>
              <Link
                to="/study"
                className="w-11 h-11 rounded-lg bg-nb-white border-2 border-nb-black shadow-brutal-sm flex items-center justify-center hover:bg-nb-blue transition-colors"
                aria-label="Due revisions"
              >
                <Bell className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => setAvatarOpen(true)}
                className="w-11 h-11 rounded-lg bg-nb-lavender border-2 border-nb-black shadow-brutal-sm overflow-hidden hover:-translate-y-0.5 transition-transform"
                title="Customize Avatar"
                aria-label="Customize Avatar"
              >
                <img src={avatarSrc} alt={profile?.full_name || 'Student'} className="w-full h-full object-cover" />
              </button>
            </div>
          </header>

          <main>{children}</main>
        </div>
      </div>

      <AvatarModal open={avatarOpen} onClose={() => setAvatarOpen(false)} />

      {/* Mobile Bottom Dock */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-3 inset-x-3 z-40 bg-nb-black border-2 border-nb-black rounded-xl px-2 py-1.5 shadow-brutal flex items-center justify-around"
      >
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            aria-label={label}
            className={({ isActive }) =>
              `w-11 h-11 rounded-lg flex items-center justify-center transition-all ${
                isActive ? 'bg-nb-yellow text-nb-black' : 'text-nb-white/80 hover:text-nb-white'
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
