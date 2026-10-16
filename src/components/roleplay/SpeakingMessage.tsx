'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Languages, Loader2 } from 'lucide-react';
import IconAction from '@/components/ui/IconAction';
import { PlaybackIcon } from '@/components/ui/AudioPlaybackStatus';
import { translateToVietnamese } from '@/services/translation';

/** One chat surface for all three Speaking modes, including learner messages. */
export default function SpeakingMessage({ text, label, user = false, className = '', ariaLabel, playLabel, onPlay }: {
    text: string;
    label: string;
    user?: boolean;
    className?: string;
    ariaLabel?: string;
    playLabel: string;
    onPlay: (text: string) => void;
}) {
    const id = useId();
    const [translation, setTranslation] = useState('');
    const [visible, setVisible] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const pending = useRef<AbortController | null>(null);
    useEffect(() => {
        const cancel = () => {
            pending.current?.abort();
            pending.current = null;
            setLoading(false);
        };
        const key = (event: KeyboardEvent) => { if (event.key === 'Escape') cancel(); };
        const hidden = () => { if (document.hidden) cancel(); };
        window.addEventListener('keydown', key);
        document.addEventListener('visibilitychange', hidden);
        return () => {
            pending.current?.abort();
            window.removeEventListener('keydown', key);
            document.removeEventListener('visibilitychange', hidden);
        };
    }, [text]);
    const toggleTranslation = async () => {
        if (pending.current) return;
        if (translation) { setVisible(v => !v); return; }
        const controller = new AbortController();
        pending.current = controller;
        setLoading(true);
        setError('');
        try {
            const result = await translateToVietnamese(text, controller.signal);
            if (!controller.signal.aborted) { setTranslation(result); setVisible(true); }
        } catch (e) {
            if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Chưa dịch được. Bấm dịch để thử lại.');
        } finally {
            if (pending.current === controller) { pending.current = null; setLoading(false); }
        }
    };
    return <article className={`${user ? 'sp-user' : 'sp-bubble'} sp-message ${className}`} aria-label={ariaLabel}>
        <small className="sp-speaker">{label}</small>
        <p>{text}</p>
        {visible && <p id={id} className="sp-message-translation" lang="vi">{translation}</p>}
        {error && <p className="sp-message-error" role="alert">{error}</p>}
        <div className="sp-message-actions">
            <IconAction label={playLabel} tone="audio" onClick={() => onPlay(text)}><PlaybackIcon text={text} size={19}/></IconAction>
            <IconAction tone="translation" label={visible ? 'Ẩn bản dịch' : 'Dịch sang tiếng Việt'} aria-expanded={visible} aria-controls={visible ? id : undefined} aria-busy={loading} disabled={loading} onClick={() => void toggleTranslation()}>{loading ? <Loader2 size={17} className="audio-loading" aria-hidden="true"/> : <Languages size={19} aria-hidden="true"/>}</IconAction>
        </div>
    </article>;
}
