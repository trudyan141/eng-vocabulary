import { Play, Pause, Check, SkipForward } from 'lucide-react';

interface CheckResult {
  correct: boolean;
  firstErrorIndex: number;
  comparison: Array<{word: string; userWord?: string; status: 'correct' | 'incorrect' | 'missing'}>;
}

interface DictationInputProps {
  userInput: string;
  onChange: (value: string) => void;
  onCheck: () => void;
  onSkip: () => void;
  onTogglePlay: () => void;
  isPlaying: boolean;
  showResult: boolean;
  checkResult: CheckResult | null;
  isLastSegment: boolean;
}

export default function DictationInput({
  userInput,
  onChange,
  onCheck,
  onSkip,
  onTogglePlay,
  isPlaying,
  showResult,
  checkResult,
  isLastSegment
}: DictationInputProps) {
  return (
    <div className="dictation-answer">
      <div className="dictation-listen">
        <button data-intent="ghost"
          aria-label={isPlaying?"Tạm dừng đoạn":"Nghe đoạn"}
          onClick={onTogglePlay}
        >
          {isPlaying ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <span className="text-muted text-sm">Press Space to play/pause</span>
      </div>

      <textarea aria-label="Your dictation answer"
        value={userInput}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type what you hear..."
        rows={3}
      />

      {/* Result after Check */}
      {showResult && checkResult && (
        <div className="dictation-feedback" data-correct={checkResult.correct} role="status">
          <p className={`font-medium mb-2 ${checkResult.correct ? 'text-success' : 'text-danger'}`}>
            {checkResult.correct ? '✓ Correct!' : '✗ Not quite right'}
          </p>
          <div className="flex flex-wrap gap-x-2 gap-y-1 text-lg">
            {checkResult.comparison.map((item, idx) => {
              const firstErr = checkResult.firstErrorIndex;

              // Before first error - show correct words in green
              if (idx < firstErr || firstErr === -1) {
                return (
                  <span key={idx} className="text-success underline decoration-green-400">
                    {item.word}
                  </span>
                );
              }

              // First error - show partial hint (matching prefix + 1 char + ***)
              if (idx === firstErr) {
                let matchLen = 0;
                const userWord = item.userWord || '';
                const correctWord = item.word;

                while (
                  matchLen < userWord.length &&
                  matchLen < correctWord.length &&
                  userWord[matchLen].toLowerCase() === correctWord[matchLen].toLowerCase()
                ) {
                  matchLen++;
                }

                // Hint = matchLen + 1 char (reveal next char)
                const hintLen = Math.min(correctWord.length, matchLen + 1);
                const hint = correctWord.slice(0, hintLen) + '*'.repeat(Math.max(0, correctWord.length - hintLen));

                return (
                  <span key={idx} className="text-warning underline decoration-wavy decoration-red-500">
                    {hint}
                  </span>
                );
              }

              // After first error - show as asterisks
              return (
                <span key={idx} className="text-muted">
                  {'*'.repeat(Math.min(item.word.length, 8))}
                </span>
              );
            })}
          </div>
        </div>
      )}

      <div className="dictation-answer-actions">
        <button data-intent="primary"
          onClick={onCheck}
          disabled={!userInput.trim()}
        >
          <Check size={18} />
          Check
        </button>
        <button data-intent="secondary"
          onClick={onSkip}
          disabled={isLastSegment}
        >
          <SkipForward size={18} />
          Skip
        </button>
      </div>
    </div>
  );
}
