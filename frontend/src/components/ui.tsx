import React from 'react';
import { motion } from 'framer-motion';

export const BentoCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className = '', delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.32, delay, ease: [0.22, 1, 0.36, 1] }}
    className={`rounded-xl shadow-sm p-6 ${className}`}
  >
    {children}
  </motion.div>
);

export const ProgressRingSVG: React.FC<{
  percent: number;
  size?: number;
  strokeColor?: string;
  trackColor?: string;
  label?: string;
}> = ({
  percent,
  size = 96,
  strokeColor = '#1B6A5E',
  trackColor = 'rgba(0, 29, 25, 0.14)',
  label,
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth="10"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-extrabold tabular-nums leading-none">{Math.round(clamped)}%</span>
        {label && <span className="text-[11px] font-semibold opacity-75 mt-0.5">{label}</span>}
      </div>
    </div>
  );
};

export const EmptyStateBanner: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}> = ({ title, description, actionLabel, onAction, icon }) => (
  <div className="bg-surface-white rounded-xl shadow-sm p-8 text-center flex flex-col items-center justify-center gap-3">
    {icon && (
      <div className="w-14 h-14 rounded-full bg-pastel-pink flex items-center justify-center text-charcoal">
        {icon}
      </div>
    )}
    <h3 className="text-xl font-bold text-on-surface">{title}</h3>
    <p className="text-sm text-on-surface-muted max-w-md">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-2 bg-charcoal text-on-charcoal px-6 min-h-[44px] rounded-full font-semibold text-sm hover:scale-[1.02] active:scale-[0.98] transition-transform"
      >
        {actionLabel}
      </button>
    )}
  </div>
);
