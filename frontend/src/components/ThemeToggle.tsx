import React from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../store/ThemeContext';

export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { preference, resolvedTheme, cycleTheme } = useTheme();

  const label =
    preference === 'system'
      ? `Theme: System (${resolvedTheme})`
      : preference === 'dark'
      ? 'Theme: Dark'
      : 'Theme: Light';

  return (
    <button
      type="button"
      onClick={cycleTheme}
      aria-label={`${label}. Click to switch theme.`}
      title={label}
      className={`w-10 h-10 rounded-full bg-surface-white shadow-sm flex items-center justify-center text-on-surface hover:bg-pastel-pink-soft transition-colors focus:outline-none focus:ring-2 focus:ring-lavender ${className}`}
    >
      {preference === 'system' ? (
        <Monitor className="w-4 h-4" />
      ) : resolvedTheme === 'dark' ? (
        <Moon className="w-4 h-4 text-lavender" />
      ) : (
        <Sun className="w-4 h-4 text-tangerine" />
      )}
    </button>
  );
};
