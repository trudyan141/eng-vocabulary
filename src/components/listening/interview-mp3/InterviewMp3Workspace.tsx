'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { EDGE_VOICES } from '@/lib/edge-voices';
import type { Voice } from '@/types';
import { embedId3Lyrics } from '@/lib/mp3-lyrics';
import { generateInterviewMp3, generateMp3 } from '@/services/tts/edge';
import LocalAudioPlaylist from './LocalAudioPlaylist';
import './interview-mp3.css';

const MAX_TEXT_LENGTH = 12000;

function fileStem(question: string) {
  const slug = question.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 64);
  return slug || 'interview-practice';
}

export default function InterviewMp3Workspace() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [questionVoice, setQuestionVoice] = useState('en-US-EmmaNeural');
  const [answerVoice, setAnswerVoice] = useState('en-US-AndrewNeural');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [downloadName, setDownloadName] = useState('');
  const [downloadBusy, setDownloadBusy] = useState(false);
  const [downloadFeedback, setDownloadFeedback] = useState('');
  const [downloadFailed, setDownloadFailed] = useState(false);
  const generatedBlob = useRef<Blob | null>(null);
  const activeAudio = useRef<HTMLAudioElement | null>(null);
  const audioElement = useRef<HTMLAudioElement | null>(null);
  const controller = useRef<AbortController | null>(null);
  const currentUrl = useRef('');
  useEffect(() => () => {
    controller.current?.abort();
    activeAudio.current?.pause();
    if (currentUrl.current) URL.revokeObjectURL(currentUrl.current);
  }, []);
  const playAudio = useCallback((audio: HTMLAudioElement) => {
    if (activeAudio.current && activeAudio.current !== audio) activeAudio.current.pause();
    activeAudio.current = audio;
    window.dispatchEvent(new CustomEvent('learning-stop-audio', { detail: { source: audio } }));
  }, []);
  const clearAudio = () => {
    audioElement.current?.pause();
    if (currentUrl.current) URL.revokeObjectURL(currentUrl.current);
    currentUrl.current = '';
    generatedBlob.current = null;
    setAudioUrl('');
    setDownloadName('');
    setDownloadBusy(false);
    setDownloadFeedback('');
    setDownloadFailed(false);
  };
  const invalidate = () => {
    controller.current?.abort();
    controller.current = null;
    setBusy(false);
    setError('');
    clearAudio();
  };
  const create = async () => {
    if (!question.trim() || !answer.trim() || question.length > MAX_TEXT_LENGTH || answer.length > MAX_TEXT_LENGTH || busy) return;
    invalidate();
    const request = new AbortController();
    controller.current = request;
    setBusy(true);
    try {
      const synthesized = await generateInterviewMp3(question, questionVoice, answer, answerVoice, request.signal);
      if (request.signal.aborted) return;
      const blob = await embedId3Lyrics(synthesized, `${question}\n\n${answer}`);
      if (request.signal.aborted) return;
      generatedBlob.current = blob;
      currentUrl.current = URL.createObjectURL(blob);
      setAudioUrl(currentUrl.current);
      const filename = `${fileStem(question)}-interview.mp3`;
      setDownloadName(filename);
    } catch (cause) {
      if (!request.signal.aborted) setError(cause instanceof Error ? cause.message : 'Chưa tạo được MP3. Thử lại.');
    } finally {
      if (controller.current === request) {
        controller.current = null;
        setBusy(false);
      }
    }
  };
  const downloadGenerated = async () => {
    const blob = generatedBlob.current;
    if (!blob || !currentUrl.current || !downloadName || downloadBusy) return;

    const anchor = document.createElement('a');
    anchor.href = currentUrl.current;
    anchor.download = downloadName;
    anchor.click();

    setDownloadBusy(true);
    setDownloadFeedback('Đang lưu thêm bản MP3 vào project…');
    setDownloadFailed(false);
    try {
      const response = await fetch('/api/listening/interview-mp3/save', {
        method: 'POST',
        headers: { 'Content-Type': 'audio/mpeg', 'X-Interview-Mp3-Filename': downloadName },
        body: blob,
      });
      if (!response.ok) throw new Error('Save failed');
      const result = await response.json() as { path?: string };
      if (!result.path) throw new Error('Save location missing');
      setDownloadFeedback(`Đã lưu bản project: ${result.path}`);
    } catch {
      setDownloadFeedback('File vẫn được tải xuống máy, nhưng chưa lưu được bản trong project. Chạy app local rồi thử lại.');
      setDownloadFailed(true);
    } finally {
      setDownloadBusy(false);
    }
  };
  const voices = [...EDGE_VOICES].sort((a, b) => a.name.localeCompare(b.name));

  return <main className="interview-mp3-page page-enter">
    <div className="interview-mp3-back"><Link href="/listening" className="inline-flex min-h-11 items-center gap-2 rounded-lg text-secondary focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-4"><ArrowLeft size={18} aria-hidden="true"/> Nghe</Link></div>
    <PageHeader title="Interview MP3" description="Tạo một file MP3 gồm câu hỏi và câu trả lời." />
    <p className="interview-mp3-engine">Giọng Edge Neural</p>
    <div className="interview-mp3-fields">
      <ClipComposer kind="question" text={question} onTextChange={value => { invalidate(); setQuestion(value); }} placeholder="Tell me about yourself" voiceLabel="Giọng đọc câu hỏi" voice={questionVoice} onVoiceChange={value => { invalidate(); setQuestionVoice(value); }} voices={voices} onAudioPlay={playAudio} />
      <ClipComposer kind="answer" text={answer} onTextChange={value => { invalidate(); setAnswer(value); }} placeholder="Add your interview answer" voiceLabel="Giọng đọc câu trả lời" voice={answerVoice} onVoiceChange={value => { invalidate(); setAnswerVoice(value); }} voices={voices} onAudioPlay={playAudio} />
    </div>
    <div className="interview-mp3-output">
      {error ? <p className="interview-mp3-error" role="alert">{error}</p> : null}
      <Button type="button" className="interview-mp3-generate" onClick={() => void create()} disabled={!question.trim() || !answer.trim() || question.length > MAX_TEXT_LENGTH || answer.length > MAX_TEXT_LENGTH || busy} loading={busy}>
        {busy ? 'Đang tạo MP3…' : 'Tạo MP3'}
      </Button>
      {audioUrl ? <div className="interview-mp3-result">
        <audio ref={audioElement} controls preload="metadata" src={audioUrl} aria-label="Nghe thử câu hỏi và câu trả lời" onPlay={event => playAudio(event.currentTarget)} />
        <p className="interview-mp3-script-status" role="status"><FileText size={16} aria-hidden="true"/> Script Question + Answer đã nhúng vào MP3.</p>
        <button type="button" className="interview-mp3-download" onClick={() => void downloadGenerated()} disabled={downloadBusy}>
          {downloadBusy ? 'Đang lưu MP3…' : 'Tải MP3'}
        </button>
        {downloadFeedback ? <p className={`interview-mp3-download-feedback${downloadFailed ? ' is-error' : ''}`} role="status" aria-live="polite">{downloadFeedback}</p> : null}
      </div> : null}
    </div>
    <div className="interview-mp3-playlist"><LocalAudioPlaylist onAudioPlay={playAudio} /></div>
  </main>;
}

