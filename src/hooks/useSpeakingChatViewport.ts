'use client';
import { useEffect, useRef } from 'react';
/** Keep only the message list scrollable. Visual viewport follows the mobile keyboard. */
export function useSpeakingChatViewport(active: boolean, context: string, messageVersion: string) {
    const root = useRef<HTMLElement | null>(null), transcript = useRef<HTMLDivElement | null>(null);
    const following = useRef(true);
    useEffect(() => {
        if (!active)
            return;
        const fit = () => {
            if (!root.current)
                return;
            const viewport = window.visualViewport;
            const top = Math.max(0, root.current.getBoundingClientRect().top - (viewport?.offsetTop || 0));
            root.current.style.setProperty('--sp-chat-height', `${Math.max(260, (viewport?.height || innerHeight) - top - 8)}px`);
        };
        fit();
        window.addEventListener('resize', fit);
        window.visualViewport?.addEventListener('resize', fit);
        window.visualViewport?.addEventListener('scroll', fit);
        return () => { window.removeEventListener('resize', fit); window.visualViewport?.removeEventListener('resize', fit); window.visualViewport?.removeEventListener('scroll', fit); };
    }, [active]);
    useEffect(() => {
        following.current = true;
        const element = transcript.current;
        if (element)
            element.scrollTop = element.scrollHeight;
    }, [context]);
    useEffect(() => {
        const element = transcript.current;
        if (element && following.current)
            element.scrollTop = element.scrollHeight;
    }, [messageVersion]);
    const onScroll = () => { const element = transcript.current; if (element)
        following.current = element.scrollHeight - element.scrollTop - element.clientHeight < 100; };
    return { root, transcript, onScroll };
}
