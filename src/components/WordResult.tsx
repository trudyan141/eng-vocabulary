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
            <h1 className="text-3xl md:text-4xl font-bold text-white">
              {entry.word}
            </h1>
            
            {/* IPA Pronunciation Section */}
            <div className="flex flex-wrap gap-3">
              {/* UK Pronunciation */}
              <div className="flex items-center gap-2 bg-blue-900/20 px-3 py-2 rounded-lg">
                <span className="text-blue-400 font-medium text-sm">🇬🇧 UK</span>
                {ukIpa && (
                  <span className="text-gray-300 text-sm font-mono">{ukIpa}</span>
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
              <div className="flex items-center gap-2 bg-red-900/20 px-3 py-2 rounded-lg">
                <span className="text-red-400 font-medium text-sm">🇺🇸 US</span>
                {usIpa && (
                  <span className="text-gray-300 text-sm font-mono">{usIpa}</span>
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
              <div className="bg-violet-900/20 border border-violet-500/30 rounded-xl p-3 animate-pulse">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-violet-400 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-violet-400 font-medium text-sm">🇻🇳 Finding pronunciation...</span>
                </div>
              </div>
            ) : vietnamesePronunciation ? (
              <div className="bg-gradient-to-r from-violet-900/30 to-fuchsia-900/30 border border-violet-500/30 rounded-xl p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-violet-400 font-medium text-sm">🇻🇳 Vietnamese Pronunciation</span>
                </div>
                <p className="text-lg text-violet-200 font-medium">
                  &quot;{vietnamesePronunciation}&quot;
                </p>
                {stressNote && (
                  <p className="text-sm text-gray-400 mt-1">
                    ({stressNote})
                  </p>
                )}
                <p className="text-xs text-gray-500 mt-2">*Approximate only</p>
              </div>
            ) : (
              <div className="bg-gray-800/30 border border-gray-700/30 rounded-xl p-3">
                <p className="text-xs text-gray-500">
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
              <span className="capitalize text-violet-400">{meaning.partOfSpeech}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-4">
              {meaning.definitions.slice(0, 4).map((def, defIndex) => {
                const translation = definitionTranslations.get(def.definition);
                return (
                  <li key={defIndex} className="flex gap-3">
                    <span className="text-violet-400 font-medium">{defIndex + 1}.</span>
                    <div className="flex-1">
                      <p className="text-gray-200">{def.definition}</p>
                      {translation && (
                        <p className="text-emerald-400 text-sm mt-1">
                          → {translation}
                        </p>
                      )}
                      {def.example && (
                        <p className="text-gray-400 text-sm mt-2 italic">
                          Example: "{def.example}"
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
            
            {meaning.synonyms.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-700">
                <span className="text-sm text-gray-400">Synonyms: </span>
                <span className="text-sm text-gray-300">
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
            <span className="text-sm text-gray-400">{examples.length} examples</span>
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
            <p className="text-gray-400">No example sentences available from the dictionary.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
