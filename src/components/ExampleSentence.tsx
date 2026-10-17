'use client';

import { ExampleSentence } from '@/types';
import SpeakerIcon from './ui/SpeakerIcon';
import './example-sentence.css';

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
    <div className="example-sentence">
      <SpeakerIcon
        onClick={onPlay}
        isPlaying={isPlaying}
        isLoading={isLoading}
        size="sm"
      />
      <div className="example-sentence-copy">
        <p className="text-ink text-sm leading-relaxed">
          &quot;{example.text}&quot;
        </p>
        {example.vietnameseTranslation && (
          <p className="text-muted text-xs italic">
            → {example.vietnameseTranslation}
          </p>
        )}
      </div>
    </div>
  );
}
