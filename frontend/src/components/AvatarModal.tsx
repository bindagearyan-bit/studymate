import React, { useState } from 'react';
import { X, RefreshCw, Check, RotateCcw } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../store/AuthContext';

const STYLES = [
  { id: 'notionists', label: 'Notionists' },
  { id: 'adventurer', label: 'Adventurer' },
  { id: 'avataaars', label: 'Avataaars' },
  { id: 'bottts', label: 'Bottts' },
  { id: 'fun-emoji', label: 'Fun Emoji' },
];

const BG_COLORS = [
  { hex: 'FFE45C', label: 'Yellow' },
  { hex: '8BD5F5', label: 'Blue' },
  { hex: 'C6B5FF', label: 'Lavender' },
  { hex: 'B8E6C9', label: 'Mint' },
  { hex: 'FF8066', label: 'Coral' },
];

export function buildDiceBearUrl(style: string, seed: string, bgHex: string): string {
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(
    seed
  )}&backgroundColor=${bgHex}`;
}

export function getDefaultAvatarUrl(userId?: string): string {
  return buildDiceBearUrl('notionists', userId || 'studymate-default', 'FFE45C');
}

export const AvatarModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const { profile, refreshProfile } = useAuth();
  const [style, setStyle] = useState('notionists');
  const [bgHex, setBgHex] = useState('FFE45C');
  const [seed, setSeed] = useState(profile?.id || 'studymate');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setError(null);
    const url = profile?.avatar_url;
    if (url && url.includes('api.dicebear.com')) {
      try {
        const parsed = new URL(url);
        const parts = parsed.pathname.split('/');
        const parsedStyle = parts[2];
        const parsedSeed = parsed.searchParams.get('seed');
        const parsedBg = parsed.searchParams.get('backgroundColor');
        if (parsedStyle && STYLES.some((s) => s.id === parsedStyle)) setStyle(parsedStyle);
        if (parsedSeed) setSeed(parsedSeed);
        if (parsedBg) setBgHex(parsedBg);
      } catch {
        // ignore invalid URL
      }
    }
  }, [open, profile?.avatar_url]);

  if (!open) return null;

  const previewUrl = buildDiceBearUrl(style, seed, bgHex);

  const handleGenerateAgain = () => {
    setSeed(`${profile?.id || 'sm'}-${Math.random().toString(36).slice(2, 8)}`);
  };

  const handleReset = () => {
    setStyle('notionists');
    setBgHex('FFE45C');
    setSeed(profile?.id || 'studymate-default');
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      await api.updateMe({ avatar_url: previewUrl });
      await refreshProfile();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save avatar.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-nb-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Customize Profile Avatar"
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <div
        className="w-full max-w-md bg-nb-white border-2 border-nb-black shadow-brutal-lg rounded-xl p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-nb-black pb-3">
          <h2 className="font-display font-bold text-xl">Customize Avatar</h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
            className="w-9 h-9 rounded-lg border-2 border-nb-black bg-nb-cream flex items-center justify-center hover:bg-nb-coral disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Preview */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-28 h-28 rounded-xl border-2 border-nb-black shadow-brutal overflow-hidden bg-nb-cream">
            <img src={previewUrl} alt="Avatar preview" className="w-full h-full object-cover" />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleGenerateAgain}
              className="bg-nb-yellow border-2 border-nb-black shadow-brutal-sm px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 hover:-translate-y-0.5 transition-transform"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Generate Again</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="bg-nb-cream border-2 border-nb-black shadow-brutal-sm px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 hover:bg-nb-white"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Style Selector */}
        <div>
          <span className="block text-xs font-bold uppercase mb-2">Avatar Style</span>
          <div className="flex flex-wrap gap-1.5">
            {STYLES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStyle(s.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border-2 border-nb-black ${
                  style === s.id ? 'bg-nb-yellow shadow-brutal-sm' : 'bg-nb-cream'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Background Color Selector */}
        <div>
          <span className="block text-xs font-bold uppercase mb-2">Background Color</span>
          <div className="flex gap-2">
            {BG_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => setBgHex(c.hex)}
                aria-label={c.label}
                style={{ backgroundColor: `#${c.hex}` }}
                className={`w-9 h-9 rounded-lg border-2 border-nb-black ${
                  bgHex === c.hex ? 'shadow-brutal-sm scale-105' : ''
                }`}
              />
            ))}
          </div>
        </div>

        {error && (
          <p className="text-xs font-bold text-nb-error bg-nb-error-bg border-2 border-nb-black rounded-lg p-2.5">
            {error}
          </p>
        )}

        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="w-full bg-nb-mint border-2 border-nb-black shadow-brutal-sm min-h-[46px] rounded-lg font-display font-bold text-sm inline-flex items-center justify-center gap-2 hover:-translate-y-0.5 transition-transform disabled:opacity-60"
        >
          <Check className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Avatar'}</span>
        </button>
      </div>
    </div>
  );
};
