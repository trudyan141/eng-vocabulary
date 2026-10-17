'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {loadPractice,savePractice,recordStudyEvent,type PracticeDraft} from '@/lib/cloud/practice';
import {useStudyActivity} from '@/hooks/useStudyActivity';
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
  assisted?: boolean;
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
  const [paragraphAssisted,setParagraphAssisted]=useState(false);
  const [paragraphResult, setParagraphResult] = useState<GrammarCheckResult | null>(null);
  const [checkingParagraph, setCheckingParagraph] = useState(false);
  const [saveError,setSaveError]=useState('');const [draftReady,setDraftReady]=useState(false);const pendingDraft=useRef<PracticeDraft|null>(null);
  useStudyActivity('writing',word?.id||null,!checkingParagraph&&!sentences.some(s=>s.checking));
  useEffect(()=>{let active=true;void loadPractice(`writing:${wordId}`).then(d=>{if(!active)return;const v=d?.data as {sentences?:SentenceInput[];paragraph?:string;paragraphResult?:GrammarCheckResult;paragraphAssisted?:boolean}|undefined;if(v){if(v.sentences)setSentences(v.sentences.map(s=>({...s,checking:false,assisted:s.assisted||Boolean(s.result?.correctedText)})));setParagraph(v.paragraph||'');setParagraphResult(v.paragraphResult||null);setParagraphAssisted(Boolean(v.paragraphAssisted||v.paragraphResult?.correctedText))}setDraftReady(true)}).catch(()=>setSaveError('Chưa mở được bản nháp.'));return()=>{active=false}},[wordId]);
  useEffect(()=>{if(!draftReady)return;const draft:PracticeDraft={id:`writing:${wordId}`,feature:'writing',title:word?.word||'Luyện viết',href:`/exercise/${encodeURIComponent(wordId)}`,updatedAt:Date.now(),data:{sentences:sentences.map(s=>({...s,checking:false})),paragraph,paragraphResult,paragraphAssisted}};pendingDraft.current=draft;const timer=setTimeout(()=>{void savePractice(draft).then(()=>{if(pendingDraft.current===draft)pendingDraft.current=null;setSaveError('')}).catch(error=>setSaveError(error instanceof Error?error.message:'Chưa lưu được bản nháp. Giữ trang này và thử lại.'))},500);return()=>clearTimeout(timer)},[draftReady,wordId,word?.word,sentences,paragraph,paragraphResult,paragraphAssisted]);
  useEffect(()=>()=>{if(pendingDraft.current)void savePractice(pendingDraft.current).catch(()=>{window.dispatchEvent(new Event('cloud-storage-error'))})},[]);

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
    void loadWord(); // loadWord owns its loading/error state.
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
    await recordStudyEvent({id:crypto.randomUUID(),type:'answer',feature:'writing',resourceId:wordId,wordId,at:Date.now(),assisted:Boolean(sentence.assisted),score:result.status==='unavailable'?null:result.isCorrect&&result.containsWord?100:0,href:`/exercise/${encodeURIComponent(wordId)}`}).catch(()=>setSaveError('Kết quả chưa lưu được.'));

    setSentences(prev => 
      prev.map(s => s.id === id ? { ...s, checking: false, result, assisted:s.assisted||Boolean(result.correctedText) } : s)
    );
  };

  const checkParagraphGrammar = async () => {
    if (!word || !paragraph.trim()) return;

    setCheckingParagraph(true);
    const result = await checkGrammar(paragraph, word.word);
    await recordStudyEvent({id:crypto.randomUUID(),type:'answer',feature:'writing',resourceId:wordId,wordId,at:Date.now(),assisted:paragraphAssisted,score:result.status==='unavailable'?null:result.isCorrect&&result.containsWord?100:0,href:`/exercise/${encodeURIComponent(wordId)}`}).catch(()=>setSaveError('Kết quả chưa lưu được.'));
    setParagraphResult(result);if(result.correctedText)setParagraphAssisted(true);
    setCheckingParagraph(false);
  };

  if (loading||!draftReady) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        {saveError?<div><p role="alert">{saveError}</p><Button onClick={()=>location.reload()}>Thử mở lại</Button></div>:<Loader2 className="animate-spin text-accent" size={32} />}
      </div>
    );
  }

  if (!word) {
    return (
      <div className="text-center py-12">
        <p className="text-muted">Word not found</p>
        <Button onClick={() => router.back()} className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {saveError&&<p role="alert" className="club-error">{saveError}</p>}
      {(sentences.some(s=>s.result?.status==='unavailable')||paragraphResult?.status==='unavailable')&&<p role="status" className="club-note">Chưa chấm được vì dịch vụ kiểm tra chưa sẵn sàng. Bạn có thể thử lại; kết quả này không tính đúng.</p>}
      {/* Header */}
      <div className="flex items-center gap-4">
        <button data-intent="secondary"
          onClick={() => router.back()}
          className="p-2 hover:bg-panel rounded-lg transition-colors"
        >
          <ArrowLeft size={24} className="text-muted" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-ink">Practice: {word.word}</h1>
          <p className="text-muted text-sm">Write sentences using this word</p>
        </div>
      </div>

      {/* Word Info */}
      <Card className="bg-accent-soft border-blue-500/30">
        <div className="flex items-center gap-4">
          <PenLine className="text-accent" size={24} />
          <div>
            <span className="text-accent font-medium text-lg">{word.word}</span>
            <p className="text-secondary text-sm">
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
          <p className="text-muted text-sm mb-4">
            Write sentences using the word &quot;<span className="text-accent font-medium">{word.word}</span>&quot;.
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
                {sentence.result?.status==='unavailable'&&<p role="status">Chưa chấm được câu này. Hãy thử lại.</p>}
                {sentence.result && sentence.result.status!=='unavailable' && (
                  <div className={`p-3 rounded-lg text-sm ${
                    sentence.result.isCorrect && sentence.result.containsWord
                      ? 'bg-emerald-900/30 border border-emerald-500/30'
                      : 'bg-red-900/30 border border-red-500/30'
                  }`}>
                    <div className="flex items-start gap-2">
                      {sentence.result.isCorrect && sentence.result.containsWord ? (
                        <Check className="text-success mt-0.5" size={16} />
                      ) : (
                        <X className="text-danger mt-0.5" size={16} />
                      )}
                      <div className="flex-1">
                        {!sentence.result.containsWord && (
                          <p className="text-warning">
                            ⚠️ Your sentence doesn&apos;t use the word &quot;{word.word}&quot;
                          </p>
                        )}
                        {sentence.result.errors.length > 0 ? (
                          <div className="space-y-1">
                            {sentence.result.errors.map((error, idx) => (
                              <p key={idx} className="text-danger">
                                • {error.message}
                                {error.replacements.length > 0 && (
                                  <span className="text-success ml-1">
                                    → Try: {error.replacements.join(', ')}
                                  </span>
                                )}
                              </p>
                            ))}
                          </div>
                        ) : sentence.result.containsWord ? (
                          <p className="text-success">✓ Perfect! Grammar is correct.</p>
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
          <p className="text-muted text-sm mb-4">
            Write a short paragraph (3-5 sentences) using the word 
            &quot;<span className="text-accent font-medium">{word.word}</span>&quot;.
          </p>
          
          <textarea
            value={paragraph}
            onChange={(e) => {
              setParagraph(e.target.value);
              setParagraphResult(null);
            }}
            placeholder={`Write a paragraph using "${word.word}"...`}
            className="w-full h-32 bg-panel/50 border border-line rounded-xl px-4 py-3 text-ink placeholder-subtle focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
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
          {paragraphResult?.status==='unavailable'&&<p role="status">Chưa chấm được đoạn này. Hãy thử lại.</p>}
          {paragraphResult && paragraphResult.status!=='unavailable' && (
            <div className={`mt-4 p-4 rounded-lg ${
              paragraphResult.isCorrect && paragraphResult.containsWord
                ? 'bg-emerald-900/30 border border-emerald-500/30'
                : 'bg-red-900/30 border border-red-500/30'
            }`}>
              <div className="flex items-start gap-2">
                {paragraphResult.isCorrect && paragraphResult.containsWord ? (
                  <Check className="text-success mt-0.5" size={20} />
                ) : (
                  <AlertCircle className="text-danger mt-0.5" size={20} />
                )}
                <div className="flex-1">
                  {!paragraphResult.containsWord && (
                    <p className="text-warning mb-2">
                      ⚠️ Your paragraph doesn&apos;t use the word &quot;{word.word}&quot;
                    </p>
                  )}
                  {paragraphResult.errors.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-danger font-medium">
                        Found {paragraphResult.errors.length} issue(s):
                      </p>
                      {paragraphResult.errors.map((error, idx) => (
                        <div key={idx} className="text-sm">
                          <p className="text-danger">• {error.message}</p>
                          {error.replacements.length > 0 && (
                            <p className="text-success ml-4">
                              Suggestion: {error.replacements.join(', ')}
                            </p>
                          )}
                        </div>
                      ))}
                      {paragraphResult.correctedText && (
                        <div className="mt-3 pt-3 border-t border-line">
                          <p className="text-muted text-sm mb-1">Suggested correction:</p>
                          <p className="text-success text-sm italic">
                            &quot;{paragraphResult.correctedText}&quot;
                          </p>
                        </div>
                      )}
                    </div>
                  ) : paragraphResult.containsWord ? (
                    <p className="text-success">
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
