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
  sm: 'w-7 h-7',
  md: 'w-9 h-9',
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
    inline-flex items-center justify-center rounded-full
    transition-all duration-200 cursor-pointer
    focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-gray-900
    disabled:opacity-50 disabled:cursor-not-allowed
  `;

  const variantClasses = {
    default: `
      bg-gray-800 hover:bg-gray-700 
      text-violet-400 hover:text-violet-300
      border border-gray-700 hover:border-gray-600
    `,
    uk: `
      bg-blue-900/50 hover:bg-blue-800/50
      text-blue-400 hover:text-blue-300
      border border-blue-800/50 hover:border-blue-700/50
    `,
    us: `
      bg-red-900/50 hover:bg-red-800/50
      text-red-400 hover:text-red-300
      border border-red-800/50 hover:border-red-700/50
    `,
  };

  const playingClasses = isPlaying ? 'animate-pulse ring-2 ring-violet-500' : '';

  return (
    <button
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${playingClasses}`}
      aria-label={isPlaying ? 'Stop audio' : 'Play audio'}
    >
      {isLoading ? (
        <Loader2 size={iconSizes[size]} className="animate-spin" />
      ) : (
        <Volume2 size={iconSizes[size]} />
      )}
    </button>
  );
}
