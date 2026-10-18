'use client';

import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { useSettings } from '@/hooks/useSettings';
import { useWords } from '@/hooks/useWords';
import { newWordId } from '@/lib/cloud/word-identity';
import { loadWordPhonetics } from '@/services/word-phonetics';
import { getWordByText, enrichWordVietnamese } from '@/services/storage';
import { lookupWord, extractPhonetics, extractExamplesFromEntry } from '@/services/dictionary';
import { translateToVietnamese, translateWordToVietnamese, translateBatch } from '@/services/translation';
import { getVietnamesePronunciation, getCachedPronunciation, cachePronunciation } from '@/services/pronunciation';
import { speakSentence, isAudioCancellation, stopCurrentAudio } from '@/services/tts';
import type { DictionaryEntry, ExampleSentence, SavedWord } from '@/types';
import type { WordLookupRequest } from './events';
import WordTooltip from './WordTooltip';

export default function WordLookupPanel({ request, onClose }: { request: WordLookupRequest; onClose: () => void }) {
  const { word: selectedWord, position: tooltipPosition, onSave: onSaveReadingWord } = request;
  const { settings: translationSettings } = useSettings();
  const geminiApiKey = translationSettings.geminiApiKey;
  const [wordData, setWordData] = useState<DictionaryEntry | null>(null);
  const [loadingWord, setLoadingWord] = useState(false);
  const [wordLookupError, setWordLookupError] = useState<string | null>(null);
  const [wordMeaning, setWordMeaning] = useState<string | null>(null);
  const [loadingMeaning, setLoadingMeaning] = useState(false);
  const [meaningError, setMeaningError] = useState(false);
  const [showWordTooltip, setShowWordTooltip] = useState(false);
  const [vietnamesePron, setVietnamesePron] = useState<{vietnamesePronunciation?: string; stressNote?: string} | null>(null);
  
  // Extended word data
  const [definitionTranslations, setDefinitionTranslations] = useState<Map<string, string>>(new Map());
  const [translatedExamples, setTranslatedExamples] = useState<ExampleSentence[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const { addWord } = useWords(false);
  const wordLookupRun = useRef(0);
  const wordLookupAbort = useRef<AbortController | null>(null);
  useEffect(() => () => {
    wordLookupRun.current++;
    wordLookupAbort.current?.abort();
  }, []);

  const playedAudio = useRef(false);
  useEffect(() => () => { if (playedAudio.current) stopCurrentAudio(); }, []);
  // Quick meaning lookup
  const [quickTranslation, setQuickTranslation] = useState<string | null>(null);
  const [loadingQuick, setLoadingQuick] = useState(false);

  const handleQuickLookup = async () => {
    if (loadingQuick) return;
    wordLookupAbort.current?.abort();
    const controller = new AbortController();
    wordLookupAbort.current = controller;
    const run = ++wordLookupRun.current;
    const current = () => run === wordLookupRun.current && !controller.signal.aborted;
    setLoadingQuick(true);
    setQuickTranslation(null);
    try {
      const translation = await translateToVietnamese(selectedWord, controller.signal, translationSettings);
      if (current()) setQuickTranslation(translation);
    } catch {
      if (current()) setQuickTranslation('Chưa dịch được. Bấm Fast để thử lại.');
    } finally {
      if (current()) setLoadingQuick(false);
    }
  };

  const loadWordMeaning = async (word: string, run: number, signal: AbortSignal) => {
    const current = () => run === wordLookupRun.current && !signal.aborted;
    setLoadingMeaning(true);
    setMeaningError(false);
    try {
      const meaning = await translateWordToVietnamese(word, signal, translationSettings);
      if (current()) setWordMeaning(meaning);
    } catch { if (current()) setMeaningError(true); }
    finally { if (current()) setLoadingMeaning(false); }
  };

  const enrichPhonetics = async (entry: DictionaryEntry, run: number, signal: AbortSignal, savedId?: string) => {
    const initial = extractPhonetics(entry);
    if (initial.ukIpa && initial.usIpa) return;
    try {
      const phonetics = await loadWordPhonetics(selectedWord, translationSettings, signal, initial, !savedId);
      if (run !== wordLookupRun.current || signal.aborted) return;
      setWordData(previous => previous && ({ ...previous, phonetics: [
        ...previous.phonetics,
        ...(phonetics.ukIpa ? [{ text: phonetics.ukIpa, audio: phonetics.ukAudioUrl }] : []),
        ...(phonetics.usIpa ? [{ text: phonetics.usIpa, audio: phonetics.usAudioUrl }] : []),
      ] }));
      if (savedId) await enrichWordVietnamese(savedId, phonetics);
    } catch { /* Missing IPA stays visible and retryable; no invented/saved placeholder. */ }
  };

  // Core dictionary data is usable immediately; optional enrichment never gates it.
  const handleWordLookup = async () => {
    if (loadingWord) return;
    setLoadingQuick(false);
    wordLookupAbort.current?.abort();
    const controller = new AbortController();
    wordLookupAbort.current = controller;
    const run = ++wordLookupRun.current;
    const current = () => run === wordLookupRun.current && !controller.signal.aborted;
    setLoadingWord(true);
    setWordLookupError(null);
    setShowWordTooltip(true);

    try {
      const savedWord = await getWordByText(selectedWord);
      if (!current()) return;
      if (savedWord?.vietnameseMeaning?.trim()) {
        setWordMeaning(savedWord.vietnameseMeaning);
      } else {
        void loadWordMeaning(selectedWord, run, controller.signal);
      }
      if (savedWord) {
        const syntheticPhonetics = [];
        if (savedWord.ukIpa) syntheticPhonetics.push({ text: savedWord.ukIpa, audio: savedWord.ukAudioUrl });
        if (savedWord.usIpa) syntheticPhonetics.push({ text: savedWord.usIpa, audio: savedWord.usAudioUrl });
        const entry = { word: savedWord.word, phonetics: syntheticPhonetics,
          meanings: savedWord.meanings, license: savedWord.license, sourceUrls: savedWord.sourceUrls };
        setWordData(entry);
        void enrichPhonetics(entry, run, controller.signal, savedWord.id);
        setVietnamesePron({ vietnamesePronunciation: savedWord.vietnamesePronunciation, stressNote: savedWord.stressNote });
        setIsSaved(true);
        setTranslatedExamples(savedWord.examples || []);
        return;
      }

      const result = await lookupWord(selectedWord, controller.signal);
      if (!current()) return;
      if (!result.success || !result.data) {
        setWordLookupError(result.error || 'Chưa tải được dữ liệu từ điển. Hãy thử lại.');
        return;
      }
      const entry = result.data;
      setWordData(entry);
      void enrichPhonetics(entry, run, controller.signal);
      setLoadingWord(false);
      const examples = extractExamplesFromEntry(entry).slice(0, 3);
      setTranslatedExamples(examples.map((text, idx) => ({ id: `ex-${idx}`, text, category: 'dictionary' })));

      const loadPronunciation = async () => {
        const cached = getCachedPronunciation(selectedWord);
        if (cached) { if (current()) setVietnamesePron(cached); return; }
        if (!geminiApiKey) return;
        const phonetics = extractPhonetics(entry);
        const pronunciation = await getVietnamesePronunciation(selectedWord, phonetics.ukIpa || phonetics.usIpa, geminiApiKey, controller.signal);
        if (pronunciation && current()) {
          setVietnamesePron(pronunciation);
          cachePronunciation(selectedWord, pronunciation);
        }
      };
      const definitions = [...new Set(entry.meanings.slice(0, 3)
        .map(meaning => meaning.definitions[0]?.definition).filter(Boolean))];
      // Bound the batch to the existing maximum: 3 definitions + 3 examples.
      // Each completion updates only the still-open lookup, preserving input order.
      void Promise.allSettled([
        loadPronunciation(),
        (async()=>{const translations=await translateBatch([...definitions,...examples],controller.signal,translationSettings);if(!current())return;setDefinitionTranslations(new Map(definitions.flatMap(text=>{const value=translations.get(text);return value?[[text,value] as [string,string]]:[]})));setTranslatedExamples(previous=>previous.map(ex=>({...ex,vietnameseTranslation:translations.get(ex.text)})))})(),
      ]);
    } catch { if (current()) setWordLookupError('Chưa tải được dữ liệu từ điển. Hãy thử lại.'); }
    finally { if (current()) setLoadingWord(false); }
  };

  const handleSave = async () => {
    if (!wordData || !selectedWord) return;
    if (saving) return;
    setSaving(true);
    try {
      const phonetics = extractPhonetics(wordData);
      const wordToSave: SavedWord = {
        id: await newWordId(selectedWord),
        word: selectedWord.toLowerCase(),
        vietnameseMeaning: wordMeaning || undefined,
        ukIpa: phonetics.ukIpa,
        usIpa: phonetics.usIpa,
        ukAudioUrl: phonetics.ukAudioUrl,
        usAudioUrl: phonetics.usAudioUrl,
        vietnamesePronunciation: vietnamesePron?.vietnamesePronunciation,
        stressNote: vietnamesePron?.stressNote,
        meanings: wordData.meanings,
        license: wordData.license,
        sourceUrls: wordData.sourceUrls,
        examples: translatedExamples,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      const success = onSaveReadingWord ? await onSaveReadingWord(wordToSave) : await addWord(wordToSave);
      if (success) { setIsSaved(true); window.dispatchEvent(new Event('vocabulary-word-saved')); }
      else toast.error('Chưa lưu được từ hoặc từ đã có trong bộ sưu tập. Hãy thử lại.');
    } catch (error) { toast.error(error instanceof Error?error.message:'Chưa lưu được từ. Hãy thử lại.'); } finally {
      setSaving(false);
    }
  };
  
  return (
        <WordTooltip 
          word={selectedWord}
          position={tooltipPosition}
          showFullDetails={showWordTooltip}
          loadingQuick={loadingQuick}
          quickTranslation={quickTranslation}
          loadingWord={loadingWord}
          lookupError={wordLookupError}
          wordMeaning={wordMeaning}
          loadingMeaning={loadingMeaning}
          meaningError={meaningError}
          onRetryMeaning={() => {
            if (selectedWord && wordLookupAbort.current) void loadWordMeaning(selectedWord, wordLookupRun.current, wordLookupAbort.current.signal);
          }}
          wordData={wordData}
          vietnamesePron={vietnamesePron}
          isSaved={isSaved}
          saving={saving}
          definitionTranslations={definitionTranslations}
          onClose={onClose}
          onQuickLookup={handleQuickLookup}
          onWordLookup={handleWordLookup}
          onSave={handleSave}
          onPlayWord={() => {
            playedAudio.current = true;
            void speakSentence(selectedWord, translationSettings.tts).catch(error => {
              if (!isAudioCancellation(error)) toast.error('Chưa phát được giọng đã chọn. Kiểm tra Cài đặt rồi thử lại.');
            });
          }}
        />
  );
}
