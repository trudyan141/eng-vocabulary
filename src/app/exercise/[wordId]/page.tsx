'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { SavedWord } from '@/types';
import { getWord } from '@/services/storage';
import { checkGrammar, GrammarCheckResult } from '@/services/grammar';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { ArrowLeft, Check, X, AlertCircle, Loader2, PenLine } from 'lucide-react';

interface SentenceInput {
  id: number;
  text: string;
  result?: GrammarCheckResult;
  checking: boolean;
}

export default function ExercisePage() {
  const params = useParams();
  const router = useRouter();
  const wordId = params.wordId as string;
  
  const [word, setWord] = useState<SavedWord | null>(null);
  const [loading, setLoading] = useState(true);
  
  // 5 sentence inputs
  const [sentences, setSentences] = useState<SentenceInput[]>([
    { id: 1, text: '', checking: false },
    { id: 2, text: '', checking: false },
    { id: 3, text: '', checking: false },
    { id: 4, text: '', checking: false },
    { id: 5, text: '', checking: false },
  ]);
  
  // Paragraph
  const [paragraph, setParagraph] = useState('');
  const [paragraphResult, setParagraphResult] = useState<GrammarCheckResult | null>(null);
  const [checkingParagraph, setCheckingParagraph] = useState(false);

  useEffect(() => {
    async function loadWord() {
      try {
        const savedWord = await getWord(wordId);
        setWord(savedWord || null);
      } catch (error) {
        console.error('Failed to load word:', error);
      } finally {
        setLoading(false);
      }
    }
    loadWord();
  }, [wordId]);

  const updateSentence = (id: number, text: string) => {
    setSentences(prev => 
      prev.map(s => s.id === id ? { ...s, text, result: undefined } : s)
    );
  };

  const checkSentence = async (id: number) => {
    if (!word) return;
    
    const sentence = sentences.find(s => s.id === id);
    if (!sentence || !sentence.text.trim()) return;

    setSentences(prev => 
      prev.map(s => s.id === id ? { ...s, checking: true } : s)
    );

    const result = await checkGrammar(sentence.text, word.word);

    setSentences(prev => 
      prev.map(s => s.id === id ? { ...s, checking: false, result } : s)
    );
  };

  const checkParagraphGrammar = async () => {
    if (!word || !paragraph.trim()) return;

    setCheckingParagraph(true);
    const result = await checkGrammar(paragraph, word.word);
    setParagraphResult(result);
    setCheckingParagraph(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="animate-spin text-violet-400" size={32} />
      </div>
    );
  }

  if (!word) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400">Word not found</p>
        <Button onClick={() => router.back()} className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.back()}
          className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
        >
          <ArrowLeft size={24} className="text-gray-400" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white">Practice: {word.word}</h1>
          <p className="text-gray-400 text-sm">Write sentences using this word</p>
        </div>
      </div>

      {/* Word Info */}
      <Card className="bg-violet-900/20 border-violet-500/30">
        <div className="flex items-center gap-4">
          <PenLine className="text-violet-400" size={24} />
          <div>
            <span className="text-violet-400 font-medium text-lg">{word.word}</span>
            <p className="text-gray-300 text-sm">
              {word.meanings[0]?.definitions[0]?.definition}
            </p>
          </div>
        </div>
      </Card>

      {/* Sentence Practice */}
      <Card>
        <CardHeader>
          <CardTitle>📝 Write 5 Sentences</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-400 text-sm mb-4">
            Write sentences using the word "<span className="text-violet-400 font-medium">{word.word}</span>". 
            Click Check to verify grammar and word usage.
          </p>
          
          <div className="space-y-4">
            {sentences.map((sentence) => (
              <div key={sentence.id} className="space-y-2">
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Input
                      value={sentence.text}
                      onChange={(e) => updateSentence(sentence.id, e.target.value)}
                      placeholder={`Sentence ${sentence.id}...`}
                      className="text-sm"
                    />
                  </div>
                  <Button
                    onClick={() => checkSentence(sentence.id)}
                    loading={sentence.checking}
                    disabled={!sentence.text.trim()}
                    size="sm"
                    variant="secondary"
                  >
                    Check
                  </Button>
                </div>
                
                {/* Result */}
                {sentence.result && (
                  <div className={`p-3 rounded-lg text-sm ${
                    sentence.result.isCorrect && sentence.result.containsWord
                      ? 'bg-emerald-900/30 border border-emerald-500/30'
                      : 'bg-red-900/30 border border-red-500/30'
                  }`}>
                    <div className="flex items-start gap-2">
                      {sentence.result.isCorrect && sentence.result.containsWord ? (
                        <Check className="text-emerald-400 mt-0.5" size={16} />
                      ) : (
                        <X className="text-red-400 mt-0.5" size={16} />
                      )}
                      <div className="flex-1">
                        {!sentence.result.containsWord && (
                          <p className="text-amber-400">
                            ⚠️ Your sentence doesn't use the word "{word.word}"
                          </p>
                        )}
                        {sentence.result.errors.length > 0 ? (
                          <div className="space-y-1">
                            {sentence.result.errors.map((error, idx) => (
                              <p key={idx} className="text-red-300">
                                • {error.message}
                                {error.replacements.length > 0 && (
                                  <span className="text-emerald-400 ml-1">
                                    → Try: {error.replacements.join(', ')}
                                  </span>
                                )}
                              </p>
                            ))}
                          </div>
                        ) : sentence.result.containsWord ? (
                          <p className="text-emerald-400">✓ Perfect! Grammar is correct.</p>
                        ) : null}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Paragraph Practice */}
      <Card>
        <CardHeader>
          <CardTitle>📄 Write a Paragraph</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-400 text-sm mb-4">
            Write a short paragraph (3-5 sentences) using the word 
            "<span className="text-violet-400 font-medium">{word.word}</span>".
          </p>
          
          <textarea
            value={paragraph}
            onChange={(e) => {
              setParagraph(e.target.value);
              setParagraphResult(null);
            }}
            placeholder={`Write a paragraph using "${word.word}"...`}
            className="w-full h-32 bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent resize-none"
          />
          
          <div className="mt-3">
            <Button
              onClick={checkParagraphGrammar}
              loading={checkingParagraph}
              disabled={!paragraph.trim()}
            >
              Check Paragraph
            </Button>
          </div>

          {/* Paragraph Result */}
          {paragraphResult && (
            <div className={`mt-4 p-4 rounded-lg ${
              paragraphResult.isCorrect && paragraphResult.containsWord
                ? 'bg-emerald-900/30 border border-emerald-500/30'
                : 'bg-red-900/30 border border-red-500/30'
            }`}>
              <div className="flex items-start gap-2">
                {paragraphResult.isCorrect && paragraphResult.containsWord ? (
                  <Check className="text-emerald-400 mt-0.5" size={20} />
                ) : (
                  <AlertCircle className="text-red-400 mt-0.5" size={20} />
                )}
                <div className="flex-1">
                  {!paragraphResult.containsWord && (
                    <p className="text-amber-400 mb-2">
                      ⚠️ Your paragraph doesn't use the word "{word.word}"
                    </p>
                  )}
                  {paragraphResult.errors.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-red-400 font-medium">
                        Found {paragraphResult.errors.length} issue(s):
                      </p>
                      {paragraphResult.errors.map((error, idx) => (
                        <div key={idx} className="text-sm">
                          <p className="text-red-300">• {error.message}</p>
                          {error.replacements.length > 0 && (
                            <p className="text-emerald-400 ml-4">
                              Suggestion: {error.replacements.join(', ')}
                            </p>
                          )}
                        </div>
                      ))}
                      {paragraphResult.correctedText && (
                        <div className="mt-3 pt-3 border-t border-gray-700">
                          <p className="text-gray-400 text-sm mb-1">Suggested correction:</p>
                          <p className="text-emerald-300 text-sm italic">
                            "{paragraphResult.correctedText}"
                          </p>
                        </div>
                      )}
                    </div>
                  ) : paragraphResult.containsWord ? (
                    <p className="text-emerald-400">
                      ✓ Excellent! Your paragraph is grammatically correct and uses the word properly.
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
