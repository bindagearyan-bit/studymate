import React from 'react';
import { X } from 'lucide-react';

export const NbButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'yellow' | 'white' | 'mint' | 'coral' | 'black';
  }
> = ({ variant = 'yellow', className = '', children, ...props }) => {
  const palette =
    variant === 'white'
      ? 'bg-nb-white text-nb-black hover:bg-nb-cream'
      : variant === 'mint'
      ? 'bg-nb-mint text-nb-black'
      : variant === 'coral'
      ? 'bg-nb-coral text-nb-black'
      : variant === 'black'
      ? 'bg-nb-black text-nb-white'
      : 'bg-nb-yellow text-nb-black';

  return (
    <button
      {...props}
      className={`${palette} border-2 border-nb-black shadow-brutal-sm rounded-lg font-bold text-sm px-5 min-h-[44px] inline-flex items-center justify-center gap-2 hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
};

export const NbSkeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={`bg-nb-white border-2 border-nb-black rounded-xl animate-pulse ${className}`}
    aria-hidden="true"
  />
);

export const NbMarquee: React.FC<{ items: string[] }> = ({ items }) => (
  <div className="w-full overflow-hidden border-y-2 border-nb-black bg-nb-yellow py-2.5 select-none">
    <div className="animate-marquee gap-8 pr-8 whitespace-nowrap font-display font-bold text-sm uppercase tracking-wider">
      {[...items, ...items].map((text, idx) => (
        <span key={idx} className="inline-flex items-center gap-3 shrink-0">
          <span>★</span>
          <span>{text}</span>
        </span>
      ))}
    </div>
  </div>
);

export const NbDrawer: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-nb-black/50 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-2xl bg-nb-white border-t-2 border-x-2 border-nb-black rounded-t-2xl shadow-brutal-lg p-6 max-h-[80vh] overflow-y-auto space-y-4">
        <div className="flex items-center justify-between border-b-2 border-nb-black pb-3">
          <h3 className="font-display font-bold text-lg">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="w-9 h-9 rounded-lg border-2 border-nb-black bg-nb-cream flex items-center justify-center hover:bg-nb-coral"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
