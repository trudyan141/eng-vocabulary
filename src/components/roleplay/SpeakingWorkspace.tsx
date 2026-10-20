'use client';
import {currentScope} from '@/lib/cloud/scope';
import {saveSpeakingAudio,loadSpeakingAudio} from '@/services/speakingAudioStorage';
import {makeAssessmentRequest,assessmentFromResponse} from '@/lib/speaking-assessment/client';
import {assertRecap} from '@/lib/speaking-assessment/validation';
import {recapHash} from '@/lib/speaking-assessment/hashing';
import {runAssessmentQueue} from '@/lib/speaking-assessment/queue';
import type {SpeakingAssessment,AssessmentRecap} from '@/lib/speaking-assessment/types';
import {useStudyActivity} from '@/hooks/useStudyActivity';
import { learningStorage } from '@/lib/cloud/storage';

import Switch from '@/components/ui/Switch';
import CaptureReview, { CaptureStatus } from '@/components/speaking/CaptureReview';
import { useCallback, useEffect, useEffectEvent, useRef, useState, useLayoutEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mic, Send, Square, ArrowLeft, MessagesSquare, MessageCircle, Lightbulb, RefreshCw, History, X, List, Users } from 'lucide-react';
import { readEventStream } from '@/lib/speaking-stream';
import { toast } from 'sonner';
import { useSpeakingChatViewport } from '@/hooks/useSpeakingChatViewport';
import { useSettings } from '@/hooks/useSettings';
import { useSpeakingSession } from '@/hooks/useSpeakingSession';
import { useSpeakingCapture } from '@/hooks/useSpeakingCapture';
import { createEmptySession, QUICK_PROMPTS, QUICK_PROMPTS_OPINIONS } from './utils';
import { addAttempt, currentQuestion, initLearning, patchAttempt, sessionSummary, speakingHintContext, speakingHints, type SpeakingSession, type SpeakingAttempt } from '@/lib/speaking-learning';
import { readSpeaking, activateSpeaking } from '@/services/speakingStorage';
import { completedObjectives, isClosingReply, isEndConversationRequest, isEndConversationCommand, objectivesFinished } from '@/lib/speaking-progress';
import { validateRoleplayResponse, roleplayTextList } from '@/lib/roleplay-response';
import { speakSentence, stopCurrentAudio, suspendAudioContext, isAudioCancellation } from '@/services/tts';
import type { SpeakingType, RoleplayMode, CEFRLevel, IELTSBand, GenerateScenarioResponse, GenerateOpinionResponse } from '@/types/roleplay';
import SpeakingChatTurn from './SpeakingChatTurn';
import SpeakingMessage from './SpeakingMessage';
import SpeakingObjectives from './SpeakingObjectives';
import { PlaybackIcon } from '@/components/ui/AudioPlaybackStatus';
import SpeakingSummary from './SpeakingSummary';
import SpeakingHistory from './SpeakingHistory';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import './speaking-workspace.css';
const modeNames = { roleplay: 'Roleplay', opinions: 'Opinions', custom_qa: 'Your questions' };
const safeObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const cleanSpeech = (text: string) => text.replace(/[*#`]/g, '');
const subscribeWidth=(listener:()=>void)=>{window.addEventListener('resize',listener);return()=>window.removeEventListener('resize',listener)};
export default function SpeakingWorkspace() {
    const narrow=useSyncExternalStore(subscribeWidth,()=>window.matchMedia('(max-width:1023px)').matches,()=>false);
    const [historyOpen,setHistoryOpen]=useState(false);
    const historyRef=useRef<HTMLElement|null>(null);
    useDialogFocus(historyRef,()=>setHistoryOpen(false),narrow&&historyOpen);
    const { settings, loading: settingsLoading } = useSettings();
    const { session, current, select, update, editDraft, acceptDraft, persist, saveState } = useSpeakingSession();
    const router = useRouter();
    const gradeJobs = useRef(new Map<string, Promise<void>>());
    const stagedGrades=useRef(new Map<string,SpeakingAssessment>()),stagedRecap=useRef<AssessmentRecap|null>(null),recapJob=useRef<Promise<void>|null>(null);
    const [recapError,setRecapError]=useState(''),[recapPending,setRecapPending]=useState(false);
    const [type, setType] = useState<SpeakingType>('roleplay'), [mode, setMode] = useState<RoleplayMode>('CEFR');
    const [level, setLevel] = useState<CEFRLevel | IELTSBand>('B1');
    const support = 'independent' as const;
    const [setup, setSetup] = useState('');
    const [busy, setBusy] = useState(false), [error, setError] = useState('');
    const [source, setSource] = useState<'typed' | 'speech'>('typed');
    const original = useRef('');
    const answerRef = useRef<HTMLTextAreaElement | null>(null), speechCaret = useRef<number | null>(null);
    useLayoutEffect(() => { if (speechCaret.current !== null && answerRef.current) {
        const pos = speechCaret.current;
        speechCaret.current = null;
        answerRef.current.setSelectionRange(pos, pos);
    } }, [session]);
    const [autoSend, setAutoSend] = useState(false);
    const [hintBusy, setHintBusy] = useState(false), [showHints, setShowHints] = useState(false);
    const [, setMetrics] = useState<{
        reply?: number;
        feedback?: number;
        audio?: number;
    }>({});
    const operation = useRef(0), sending = useRef(false);
    const controllers = useRef(new Map<string, AbortController>()), audioRun = useRef(0), mounted = useRef(true);
    const entrySpeech = useRef<{ id: string; operation: number } | null>(null);
    const draftCallback = useCallback((text: string, raw: string, caret: number) => { speechCaret.current = caret; original.current = raw; setSource('speech'); editDraft(s => ({ ...s, learning: { ...s.learning, questions: s.learning.questions.map(q => q.id === s.learning.currentQuestionId ? { ...q, draft: text, draftOriginal: raw, draftSource: 'speech' } : q) } })); }, [editDraft]);
    const capture = useSpeakingCapture(draftCallback, answerRef);
    const captureStop = capture.stop;
    const stopAudio = useCallback(() => { audioRun.current++; stopCurrentAudio(); }, []);
    const cancel = useCallback(() => {
        operation.current++;
        entrySpeech.current = null;
        sending.current = false;
        setAutoSend(false);
        for (const c of controllers.current.values())
            c.abort();
        controllers.current.clear();
        captureStop();
        stopAudio();
        setBusy(false);
        setHintBusy(false);
        update(s => s.learning.attempts.some(a => a.replyStatus === 'pending' || a.feedbackStatus === 'pending' || a.assessmentStatus==='pending') ? ({ ...s, learning: { ...s.learning, attempts: s.learning.attempts.map(a => ({ ...a, replyStatus: a.replyStatus === 'pending' ? 'unavailable' : a.replyStatus, assessmentStatus:a.assessmentStatus==='pending'?'unavailable':a.assessmentStatus, feedbackStatus: a.feedbackStatus === 'pending' ? 'unavailable' : a.feedbackStatus })) } }) : s);
    }, [captureStop, stopAudio, update]);
    useEffect(() => {
        mounted.current = true;
        const jobs = controllers.current;
        let active = true;
        const restore = async () => { try {
            const params = new URLSearchParams(window.location.search);
            const id = params.get('session');
            let saved = params.has('new') ? null : (readSpeaking(learningStorage, id || undefined) || (id && readSpeaking(learningStorage)?.id === id ? readSpeaking(learningStorage) : null));
            if (saved && id && learningStorage.getItem(`roleplay_session_${id}`)) saved = await activateSpeaking(id);
            if (!active) return;
            if (saved) {
                const interrupted = saved.learning.attempts.some(a => a.replyStatus === 'pending' || a.feedbackStatus === 'pending' || a.assessmentStatus==='pending');
                entrySpeech.current = { id: saved.id, operation: operation.current };
                select({ ...saved, learning: { ...saved.learning, attempts: saved.learning.attempts.map(a => ({ ...a, replyStatus: a.replyStatus === 'pending' ? 'unavailable' : a.replyStatus, assessmentStatus:a.assessmentStatus==='pending'?'unavailable':a.assessmentStatus, feedbackStatus: a.feedbackStatus === 'pending' ? 'unavailable' : a.feedbackStatus })) } });
                if (interrupted)
                    setError('Buổi trước bị gián đoạn. Các câu đã lưu vẫn còn; có thể thử phản hồi/chấm lại.');
            }

        }
        catch {
            if (active) setError('Không đọc được phiên đã lưu. Dữ liệu gốc được giữ; hãy xuất bản sao trong Cài đặt trước khi khôi phục.');
        } };
        void restore();
        return () => {
            active = false;
            mounted.current = false;
            for (const c of jobs.values())
                c.abort();
            stopCurrentAudio();
            void suspendAudioContext();
        };
    }, [select]);
    useEffect(() => {
        const key = (e: KeyboardEvent) => {
            if (e.key === 'Escape')
                cancel();
        };
        const hidden = () => {
            if (document.hidden) {
                cancel();
                void persist();
            }
        };
        const storage = (e: StorageEvent) => {
            if (e.key === `roleplay_session_${current.current?.id}`) {
                setError('Phiên này đã thay đổi ở tab khác. Giữ bản nháp hoặc mở lại bản mới từ lịch sử trước khi tiếp tục.');
            }
        };
        window.addEventListener('learning-stop-audio', cancel);
        window.addEventListener('keydown', key);
        document.addEventListener('visibilitychange', hidden);
        window.addEventListener('storage', storage);
        return () => {
            window.removeEventListener('learning-stop-audio', cancel);
            window.removeEventListener('keydown', key);
            document.removeEventListener('visibilitychange', hidden);
            window.removeEventListener('storage', storage);
        };
    }, [cancel, persist, current]);
    useEffect(() => {
        const observer = new MutationObserver(() => { captureStop(); stopAudio(); setAutoSend(false); });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-palette'] });
        return () => observer.disconnect();
    }, [captureStop, stopAudio]);
    const activeSessionId = session?.id;
    const captureClear = capture.clear, activeQuestionId = session?.learning.currentQuestionId;
    useEffect(() => { captureClear(); }, [activeSessionId, activeQuestionId, captureClear]);
    useEffect(() => {
        if (activeSessionId)
            window.dispatchEvent(new Event('resize'));
    }, [activeSessionId]);
    const request = async (path: string, body: unknown, key: string, onPartial?: (text:string)=>void) => {
        const old = controllers.current.get(key);
        old?.abort();
        const controller = new AbortController();
        controllers.current.set(key, controller);
        const deadline=setTimeout(()=>controller.abort(),100000);
        try {
            const response = await fetch(path, { method: 'POST', signal: controller.signal, headers: { 'Content-Type': 'application/json', 'x-gemini-api-key': settings.geminiApiKey || '', 'x-gemini-model': settings.geminiSkillsModel || '' }, body: JSON.stringify(onPartial && safeObject(body)?{...body,stream:true}:body) });
            if(response.ok && response.headers.get('Content-Type')?.includes('text/event-stream')) {
                let complete:Record<string,unknown>|null=null;
                for await(const event of readEventStream(response)){controller.signal.throwIfAborted();if(!safeObject(event))throw new Error('Luồng phản hồi chưa hợp lệ.');if(event.type==='error')throw new Error(typeof event.error==='string'?event.error:'Phản hồi bị gián đoạn.');if(event.type==='delta'&&typeof event.text==='string'&&event.text.length<=2000)onPartial?.(event.text);if(event.type==='complete')complete=event;}
                if(!complete)throw new Error('Chưa nhận đủ phản hồi. Thử lại.');
                return complete;
            }
            const value: unknown = await response.json();
            if (controller.signal.aborted)
                throw new DOMException('Cancelled', 'AbortError');
            if (!response.ok)
                throw new Error(safeObject(value) && typeof value.error === 'string' ? value.error : safeObject(value)&&safeObject(value.error)&&typeof value.error.message==='string'?value.error.message:'Bấm Đánh giá lại để tiếp tục.');
            if (!safeObject(value))
                throw new Error('Phản hồi chưa đúng định dạng.');
            return value;
        }
        finally {
            clearTimeout(deadline);
            if (controllers.current.get(key) === controller)
                controllers.current.delete(key);
        }
    };
    const play = async (text: string) => {
        setAutoSend(false);
        captureStop();
        stopAudio();
        const token = ++audioRun.current;
        const started = performance.now();
        try {
            await speakSentence(cleanSpeech(text), { ...settings.tts, speed: settings.tts.speed ?? 1 }, undefined, () => {
                if (token === audioRun.current)
                    setMetrics(m => ({ ...m, audio: Math.round(performance.now() - started) }));
            });
        }
        catch (error) {
            if (!isAudioCancellation(error) && token === audioRun.current)
                setError('Chưa phát được giọng đã chọn. Kiểm tra giọng trong Cài đặt hoặc tiếp tục đọc bản chữ.');
        }
    };
    const readEntry = useEffectEvent(() => {
        const pending = entrySpeech.current;
        const active = current.current;
        if (!pending || !active || pending.id !== active.id) return;
        entrySpeech.current = null;
        if (pending.operation !== operation.current || !mounted.current || active.isCompleted || document.hidden) return;
        const text = active.speakingType === 'roleplay'
            ? active.messages.filter(message => message.role === 'ai').at(-1)?.content
            : currentQuestion(active)?.text;
        if (text?.trim()) void play(text);
    });
    useEffect(() => {
        if (!settingsLoading && activeSessionId) readEntry();
    }, [settingsLoading, activeSessionId]);
    const install = async (next: SpeakingSession) => {
        const q = currentQuestion(next);
        q.hints = next.suggestions;
        q.hintsContextId = speakingHintContext(next);q.hintsKind='alternatives';
        q.hintLevel=0;next.learning.hintLevel=0;
        setShowHints(false);
        select(next);
        update(s => ({ ...s }));
        const saved = await persist();
        if (saved) window.history.replaceState(null, '', `/speaking/roleplay?session=${encodeURIComponent(next.id)}`);
        return saved;
    };
    const start = async () => {
        if (!setup.trim())
            return;
        cancel();
        setError('');

        setBusy(true);
        const token = operation.current;
        try {
            const data = await request('/api/roleplay', { action: type !== 'roleplay' ? 'generateOpinionQuestion' : 'generateScenario', mode, targetLevel: level, topic: setup, objectiveCount: 3 }, 'setup');
            if (token !== operation.current)
                return;
            validateRoleplayResponse(data, type !== 'roleplay' ? 'generateOpinionQuestion' : 'generateScenario');
            const base = { ...createEmptySession(), speakingType: type, mode, targetLevel: level, topic: setup, suggestions: roleplayTextList(data.suggestions), messages: [{ id: crypto.randomUUID(), role: 'ai' as const, content: String(data.aiMessage), timestamp: Date.now() }] };
            let opening: string;
            if (type === 'roleplay') {
                const result = data as unknown as GenerateScenarioResponse;
                await install(initLearning({ ...base, scenario: result.scenario }, [result.scenario.title], support));
                opening = `${result.scenario.context}\n\n${data.aiMessage}`;
            }
            else {
                const result = data as unknown as GenerateOpinionResponse;
                await install(initLearning({ ...base, topic:result.topic || setup, messages:[{id:crypto.randomUUID(),role:'ai',content:result.question,timestamp:Date.now()}], ...(type === 'custom_qa' ? {customQuestions:[result.question],currentQuestionIndex:0} : {opinionQuestion:{question:result.question,topic:result.topic,followUpQuestions:[]}}) }, [result.question], support));
                opening = result.question;
            }
            // Speak only the newly generated turn, never restored history. Saving may
            // yield long enough for Escape/navigation to cancel this operation.
            if (token !== operation.current || !mounted.current || current.current?.id !== base.id)
                return;
            void play(opening);
            setSource('typed');
            original.current = '';
        }
        catch (e) {
            if (!(e instanceof DOMException && e.name === 'AbortError'))
                setError(e instanceof Error ? e.message : 'Không tạo được buổi học.');
        }
        finally {
            if (mounted.current && token === operation.current)
                setBusy(false);
        }
    };
    const payload = (s: SpeakingSession, a?: SpeakingAttempt) => ({ speakingType: s.speakingType, mode: s.mode, targetLevel: s.targetLevel,
        replyTo: ((a ? s.messages.slice(0, s.messages.findIndex(m => m.id === a.id)) : s.messages).filter(m => m.role === 'ai').at(-1)?.content || (a ? s.learning.questions.find(q => q.id === a.questionId)!.text : currentQuestion(s).text)), question: a ? s.learning.questions.find(q => q.id === a.questionId)!.text : currentQuestion(s).text, answer: a?.text || '', scenario: s.scenario, completedObjectiveIds:s.completedObjectiveIds,
        source: a?.source || 'typed', transcriptEdited: !!a && a.source === 'speech' && a.text !== a.originalText, history: (a ? s.messages.slice(0, Math.max(0, s.messages.findIndex(m => m.id === a.id))) : s.messages).slice(-8).map(m => ({ role: m.role, content: m.content })) });
    const runAssessment = async (attempt:SpeakingAttempt) => {
        const s=current.current;if(!s||s.id!==attempt.sessionId)return;
        const owner=currentScope(),ticket=operation.current;
        const valid=()=>mounted.current&&owner===currentScope()&&ticket===operation.current&&current.current?.id===s.id&&current.current.learning.attempts.some(a=>a.id===attempt.id&&a.text===attempt.text&&a.originalText===attempt.originalText);
        update(v=>patchAttempt(v,attempt.id,{assessmentStatus:'pending',assessmentError:''}));
        try{
            let assessment=stagedGrades.current.get(attempt.id);
            if(!assessment){
                const audio=attempt.audioRef?await loadSpeakingAudio(attempt.audioRef,s.id,attempt.id,owner):null;
                if(attempt.audioRef&&!audio)throw Error('Mở trên thiết bị đã thu hoặc thu lại lượt nói, rồi bấm Đánh giá lại.');
                if(!valid())return;
                const context=payload(s,attempt);
                const input=await makeAssessmentRequest({subject:{feature:'chat',sessionId:s.id,questionId:attempt.questionId,attemptId:attempt.id,submissionId:attempt.audioRef?.submissionId||attempt.id},task:{...context,targetLevel:String(s.targetLevel)},transcript:attempt.text,transcriptEdited:attempt.text!==attempt.originalText,audio:audio||undefined,takeId:attempt.audioRef?.takeId,durationMs:attempt.audioRef?.durationMs},settings.geminiSkillsModel||'');
                const response=await request('/api/speaking-coach',{...context,...input,action:'feedback'},`grade:${attempt.id}`);
                assessment=assessmentFromResponse(response,input,settings.geminiSkillsModel||'');
                stagedGrades.current.set(attempt.id,assessment);
            }
            if(!valid())return;
            update(v=>patchAttempt(v,attempt.id,{assessmentStatus:'done',assessment,assessmentError:''}));
            if(!await persist())throw Error('Kết quả vẫn được giữ. Bấm Lưu kết quả để thử lưu lại.');
            stagedGrades.current.delete(attempt.id);
        }catch(e){if(valid())update(v=>patchAttempt(v,attempt.id,{assessmentStatus:'unavailable',assessmentError:e instanceof Error?e.message:'Bấm Đánh giá lại để tiếp tục.'}))}
    };
    const assess=(attempt:SpeakingAttempt):Promise<void>=>{
        const old=gradeJobs.current.get(attempt.id);if(old)return old;
        const job=runAssessment(attempt).finally(()=>gradeJobs.current.delete(attempt.id));gradeJobs.current.set(attempt.id,job);return job;
    };
    const summarizeSession=():Promise<void>=>{
        if(recapJob.current)return recapJob.current;
        const active=current.current;if(!active)return Promise.resolve();
        const owner=currentScope(),ticket=operation.current;
        const work=async()=>{setRecapError('');setRecapPending(true);try{
            const snapshot=current.current;if(!snapshot||snapshot.id!==active.id)return;
            const results=snapshot.learning.attempts.flatMap(a=>a.assessment?[a.assessment]:[]);if(!results.length)throw Error('Bấm Đánh giá lại để chấm các lượt đã trả lời.');
            const hash=await recapHash(results);let recap=stagedRecap.current?.inputHash===hash?stagedRecap.current:null;
            if(!recap){const out=await request('/api/speaking-coach',{assessmentVersion:'speaking-assessment-1',action:'summary',sessionId:active.id,mode:active.mode,results},`summary:${active.id}`);assertRecap(out.recap);recap=out.recap;if(recap.inputHash!==hash||recap.model!==settings.geminiSkillsModel)throw Error('Bấm Đánh giá lại tổng kết để dùng các lượt hiện tại.');stagedRecap.current=recap;}
            if(!mounted.current||owner!==currentScope()||ticket!==operation.current||current.current?.id!==active.id)return;
            const latest=current.current.learning.attempts.flatMap(a=>a.assessment?[a.assessment]:[]);if(await recapHash(latest)!==hash)return;
            update(v=>({...v,learning:{...v.learning,recap:recap!}}));if(!await persist())throw Error('Bấm Đánh giá lại tổng kết để lưu kết quả đang giữ.');stagedRecap.current=null;
        }catch(e){if(mounted.current&&current.current?.id===active.id)setRecapError(e instanceof Error?e.message:'Bấm Đánh giá lại tổng kết.')}finally{if(mounted.current)setRecapPending(false)}};
        recapJob.current=work().finally(()=>{recapJob.current=null});return recapJob.current;
    };
    const gradeAll=async()=>{
        const active=current.current;if(!active)return;
        const ticket=operation.current;await runAssessmentQueue(active.learning.attempts.filter(a=>!a.assessment||a.assessment.overallScore===null||a.assessmentStatus==='unavailable'),async a=>{if(ticket===operation.current&&current.current?.id===active.id)await assess(a)},2);
        if(ticket===operation.current&&current.current?.id===active.id)await summarizeSession();
    };
    const finishSession=(reason:'learner_end'|'objectives'='learner_end')=>{
        if(!current.current)return;captureStop();setAutoSend(false);setShowHints(false);
        update(v=>({...v,isCompleted:true,completedAt:Date.now(),completionReason:reason}));void gradeAll();
    };
    const reply = async (attempt: SpeakingAttempt) => {
        const s = current.current;
        if (!s || s.id !== attempt.sessionId)
            return;
        setBusy(true);
        const token = operation.current;
        const started = performance.now();
        update(v => patchAttempt(v, attempt.id, { replyStatus: 'pending' }));
        try {
            const result = await request('/api/speaking-coach', { action: 'reply', ...payload(s, attempt) }, 'reply', text => {if(current.current?.id===s.id && token===operation.current)update(v=>patchAttempt(v,attempt.id,{reply:text}));});
            if (typeof result.aiMessage !== 'string' || !result.aiMessage.trim())
                throw new Error('Phản hồi AI chưa đúng định dạng.');
            if (current.current?.id !== s.id || token !== operation.current || !mounted.current)
                return;
            const aiMessage = result.aiMessage;
            const passed=completedObjectives(s.scenario?.objectives||[],roleplayTextList(result.objectiveIds)).filter(id=>!current.current?.completedObjectiveIds.includes(id));
            for(const id of passed){const objective=s.scenario?.objectives.find(o=>o.id===id);if(objective)toast.success('Hoàn thành mục tiêu!',{id:`objective:${s.id}:${id}`,description:objective.description})}

            controllers.current.get('hints')?.abort();
            setHintBusy(false);
            update(v => ({ ...patchAttempt(v, attempt.id, { replyStatus: 'done', reply: aiMessage }), learning: { ...patchAttempt(v, attempt.id, {replyStatus:'done',reply:aiMessage}).learning, hintLevel: 0, questions: v.learning.questions.map(q => q.id === attempt.questionId ? { ...q, hints: roleplayTextList(result.suggestions), hintsKind:'alternatives', hintsContextId: v.speakingType === 'roleplay' ? `reply:${attempt.id}` : q.id, hintLevel: 0 } : q) }, suggestions: roleplayTextList(result.suggestions),
                completedObjectiveIds: completedObjectives(v.scenario?.objectives || [], [...v.completedObjectiveIds, ...roleplayTextList(result.objectiveIds)]),
                messages: [...v.messages, { id: `reply:${attempt.id}`, role: 'ai' as const, content: aiMessage, timestamp: Date.now() }].filter((m, i, all) => all.findIndex(x => x.id === m.id) === i) }));
            setShowHints(false);
            const learnerEnded = isEndConversationRequest(attempt.text);
            const ended = learnerEnded || (s.speakingType === 'roleplay' && !!current.current && objectivesFinished(current.current) && result.sessionComplete === true && isClosingReply(aiMessage));
            if (ended) finishSession(learnerEnded ? 'learner_end' : 'objectives');
            setMetrics(m => ({ ...m, reply: Math.round(performance.now() - started) }));
            void play(aiMessage);
        }
        catch (e) {
            if (current.current?.id === s.id) {
                update(v => patchAttempt(v, attempt.id, { replyStatus: 'unavailable' }));
                if (!(e instanceof DOMException && e.name === 'AbortError'))
                    setError(e instanceof Error ? e.message : 'Chưa có phản hồi.');
            }
        }
        finally {
            if (mounted.current && token === operation.current) {
                setBusy(false);
                sending.current = false;
            }
        }
    };
    const submit = async () => {
        const initial = current.current;
        if (!initial || busy || sending.current || initial.isCompleted || capture.phase === 'preparing') return;
        if (!currentQuestion(initial).draft.trim() && !capture.active) return;
        sending.current = true; setBusy(true); setError('');
        const token = operation.current, questionId = currentQuestion(initial).id, wasActive = capture.active;
        const finalized = await capture.finish();
        const s = current.current;
        if (token !== operation.current || !s || s.id !== initial.id || currentQuestion(s).id !== questionId) return;
        const text = currentQuestion(s).draft.trim();
        if (!text || wasActive && (finalized.phase !== 'ready' || !!finalized.rawText && (finalized.report?.recognition !== 'final' || finalized.report?.prefixRevised))) {
            setError(text ? 'Bản chữ chưa chốt chắc chắn. Kiểm tra lại rồi bấm Gửi để xác nhận.' : 'Chưa có bản chữ. Nghe lại hoặc nhập câu trả lời trước khi gửi.');
            sending.current = false; setBusy(false); return;
        }
        stopAudio();
        acceptDraft(questionId);
        if (isEndConversationCommand(text)) {
            update(v => ({...v,learning:{...v.learning,questions:v.learning.questions.map(q=>q.id===v.learning.currentQuestionId?{...q,draft:''}:q)}}));
            sending.current = false; setBusy(false); finishSession(); return;
        }
        const q = currentQuestion(s);
        const attemptId=crypto.randomUUID();let audioRef:SpeakingAttempt['audioRef'];
        try{if(finalized.audio)audioRef=await saveSpeakingAudio(s.id,attemptId,finalized.audio,finalized.report?.durationMs||0)}catch(e){setError(e instanceof Error?e.message:'Bản thu được giữ. Thử gửi lại.');sending.current=false;setBusy(false);return;}
        if(token!==operation.current||current.current?.id!==s.id){sending.current=false;setBusy(false);return;}
        update(v=>{const next=addAttempt(v,text,q.draftSource||source,q.draftOriginal||text,attemptId);return audioRef?patchAttempt(next,attemptId,{audioRef}):next});
        setSource('typed'); original.current = '';
        const a = current.current!.learning.attempts.at(-1)!;
        if (!await persist()) {
            setError('Chưa lưu được câu trả lời. Giữ trang này, kiểm tra lưu trữ rồi thử lưu lại.');
            update(v => patchAttempt(v, a.id, { replyStatus: 'unavailable' }));
            sending.current = false; setBusy(false); return;
        }
        if (token !== operation.current || current.current?.id !== s.id) return;
        capture.clear();
        void reply(a);
    };
    // Auto-send stays opt-in. A stopped text stream alone is not evidence of acoustic silence.
    useEffect(() => {
        if (!autoSend || capture.phase !== 'ready' || capture.report?.recognition !== 'final' || capture.report.prefixRevised || !!capture.error || !session || !currentQuestion(session).draft.trim()) return;
        const timer = setTimeout(() => { void submit(); }, Math.max(2000, settings.roleplay?.silenceDuration || 2000));
        return () => clearTimeout(timer);
    });
    const hints = async () => {
        const s = current.current;
        if (!s)
            return;
        setShowHints(true);
        const q = currentQuestion(s), context = speakingHintContext(s);
        setHintBusy(true);
        try {
            const result = await request('/api/speaking-coach', { action: 'hints', ...payload(s) }, 'hints');
            if (current.current?.id === s.id && current.current.learning.currentQuestionId === s.learning.currentQuestionId && speakingHintContext(current.current) === context) {
                update(v => ({ ...v, learning: { ...v.learning, hintLevel: 3, questions: v.learning.questions.map(item => item.id === q.id ? { ...item, hints: roleplayTextList(result.suggestions), hintsKind:'alternatives', hintsContextId: context, hintLevel: 3 } : item) } }));
            }
        }
        catch (e) {
            if (current.current?.id === s.id && speakingHintContext(current.current) === context && !(e instanceof DOMException && e.name === 'AbortError'))
                setError('Chưa lấy được gợi ý. Bạn vẫn có thể trả lời bằng ý của mình.');
        }
        finally {
            if (current.current?.id === s.id && speakingHintContext(current.current) === context) setHintBusy(false);
        }
    };
    const toggleHints = () => {
        if (showHints) {setShowHints(false);return;}
        if (!current.current || !speakingHints(current.current).length) {void hints();return;}
        update(v=>({...v,learning:{...v.learning,hintLevel:3,questions:v.learning.questions.map(q=>q.id===v.learning.currentQuestionId?{...q,hintLevel:3}:q)}}));
        setShowHints(true);
    };
    const leave = async (href: string) => {
        cancel();
        if (await persist()) router.push(href);
    };
    const newSession = async () => {
        cancel();
        if (!await persist())
            return;
        select(null);
        setHistoryOpen(false);
        setError('');

        window.history.replaceState(null, '', '/speaking/roleplay?new=1');
    };
    const openHistory=async(id:string)=>{
        cancel();const token=operation.current;
        if(!await persist()||token!==operation.current||!mounted.current)return;
        try{const saved=await activateSpeaking(id);if(token!==operation.current||!mounted.current)return;
            entrySpeech.current={id:saved.id,operation:token};
            select({...saved,learning:{...saved.learning,attempts:saved.learning.attempts.map(a=>({...a,replyStatus:a.replyStatus==='pending'?'unavailable':a.replyStatus,feedbackStatus:a.feedbackStatus==='pending'?'unavailable':a.feedbackStatus}))}});
            setHistoryOpen(false);setShowHints(false);setError('');setSource('typed');original.current='';
            window.history.replaceState(null,'',`/speaking/roleplay?session=${encodeURIComponent(id)}`);
        }catch{setError('Không mở được buổi đã chọn. Dữ liệu gốc vẫn được giữ.');setHistoryOpen(false)}
    };
    const review = async () => {
        const s = current.current;
        if (!s || !await persist())
            return;
        const chosen = s.learning.questions.filter(q => q.status === 'review' || q.status === 'skipped');
        if (!chosen.length) {
            setError('Đánh dấu câu cần ôn trong danh sách trước.');
            return;
        }
        const next = initLearning({ ...createEmptySession(), scenario: s.speakingType === 'roleplay' ? s.scenario : null, speakingType: s.speakingType === 'roleplay' ? 'roleplay' : 'custom_qa', mode: s.mode, targetLevel: s.targetLevel, topic: `Ôn: ${s.topic}`, customQuestions: chosen.map(q => q.text) }, chosen.map(q => q.text), s.learning.support);
        next.learning.reviewOf = s.id;
        await install(next);
        setError('');
    };
    const recoveredClosing = useRef<string | null>(null);
    useEffect(() => {
        const active = current.current;
        if (!active || active.completionReason === 'continued' || active.speakingType !== 'roleplay' || recoveredClosing.current === active.id) return;
        recoveredClosing.current = active.id;
        const lastAI = active.messages.filter(m => m.role === 'ai').at(-1)?.content || '';
        const lastUser = active.messages.filter(m => m.role === 'user').at(-1)?.content || '';
        const validEnd = !!active.completionReason || isEndConversationRequest(lastUser) || (objectivesFinished(active) && isClosingReply(lastAI));
        if(active.isCompleted && !validEnd && !active.learning.legacy) { update(v=>({...v,isCompleted:false})); return; }
        if(!active.isCompleted && validEnd && isClosingReply(lastAI)) {
            update(v => ({...v,isCompleted:true,completionReason:isEndConversationRequest(lastUser)?'learner_end':'objectives'}));
            // Restored results wait for the explicit Đánh giá lại action.
        }
    // Inspect only the selected session; Continue must be able to reopen it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [session?.id]);
    useStudyActivity('speaking',session?.id||null,!busy);
    const question = session ? currentQuestion(session) : null;
    const summary = session ? sessionSummary(session) : null;
    const index = session ? session.learning.questions.findIndex(q => q.id === question?.id) : 0;
    const attempts = session?.learning.attempts.filter(a => session.isCompleted || session.speakingType === 'roleplay' || a.questionId === question?.id) || [];
    const chat = useSpeakingChatViewport(!!session, `${session?.id}:${question?.id}`, `${session?.isCompleted}:` + attempts.map(a => `${a.id}:${a.replyStatus}:${a.feedbackStatus}:${a.reply?.length || 0}`).join('|'));
    const title = session?.scenario?.title || session?.opinionQuestion?.topic || session?.topic;
    return <div className="sp-coach-shell">
    {!session&&narrow&&historyOpen&&<button data-intent="ghost" className="sp-history-scrim" aria-label="Đóng bảng lịch sử" onClick={()=>setHistoryOpen(false)}/>}
    {!session&&<aside ref={historyRef} className={`sp-coach-sidebar ${historyOpen?'is-open':''}`} role={narrow&&historyOpen?'dialog':undefined} aria-modal={narrow&&historyOpen?true:undefined} aria-label="Lịch sử Speaking" inert={narrow&&!historyOpen}>
      <button data-intent="ghost" className="sp-close-history" aria-label="Close history" title="Đóng lịch sử" onClick={()=>setHistoryOpen(false)}><X size={20}/></button>
      <SpeakingHistory embedded onOpen={openHistory} onArchive={()=>leave('/speaking/history')} onDeleted={id=>{if(current.current?.id===id){cancel();select(null);setHistoryOpen(false);setError('');window.history.replaceState(null,'','/speaking/roleplay?new=1')}}}/>
    </aside>}
    <section inert={!session&&narrow&&historyOpen} ref={chat.root} className={`sp-workspace lesson-page ${session ? 'sp-chat-mode' : ''}`} aria-label="Speaking practice">
    <header className="sp-toolbar"><Link className="sp-back" aria-label={session ? 'Chọn bài luyện' : '← Speaking'} title={session ? 'Quay lại chọn bài luyện' : 'Quay lại Speaking'} href={session ? '/speaking/roleplay?new=1' : '/speaking'} onClick={e=>{e.preventDefault();if(session)void newSession();else void leave('/speaking')}}><ArrowLeft size={23}/></Link>{!session&&<button data-intent="ghost" className="sp-mobile-history" aria-label="Lịch sử Speaking" title="Lịch sử Speaking" aria-expanded={historyOpen} onClick={()=>{cancel();setHistoryOpen(true)}}><History size={21}/></button>}</header>
    {error && <div role="alert" className="sp-error">{error}<button data-intent="secondary" onClick={() => setError('')} aria-label="Đóng thông báo">×</button></div>}
    {session && (saveState === 'failed' || saveState === 'conflict') && <div className="sp-save" role="status"><span>{saveState === 'conflict' ? 'Chưa lưu: có phiên bản mới ở tab khác.' : 'Có thay đổi chưa lưu.'}</span><button data-intent="secondary" onClick={() => void persist()} disabled={saveState === 'conflict'}>Thử lưu lại</button><button data-intent="secondary" onClick={() => { void navigator.clipboard.writeText(question?.draft || attempts.at(-1)?.text || '').catch(() => setError('Không sao chép được. Bạn có thể chọn bản chữ để sao chép thủ công.')); }}>Sao chép bản chữ</button>{saveState === 'conflict' && <button data-intent="secondary" onClick={() => {
                        if (window.confirm('Mở phiên bản đã lưu mới nhất? Bản chưa lưu ở tab này sẽ được thay thế.')) {
                            try {
                                cancel();
                                select(readSpeaking(learningStorage, session.id));
                            }
                            catch {
                                setError('Không đọc được bản đã lưu. Giữ trang này để sao chép bản chữ.');
                            }
                        }
                    }}>Mở bản đã lưu</button>}</div>}
    {!session ? <section className="sp-setup"><h1>What would you like to talk about?</h1><p>Luyện tình huống, chia sẻ quan điểm hoặc mang câu hỏi của bạn vào buổi học.</p>
      <div className="sp-modes practice-mode-tabs" role="group" aria-label="Speaking mode">{(Object.keys(modeNames) as SpeakingType[]).map(t => <button data-intent="ghost" type="button" key={t} aria-label={modeNames[t]} aria-pressed={type === t} onClick={() => { cancel(); setType(t);  }}>{t==='roleplay'?<MessagesSquare size={18}/>:t==='opinions'?<MessageCircle size={18}/>:<List size={18}/>}<span>{modeNames[t]}</span></button>)}</div>
      <div className="sp-controls"><label>Thang mục tiêu<select value={mode} onChange={e => { setMode(e.target.value as RoleplayMode); setLevel(e.target.value === 'IELTS' ? 6 : 'B1'); }}><option>CEFR</option><option>IELTS</option></select></label><label>Cấp độ<select aria-label="Target level" value={level} onChange={e => setLevel(mode === 'IELTS' ? Number(e.target.value) as IELTSBand : e.target.value as CEFRLevel)}>{(mode === 'CEFR' ? ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] : [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9]).map(l => <option key={l}>{l}</option>)}</select></label></div>
      <label htmlFor="speaking-setup">{type === 'custom_qa' ? 'Nhập câu hỏi hoặc chủ đề, AI sẽ tạo bài luyện' : type === 'opinions' ? 'Chủ đề hoặc câu hỏi muốn giữ nguyên' : 'Bạn muốn luyện tình huống nào?'}</label><div className="sp-setup-prompt"><textarea id="speaking-setup" aria-label="Speaking scenario or questions" rows={3} value={setup} maxLength={12000} onChange={e => { setSetup(e.target.value);  }} placeholder={type === 'custom_qa' ? 'Ask me about travelling, or give me random questions' : type === 'opinions' ? 'Do you think learning languages is important?' : 'Ordering food at a restaurant'}/>{<button data-intent="primary" className="sp-setup-send practice-submit" aria-label="Start speaking practice" title={type==='custom_qa'?'Xem trước câu hỏi':'Bắt đầu luyện nói'} disabled={busy||settingsLoading||!setup.trim()} onClick={()=>void start()}><Send size={22}/></button>}</div>
      {<div className="sp-prompts">{(type === 'custom_qa' ? ['Ask me about travelling', 'Practise job interview questions', 'Give me questions about daily life'] : type === 'opinions' ? QUICK_PROMPTS_OPINIONS : QUICK_PROMPTS).slice(0, 3).map(p => <button data-intent="secondary" key={p} onClick={() => setSetup(p)}>{p}</button>)}</div>}
      {!settings.geminiApiKey && <p className="sp-note">Thêm Gemini key trong <Link href="/settings">Cài đặt</Link> để có AI. AI sẽ dựa vào nội dung bạn nhập để tạo bài luyện.</p>}
      {busy && <p role="status" className="sp-note">Đang chuẩn bị bài luyện…</p>}
    </section> : <section className="sp-lesson" data-save-state={saveState}>
      <div className="sp-heading"><div className="sp-chat-persona" aria-hidden="true"><MessageCircle size={23}/></div><div><p className="sp-eyebrow">{modeNames[session.speakingType]} · {session.mode} {session.targetLevel}</p><h1>{title}</h1></div></div>
      {session.scenario && <div className="sp-lesson-tools" aria-label="Thông tin buổi học">
      {session.scenario && <span className="sp-context sp-role-label"><Users size={17}/><span>{session.scenario.userRole} · {session.scenario.aiRole}</span></span>}
      {session.scenario && <SpeakingObjectives objectives={session.scenario.objectives} completed={session.completedObjectiveIds}/> }
      </div>}
      <div ref={chat.transcript} onScroll={chat.onScroll} className="sp-chat" role="log" aria-label="Conversation" aria-live="polite" tabIndex={0}>
        {session.scenario?.context && <SpeakingMessage key={`${session.id}:context`} className="sp-introduction" label="Bối cảnh" ariaLabel="Giới thiệu tình huống" text={session.scenario.context} playLabel="Nghe giới thiệu" onPlay={text => void play(text)}/>}
        {session.speakingType !== 'roleplay' && <SpeakingMessage key={`${session.id}:${question!.id}`} className="sp-current-question" label={`AI · Câu ${index + 1}`} text={question!.text} playLabel="Nghe câu hỏi" onPlay={text => void play(text)}/>}
        {session.speakingType === 'roleplay' && session.messages.filter(m => m.role === 'ai' && !m.id.startsWith('reply:')).map(m => <SpeakingMessage key={`${session.id}:${m.id}`} label={session.scenario?.aiRole || 'AI'} text={m.content.replace(/\*+/g, '')} playLabel="Nghe lại" onPlay={text => void play(text)}/>)}
        {attempts.map((a, i) => <SpeakingChatTurn key={`${session.id}:${a.id}`} attempt={a} index={i} session={session} busy={busy} onPlay={text => void play(text)} onAssess={() => void assess(a)} onRetry={() => void reply(a)} onReview={() => update(s => ({ ...s, learning: { ...s.learning, questions: s.learning.questions.map(q => q.id === a.questionId ? { ...q, status: q.status === 'review' ? 'answered' : 'review' } : q) } }))}/>)}
        {session.isCompleted && <article className="sp-bubble sp-final-coach" aria-label="AI tổng kết buổi học"><small className="sp-speaker">AI · Góp ý cuối buổi</small><h2>Cùng nhìn lại buổi luyện nhé</h2><p>{summary!.attempts} lượt trả lời{session.scenario ? ` · ${completedObjectives(session.scenario.objectives,session.completedObjectiveIds).length}/${session.scenario.objectives.length} mục tiêu` : ''}.</p><SpeakingSummary session={session} onAssess={a=>void assess(a).then(summarizeSession)} onRetryAll={()=>void gradeAll()} recapPending={recapPending} recapError={recapError} onRetryRecap={()=>void summarizeSession()}/><div className="sp-actions"><button data-intent="secondary" onClick={() => update(s => ({ ...s, isCompleted: false, completedAt:undefined, completionReason:'continued',learning:{...s.learning,recap:undefined} }))}>Tiếp tục buổi này</button><button data-intent="secondary" onClick={() => void review()}>Tạo buổi ôn câu đã chọn</button></div></article>}
      </div>
      {!session.isCompleted && <div className="sp-composer">
        {showHints && <div id="speaking-hints" className="sp-hints" aria-label="Ba cách trả lời gợi ý"><div className="sp-hint-toolbar"><button data-intent="ghost" aria-label="Đổi gợi ý" title="Đổi gợi ý" disabled={hintBusy} onClick={() => void hints()}><RefreshCw size={17}/></button></div><ol>{speakingHints(session).map((s,i)=><li key={i}><span className="sp-hint-number">{i+1}</span><button data-intent="secondary" className="sp-hint-answer" aria-label={`Dùng gợi ý ${i+1}: ${s}`} onClick={()=>{captureStop();update(v=>({...v,learning:{...v.learning,hintLevel:3,questions:v.learning.questions.map(q=>q.id===v.learning.currentQuestionId?{...q,draft:s,draftSource:'typed',draftOriginal:s,hintLevel:3}:q)}}));setShowHints(false);answerRef.current?.focus()}}>{s}</button><button data-intent="secondary" className="sp-hint-listen" aria-label={`Nghe gợi ý ${i+1}`} title={`Nghe gợi ý ${i+1}`} onClick={()=>void play(s)}><PlaybackIcon text={s} size={16}/></button></li>)}</ol></div>}
        <label className="sp-answer-label" htmlFor="speaking-answer">Tin nhắn của bạn</label><div className="sp-answer-box"><button data-intent="ghost" className="sp-hint-toggle" aria-label={showHints ? 'Ẩn gợi ý' : 'Mở gợi ý'} title={showHints ? 'Ẩn gợi ý' : 'Gợi ý trả lời'} aria-expanded={showHints} aria-controls="speaking-hints" aria-pressed={showHints} disabled={hintBusy} onClick={toggleHints}>{showHints ? <X size={18}/> : <Lightbulb size={18}/>}</button><textarea ref={answerRef} onMouseUp={e => { if (capture.listening)
                capture.reanchor(e.currentTarget.value, e.currentTarget.selectionStart, e.currentTarget.selectionEnd); }} onKeyUp={e => { if (capture.listening && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key))
                capture.reanchor(e.currentTarget.value, e.currentTarget.selectionStart, e.currentTarget.selectionEnd); }} id="speaking-answer" aria-label="Your speaking response" value={question!.draft} maxLength={12000} rows={2} placeholder="Nhắn hoặc nói câu trả lời…" onChange={e => {
                    captureStop();
                    editDraft(s => ({ ...s, learning: { ...s.learning, questions: s.learning.questions.map(q => q.id === question!.id ? { ...q, draft: e.target.value, draftSource: q.draftSource || 'typed', draftOriginal: q.draftSource === 'speech' ? q.draftOriginal : e.target.value } : q) } }));
                    if (source === 'typed')
                        original.current = e.target.value;
                }} onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        void submit();
                    }
                }}/></div>
        {hintBusy && <span className="sp-hint-loading" role="status">Đang lấy gợi ý…</span>}
        <CaptureStatus {...capture} className="sp-capture-status"/>
        <div className="sp-composer-tools"><CaptureReview audio={capture.audio} report={capture.report} rawText={capture.rawText} text={question!.draft} phase={capture.phase} processing={capture.processing} setProcessing={capture.setProcessing}/></div><div className="sp-send-actions"><button data-intent="secondary" className="record-control" data-recording={capture.listening} aria-label={capture.listening ? 'Dừng mic' : 'Nói bằng mic'} title={capture.listening ? 'Dừng mic' : 'Nói bằng mic'} disabled={!capture.supported || busy || capture.phase === 'preparing' || capture.finalizing} aria-pressed={capture.listening} onClick={() => {
                    stopAudio();
                    if (capture.listening)
                        void capture.finish(true);
                    else
                        void capture.start(question!.draft, answerRef.current?.selectionStart ?? question!.draft.length, answerRef.current?.selectionEnd ?? question!.draft.length);
                }}>{capture.listening ? <Square size={20}/> : <Mic size={20}/>}</button><button data-intent={busy?"warning":"primary"} className="sp-primary" aria-label={busy?"Hủy phản hồi":"Send response"} title={busy?"Hủy phản hồi":"Gửi câu trả lời"} disabled={!busy&&((!question!.draft.trim()&&!capture.active)||capture.phase==='preparing'||saveState==='conflict')} onClick={()=>busy?cancel():void submit()}>{busy?<Square size={19}/>:<Send size={19}/>}<span>{busy?'Hủy phản hồi':'Gửi'}</span></button></div>
        {settings.roleplay?.autoSubmit && <div className="sp-note"><Switch label="Tự gửi sau khi trình duyệt chốt lời nói trong buổi này" checked={autoSend} onCheckedChange={setAutoSend}>Tự gửi khi trình duyệt kết thúc lượt nói</Switch></div>}
      </div>}

    </section>}
  </section></div>;
}
