import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, GraduationCap, Lightbulb, Sparkles, Brain } from 'lucide-react';

export const Starburst: React.FC<{
  className?: string;
  color?: string;
  size?: number;
}> = ({ className = '', color = '#FFE45C', size = 44 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    <path
      d="M32 3L39 20L57 14L45 29L61 38L43 43L48 60L32 49L16 60L21 43L3 38L19 29L7 14L25 20L32 3Z"
      fill={color}
      stroke="#171717"
      strokeWidth="3"
      strokeLinejoin="round"
    />
  </svg>
);

export const DecorativeArrow: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    width="72"
    height="44"
    viewBox="0 0 72 44"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    <path
      d="M4 34C18 10 42 8 62 20"
      stroke="#171717"
      strokeWidth="3"
      strokeLinecap="round"
      strokeDasharray="5 5"
    />
    <path
      d="M54 11L65 21L51 26"
      stroke="#171717"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const AcademicSticker: React.FC<{
  label?: string;
  icon?: 'book' | 'cap' | 'bulb' | 'brain' | 'spark';
  bg?: string;
  className?: string;
  rotate?: number;
}> = ({ label, icon, bg = 'bg-nb-yellow', className = '', rotate = -4 }) => {
  const IconComp =
    icon === 'book'
      ? BookOpen
      : icon === 'cap'
      ? GraduationCap
      : icon === 'bulb'
      ? Lightbulb
      : icon === 'brain'
      ? Brain
      : Sparkles;

  return (
    <div
      aria-hidden="true"
      style={{ transform: `rotate(${rotate}deg)` }}
      className={`pointer-events-none select-none inline-flex items-center gap-1.5 ${bg} border-2 border-nb-black shadow-brutal-sm rounded-lg px-2.5 py-1.5 font-display font-bold text-xs ${className}`}
    >
      {icon && <IconComp className="w-3.5 h-3.5 shrink-0" />}
      {label && <span>{label}</span>}
    </div>
  );
};

export const FloatingHeroDecorations: React.FC = () => (
  <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 overflow-hidden">
    {/* Top-left subtle geometric circle */}
    <motion.div
      animate={{ y: [0, -10, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      className="hidden lg:block absolute top-10 left-4 w-7 h-7 rounded-full bg-nb-blue border-2 border-nb-black"
    />

    {/* Top-right starburst */}
    <motion.div
      animate={{ rotate: [0, 18, 0], scale: [1, 1.06, 1] }}
      transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      className="hidden md:block absolute top-6 right-8"
    >
      <Starburst color="#FFE45C" size={46} />
    </motion.div>

    {/* Mid-left math sticker */}
    <motion.div
      animate={{ y: [0, 8, 0], rotate: [-6, -2, -6] }}
      transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
      className="hidden xl:block absolute bottom-14 left-6"
    >
      <AcademicSticker label="Σ • π" icon="bulb" bg="bg-nb-mint" rotate={-6} />
    </motion.div>

    {/* Bottom-right cap sticker */}
    <motion.div
      animate={{ y: [0, -8, 0], rotate: [5, 9, 5] }}
      transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
      className="hidden lg:block absolute bottom-8 right-10"
    >
      <AcademicSticker label="A+" icon="cap" bg="bg-nb-coral" rotate={6} />
    </motion.div>
  </div>
);

export const WorkspaceDecorations: React.FC = () => (
  <div aria-hidden="true" className="pointer-events-none select-none fixed inset-0 overflow-hidden z-0">
    <div className="hidden xl:block absolute top-24 right-8 opacity-80">
      <Starburst color="#C6B5FF" size={34} />
    </div>
    <div className="hidden xl:block absolute bottom-16 right-10 opacity-80">
      <AcademicSticker icon="book" label="NOTES" bg="bg-nb-yellow" rotate={4} />
    </div>
  </div>
);

export const SectionDivider: React.FC<{ label?: string }> = ({ label }) => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-4" aria-hidden="true">
    <div className="flex-1 border-t-2 border-dashed border-nb-black/30" />
    {label && (
      <span className="bg-nb-white border-2 border-nb-black px-3 py-0.5 rounded-md font-display font-bold text-[11px] uppercase tracking-wider">
        {label}
      </span>
    )}
    <div className="flex-1 border-t-2 border-dashed border-nb-black/30" />
  </div>
);
