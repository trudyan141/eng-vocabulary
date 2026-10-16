'use client';

import { DictionaryEntry, ExampleSentence, TTSSettings } from '@/types';
import Card, { CardHeader, CardTitle, CardContent } from './ui/Card';
import SpeakerIcon from './ui/SpeakerIcon';
import Button from './ui/Button';
import ExampleSentenceCard from './ExampleSentence';
import { BookmarkPlus, Check } from 'lucide-react';
import { useTTS } from '@/hooks/useTTS';

interface WordResultProps {
  entry: DictionaryEntry;
  examples: ExampleSentence[];
  definitionTranslations?: Map<string, string>;
  ukIpa?: string;
  usIpa?: string;
  ukAudioUrl?: string;
  usAudioUrl?: string;
  vietnamesePronunciation?: string;
  stressNote?: string;
  vietnameseMeaning?: string;
  meaningLoading?: boolean;
  meaningError?: boolean;
  onRetryMeaning?: () => void;
  pronunciationLoading?: boolean;
  ttsSettings: TTSSettings;
  onSave: () => void;
  isSaved: boolean;
  saving: boolean;
}

export default function WordResult({
  entry,
  examples,
  definitionTranslations = new Map(),
  ukIpa,
  usIpa,
  ukAudioUrl,
  usAudioUrl,
  vietnamesePronunciation,
  stressNote,
  vietnameseMeaning, meaningLoading, meaningError, onRetryMeaning,
  pronunciationLoading,
  ttsSettings,
  onSave,
  isSaved,
  saving,
}: WordResultProps) {
  const { speak, playUrl, isPlaying, isLoading } = useTTS();

  const handlePlayUK = async () => {
    if (ukAudioUrl) {
      await playUrl(ukAudioUrl, 'uk');
    } else if (ukIpa) {
      await speak(entry.word, ttsSettings, 'uk');
    }
  };

  const handlePlayUS = async () => {
    if (usAudioUrl) {
      await playUrl(usAudioUrl, 'us');
    } else if (usIpa) {
      await speak(entry.word, ttsSettings, 'us');
    }
  };

  const handlePlayExample = async (example: ExampleSentence) => {
    await speak(example.text, ttsSettings, example.id);
  };

  return (
    <div className="space-y-4">
      {/* Word Header Card */}
      <Card>
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-3">
            <div className="word-heading-with-ipa"><h2 className="word-type text-4xl md:text-5xl text-ink">
              {entry.word}
            </h2>
              {(ukIpa || usIpa || entry.phonetic) && <span className="word-heading-ipa">{ukIpa || usIpa || entry.phonetic}</span>}
            </div>
            
            <div className="word-meaning" aria-live="polite">
              {vietnameseMeaning ? <p><span className="text-xs text-muted block">Nghĩa tiếng Việt</span>{vietnameseMeaning}</p> : meaningLoading ? <p className="text-sm text-muted">Đang tải nghĩa tiếng Việt…</p> : null}
              {meaningError && <p className="text-sm text-muted">{vietnameseMeaning ? 'Chưa lưu được nghĩa vào bộ sưu tập.' : 'Chưa tải được nghĩa tiếng Việt.'} <button data-intent="ghost" type="button" className="text-action" onClick={onRetryMeaning}>Thử lại</button></p>}
            </div>
            {/* IPA Pronunciation Section */}
            <div className="flex flex-wrap gap-3">
              {/* UK Pronunciation */}
              <div className="flex items-center gap-2">
                <span className="text-accent font-medium text-sm">🇬🇧 UK</span>
                {ukIpa && (
                  <span className="text-secondary text-sm font-mono">{ukIpa}</span>
                )}
                <SpeakerIcon
                  onClick={handlePlayUK}
                  isPlaying={isPlaying('uk')}
                  isLoading={isLoading('uk')}
                  size="sm"
                  variant="uk"
                />
              </div>

              {/* US Pronunciation */}
              <div className="flex items-center gap-2">
                <span className="text-secondary font-medium text-sm">🇺🇸 US</span>
                {usIpa && (
                  <span className="text-secondary text-sm font-mono">{usIpa}</span>
                )}
                <SpeakerIcon
                  onClick={handlePlayUS}
                  isPlaying={isPlaying('us')}
                  isLoading={isLoading('us')}
                  size="sm"
                  variant="us"
                />
              </div>
            </div>

            {/* Vietnamese Pronunciation */}
            {pronunciationLoading ? (
              <div className="word-pronunciation animate-pulse">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-accent font-medium text-sm">🇻🇳 Finding pronunciation...</span>
                </div>
              </div>
            ) : vietnamesePronunciation ? (
              <div className="word-pronunciation">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-accent font-medium text-sm">🇻🇳 Vietnamese Pronunciation</span>
                </div>
                <p className="text-lg text-accent font-medium">
                  &quot;{vietnamesePronunciation}&quot;
                </p>
                {stressNote && (
                  <p className="text-sm text-muted mt-1">
                    ({stressNote})
                  </p>
                )}
                <p className="text-xs text-muted mt-2">*Approximate only</p>
              </div>
            ) : (
              <div className="word-pronunciation">
                <p className="text-xs text-muted">
                  💡 Add Gemini API key in Settings for Vietnamese pronunciation
                </p>
              </div>
            )}
          </div>

          {/* Save Button */}
          <Button
            onClick={onSave}
            disabled={isSaved}
            loading={saving}
            variant={isSaved ? 'secondary' : 'primary'}
            icon={isSaved ? <Check size={18} /> : <BookmarkPlus size={18} />}
          >
            {isSaved ? 'Saved' : 'Save Word'}
          </Button>
        </div>
      </Card>

      {/* Meanings */}
      {entry.meanings.map((meaning, index) => (
        <Card key={index}>
          <CardHeader>
            <CardTitle>
              <span className="capitalize text-accent">{meaning.partOfSpeech}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-4">
              {meaning.definitions.slice(0, 4).map((def, defIndex) => {
                const translation = definitionTranslations.get(def.definition);
                return (
                  <li key={defIndex} className="flex gap-3">
                    <span className="text-accent font-medium">{defIndex + 1}.</span>
                    <div className="flex-1">
                      <p className="text-ink">{def.definition}</p>
                      {translation && (
                        <p className="text-success text-sm mt-1">
                          → {translation}
                        </p>
                      )}
                      {def.example && (
                        <p className="text-muted text-sm mt-2 italic">
                          Example: &quot;{def.example}&quot;
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
            
            {meaning.synonyms.length > 0 && (
              <div className="mt-4 pt-4 border-t border-line">
                <span className="text-sm text-muted">Synonyms: </span>
                <span className="text-sm text-secondary">
                  {meaning.synonyms.slice(0, 5).join(', ')}
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      ))}

      {/* Example Sentences */}
      {examples.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Examples from Dictionary</CardTitle>
            <span className="text-sm text-muted">{examples.length} examples</span>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {examples.map((example) => (
                <ExampleSentenceCard
                  key={example.id}
                  example={example}
                  onPlay={() => handlePlayExample(example)}
                  isPlaying={isPlaying(example.id)}
                  isLoading={isLoading(example.id)}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* No examples message */}
      {examples.length === 0 && (
        <Card>
          <CardContent className="text-center py-6">
            <p className="text-muted">No example sentences available from the dictionary.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
