'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { SpeakingQuestion, SpeakingSession } from '@/lib/speaking-learning';
import { saveSpeaking, SpeakingStorageError } from '@/services/speakingStorage';
/** Coalesce committed changes and serialize saves. Revision always follows the last successful write. */
export function useSpeakingSession() {
    const [session, setSession] = useState<SpeakingSession | null>(null);
    const current = useRef<SpeakingSession | null>(null);
    // Draft edits are visible in memory but excluded from unrelated metadata saves.
    const draftBases = useRef(new Map<string, Pick<SpeakingQuestion, 'draft' | 'draftOriginal' | 'draftSource'>>());
    const generation = useRef(0), saved = useRef(0), task = useRef<Promise<boolean> | null>(null);
    const [saveState, setSaveState] = useState<'saved' | 'saving' | 'unsaved' | 'failed' | 'conflict'>('saved');
    const stateRef = useRef(saveState);
    const mark = useCallback((value: typeof saveState) => { stateRef.current = value; setSaveState(value); }, []);
    const select = useCallback((value: SpeakingSession | null) => { draftBases.current.clear(); current.current = value; generation.current = 0; saved.current = 0; setSession(value); mark('saved'); }, [mark]);
    const editDraft = useCallback((change: (s: SpeakingSession) => SpeakingSession) => {
        const previous = current.current;
        if (!previous) return;
        const next = change(previous);
        for (const question of previous.learning.questions) {
            const edited = next.learning.questions.find(q => q.id === question.id);
            if (edited && edited !== question && !draftBases.current.has(question.id)) {
                draftBases.current.set(question.id, { draft: question.draft, draftOriginal: question.draftOriginal, draftSource: question.draftSource });
            }
        }
        current.current = next;
        setSession(next);
    }, []);
    const acceptDraft = useCallback((questionId: string) => { draftBases.current.delete(questionId); }, []);
    const update = useCallback((change: (s: SpeakingSession) => SpeakingSession) => {
        if (!current.current)
            return;
        const next = change(current.current);
        if (next === current.current)
            return;
        current.current = next;
        generation.current++;
        setSession(next);
        if (stateRef.current !== 'conflict')
            mark('unsaved');
    }, [mark]);
    const persist = useCallback((): Promise<boolean> => {
        if (task.current)
            return task.current;
        if (stateRef.current === 'conflict')
            return Promise.resolve(false);
        const work = async () => {
            while (current.current && saved.current !== generation.current) {
                const snapshot = current.current, version = generation.current;
                mark('saving');
                try {
                    const submitted = { ...snapshot, learning: { ...snapshot.learning, questions: snapshot.learning.questions.map(q => ({ ...q, ...draftBases.current.get(q.id) })) } };
                    const stored = await saveSpeaking(submitted);
                    if (current.current?.id !== snapshot.id)
                        return false;
                    current.current = { ...current.current, revision: stored.revision, updatedAt: stored.updatedAt };
                    setSession(current.current);
                    saved.current = version;
                }
                catch (e) {
                    mark(e instanceof SpeakingStorageError && e.code === 'conflict' ? 'conflict' : 'failed');
                    return false;
                }
            }
            mark('saved');
            return true;
        };
        task.current = work().finally(() => { task.current = null; });
        return task.current;
    }, [mark]);
    useEffect(() => {
        if (!session || saved.current === generation.current || stateRef.current === 'conflict')
            return;
        const timer = setTimeout(() => { void persist(); }, 500);
        return () => clearTimeout(timer);
    }, [session, persist]);
    useEffect(() => {
        const unload = (event: BeforeUnloadEvent) => { if (saved.current !== generation.current) {
            event.preventDefault();
            event.returnValue = '';
        } };
        window.addEventListener('beforeunload', unload);
        return () => { window.removeEventListener('beforeunload', unload); void persist(); };
    }, [persist]);
    return { session, current, select, update, editDraft, acceptDraft, persist, saveState };
}
