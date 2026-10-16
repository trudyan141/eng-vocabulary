'use client';
import { useEffect, useRef, useState, useCallback, useSyncExternalStore } from 'react';
import type { SpeechRecognition } from '@/components/roleplay/utils';
import { recordingStartCue, recordingStopCue } from '@/services/recordingFeedback';
import { insertDictation } from '@/lib/speaking-dictation';
export function useSpeakingCapture(onText: (text: string, original: string, caret: number) => void) {
    const supported = useSyncExternalStore(() => () => { }, () => !!(window.SpeechRecognition || window.webkitSpeechRecognition), () => false);
    const [listening, setListening] = useState(false), [status, setStatus] = useState('');
    const recognition = useRef<SpeechRecognition | null>(null), run = useRef(0), callback = useRef(onText);
    const anchor = useRef({ base: '', start: 0, end: 0, consumed: '' }), heard = useRef('');
    useEffect(() => { callback.current = onText; }, [onText]);
    const stop = useCallback((announce=false) => { const wasActive=recognition.current!==null;run.current++; const r = recognition.current; recognition.current = null; if (r) {
        r.onresult = null;
        r.onend = null;
        r.onerror = null;
        r.onstart = null;
        try {
            r.abort();
        }
        catch { }
    } setListening(false);if(announce&&wasActive)recordingStopCue(); }, []);
    useEffect(() => stop, [stop]);
    const reanchor = (base: string, start: number, end: number) => { anchor.current = { base, start, end, consumed: heard.current }; };
    const start = async (base: string, selectionStart = base.length, selectionEnd = selectionStart) => {
        stop();
        heard.current = '';
        anchor.current = { base, start: selectionStart, end: selectionEnd, consumed: '' };
        const API = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!API) {
            setStatus('Trình duyệt chưa hỗ trợ nhận giọng nói. Bạn vẫn có thể nhập để luyện.');
            return;
        }
        const r = new API();
        recognition.current = r;
        const token = ++run.current;
        r.lang = 'en-US';
        r.continuous = true;
        r.interimResults = true;
        r.onresult = e => {
            if (token !== run.current)
                return;
            let words = '';
            for (let i = 0; i < e.results.length; i++)
                words += `${e.results[i][0].transcript} `;
            heard.current = words.trim();
            const a = anchor.current;
            if (a.consumed && !heard.current.startsWith(a.consumed))
                return;
            const remaining = heard.current.slice(a.consumed.length).trim();
            if (!remaining)
                return;
            const result = insertDictation(a.base, a.start, a.end, remaining);
            callback.current(result.text, result.text, result.caret);
        };
        r.onstart = () => { if (token === run.current) {
            setListening(true);
            setStatus('');
        } };
        r.onerror = event => { if (token !== run.current)
            return; const error = (event as Event & {
            error?: string;
        }).error; stop(); setStatus(error === 'not-allowed' ? 'Chưa có quyền mic. Cho phép mic hoặc nhập câu trả lời.' : error === 'no-speech' ? 'Chưa nghe thấy lời nói. Thử lại hoặc nhập câu trả lời.' : 'Nhận giọng nói bị gián đoạn. Bản chữ đã nhận vẫn được giữ.'); };
        r.onend = () => { if (token !== run.current)
            return; stop(); setStatus(''); };
        try {
            await recordingStartCue();
            if(token!==run.current)return;
            r.start();
        }
        catch {
            stop();
            setStatus('Không mở được mic. Thử lại hoặc nhập câu trả lời.');
        }
    };
    return { supported, listening, status, start, stop, reanchor };
}
