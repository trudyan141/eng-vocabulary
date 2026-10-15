'use client';

import { Volume2, Loader2 } from 'lucide-react';

interface SpeakerIconProps {
  onClick: (e?: React.MouseEvent<HTMLButtonElement>) => void;
  isPlaying?: boolean;
  isLoading?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'uk' | 'us';
  disabled?: boolean;
}

const sizeClasses = {
  sm: 'w-11 h-11',
  md: 'w-11 h-11',
  lg: 'w-11 h-11',
};

const iconSizes = {
  sm: 14,
  md: 18,
  lg: 22,
};

export default function SpeakerIcon({
  onClick,
  isPlaying = false,
  isLoading = false,
  size = 'md',
  variant = 'default',
  disabled = false,
}: SpeakerIconProps) {
  const baseClasses = `
    inline-flex items-center justify-center shrink-0 rounded-2xl
    transition-all duration-200 cursor-pointer
    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
    disabled:opacity-50 disabled:cursor-not-allowed
  `;

  const variantClasses = {
    default: 'bg-panel hover:bg-hover text-accent border-2 border-line-strong',
    uk: 'bg-panel hover:bg-hover text-accent border-2 border-line-strong',
    us: 'bg-surface hover:bg-hover text-accent border-2 border-line-strong',
  };
  const playingClasses = isPlaying ? 'ring-2 ring-accent ring-offset-2 ring-offset-surface' : '';
  const accentLabel = variant === 'default' ? '' : ` (${variant.toUpperCase()})`;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${playingClasses}`}
      aria-label={`${isPlaying ? 'Stop audio' : 'Play audio'}${accentLabel}`}
      title={`${isPlaying ? 'Stop audio' : 'Play audio'}${accentLabel}`}
      aria-pressed={isPlaying}
    >
      {isLoading ? (
        <Loader2 size={iconSizes[size]} className="animate-spin" />
      ) : (
        <Volume2 size={iconSizes[size]} />
      )}
    </button>
  );
}
