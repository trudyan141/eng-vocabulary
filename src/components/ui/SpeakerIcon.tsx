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
  const accentLabel = variant === 'default' ? '' : ` (${variant.toUpperCase()})`;

  return (
    <button data-intent="ghost" data-tone="audio"
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`icon-action ${isPlaying ? 'is-playing' : ''}`}
      aria-label={`${isPlaying ? 'Stop audio' : 'Play audio'}${accentLabel}`}
      title={`${isPlaying ? 'Stop audio' : 'Play audio'}${accentLabel}`}
      aria-pressed={isPlaying}
      aria-busy={isLoading}
    >
      {isLoading ? (
        <Loader2 size={iconSizes[size]} className="audio-loading" />
      ) : (
        <Volume2 size={iconSizes[size]} className={isPlaying ? 'audio-speaking' : undefined} />
      )}
    </button>
  );
}
