'use client';
import { useState, useEffect } from 'react';
import { loadIpaScores, saveIpaAttempt, type IPAScore } from '@/lib/ipa-progress';
export type { IPAScore } from '@/lib/ipa-progress';
export function useIPAScores() {
    const [scores, setScores] = useState<Record<string, IPAScore>>({}), [isLoaded, setIsLoaded] = useState(false);
    useEffect(() => {
        let alive = true;
        const load = () => { void loadIpaScores().then(value => { if (alive) { setScores(value); setIsLoaded(true); } }).catch(() => { if (alive) setIsLoaded(true); }); };
        load(); window.addEventListener('cloud-local-change', load); window.addEventListener('cloud-remote-change', load); window.addEventListener('storage', load);
        return () => { alive = false; window.removeEventListener('cloud-local-change', load); window.removeEventListener('cloud-remote-change', load); window.removeEventListener('storage', load); };
    }, []);
    return { scores, isLoaded, saveAttempt: saveIpaAttempt, getScore: (id: string) => scores[id] || null };
}