function ClipComposer({ kind, text, onTextChange, placeholder, voiceLabel, voice, onVoiceChange, voices, onAudioPlay }: {
  kind: 'question' | 'answer';
  text: string;
  onTextChange: (value: string) => void;
  placeholder: string;
  voiceLabel: string;
  voice: string;
  onVoiceChange: (value: string) => void;
  voices: Voice[];
  onAudioPlay: (audio: HTMLAudioElement) => void;
}) {
  const label = kind === 'question' ? 'Question' : 'Answer';
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewBusy, setPreviewBusy] = useState(false);
  const [previewError, setPreviewError] = useState('');
  const previewAudio = useRef<HTMLAudioElement | null>(null);
  const previewController = useRef<AbortController | null>(null);
  const currentPreviewUrl = useRef('');

  const clearPreview = () => {
    previewController.current?.abort();
    previewController.current = null;
    previewAudio.current?.pause();
    if (currentPreviewUrl.current) URL.revokeObjectURL(currentPreviewUrl.current);
    currentPreviewUrl.current = '';
    setPreviewUrl('');
    setPreviewBusy(false);
    setPreviewError('');
  };

  useEffect(() => () => {
    previewController.current?.abort();
    previewAudio.current?.pause();
    if (currentPreviewUrl.current) URL.revokeObjectURL(currentPreviewUrl.current);
  }, []);

  useEffect(() => {
    if (!previewUrl || !previewAudio.current) return;
    onAudioPlay(previewAudio.current);
    void previewAudio.current.play().catch(() => setPreviewError('Không phát được giọng thử trên trình duyệt.'));
  }, [previewUrl, onAudioPlay]);

  const listenToVoice = async () => {
    if (!text.trim() || text.length > MAX_TEXT_LENGTH || previewBusy) return;
    clearPreview();
    const request = new AbortController();
    previewController.current = request;
    setPreviewBusy(true);
    try {
      const blob = await generateMp3(text, voice, request.signal);
      if (request.signal.aborted) return;
      currentPreviewUrl.current = URL.createObjectURL(blob);
      setPreviewUrl(currentPreviewUrl.current);
    } catch (cause) {
      if (!request.signal.aborted) setPreviewError(cause instanceof Error ? cause.message : 'Chưa nghe thử được giọng này.');
    } finally {
      if (previewController.current === request) {
        previewController.current = null;
        setPreviewBusy(false);
      }
    }
  };

  const updateText = (value: string) => { clearPreview(); onTextChange(value); };
  const updateVoice = (value: string) => { clearPreview(); onVoiceChange(value); };

  return <Card className="interview-mp3-card">
    <CardHeader><CardTitle>{label}</CardTitle></CardHeader>
    <CardContent>
      <div className="interview-mp3-clip-form">
        <label className="club-form-row">
          Nội dung
          {kind === 'answer'
            ? <textarea value={text} onChange={event => updateText(event.target.value)} placeholder={placeholder} maxLength={MAX_TEXT_LENGTH} rows={8} />
            : <input value={text} onChange={event => updateText(event.target.value)} placeholder={placeholder} maxLength={MAX_TEXT_LENGTH} />}
        </label>
        <div className="interview-mp3-voice-row">
          <label className="club-form-row">
            {voiceLabel}
            <select value={voice} onChange={event => updateVoice(event.target.value)}>
              {voices.map(item => <option key={item.id} value={item.id}>{item.name} · {item.language}</option>)}
            </select>
          </label>
          <Button type="button" variant="secondary" className="interview-mp3-voice-preview" onClick={() => void listenToVoice()} disabled={!text.trim() || text.length > MAX_TEXT_LENGTH || previewBusy} loading={previewBusy}>
            {previewBusy ? 'Đang tạo giọng thử…' : 'Nghe thử giọng'}
          </Button>
        </div>
        {previewUrl ? <audio ref={previewAudio} className="interview-mp3-voice-audio" controls preload="metadata" src={previewUrl} aria-label={`Nghe thử giọng ${label}`} onPlay={event => onAudioPlay(event.currentTarget)} /> : null}
        {previewError ? <p className="interview-mp3-error" role="alert">{previewError}</p> : null}
      </div>
    </CardContent>
  </Card>;
}
