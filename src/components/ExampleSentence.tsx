'use client';

import { ExampleSentence } from '@/types';
import SpeakerIcon from './ui/SpeakerIcon';

interface ExampleSentenceCardProps {
  example: ExampleSentence;
  onPlay: () => void;
  isPlaying: boolean;
  isLoading: boolean;
}

export default function ExampleSentenceCard({
  example,
  onPlay,
  isPlaying,
  isLoading,
}: ExampleSentenceCardProps) {
  return (
    <div className="flex items-start gap-3 p-3 bg-panel/30 rounded-xl hover:bg-panel/50 transition-colors group">
      <SpeakerIcon
        onClick={onPlay}
        isPlaying={isPlaying}
        isLoading={isLoading}
        size="sm"
      />
      <div className="flex-1 min-w-0">
        <p className="text-ink text-sm leading-relaxed">
          &quot;{example.text}&quot;
        </p>
        {example.vietnameseTranslation && (
          <p className="text-muted text-xs mt-1 italic">
            → {example.vietnameseTranslation}
          </p>
        )}
      </div>
    </div>
  );
}
