import {deleteSpeakingAudio} from './speakingAudioStorage';
import { learningStorage, flushLearningStorage } from '@/lib/cloud/storage';
import { speakingHistoryRow, type SpeakingHistoryRow } from '@/lib/speaking-history';
import { assertSpeakingSession, restoreSpeaking, type SpeakingSession } from '@/lib/speaking-learning';
import { STORAGE_KEY, HISTORY_KEY, type HistoryItem } from '@/components/roleplay/utils';
export class SpeakingStorageError extends Error {
    constructor(public code: 'conflict' | 'corrupt' | 'write' | 'unsupported') { super(`Speaking storage: ${code}`); }
}
export function readSpeaking(storage: Storage, id?: string): SpeakingSession | null {
    try {
        const text = storage.getItem(id ? `${STORAGE_KEY}_${id}` : STORAGE_KEY);
        const session=text?restoreSpeaking(JSON.parse(text)):null;
        return session && !storage.getItem(speakingDeletionKey(session.id)) ? session : null;
    }
    catch {
        throw new SpeakingStorageError('corrupt');
    }
}
export function readSpeakingHistory(storage: Storage): HistoryItem[] {
    try {
        const text = storage.getItem(HISTORY_KEY);
        const rows: unknown = text ? JSON.parse(text) : [];
        if (!Array.isArray(rows) || !rows.every(row => row && typeof row.id === 'string' && typeof row.title === 'string' && typeof row.topic === 'string' && typeof row.messageCount === 'number'))
            throw new Error();
        return rows;
    }
    catch {
        throw new SpeakingStorageError('corrupt');
    }
}
/** Called inside one origin-wide Web Lock. Snapshot rollback is best effort; never report saved after failure. */
export function writeSpeaking(storage: Storage, session: SpeakingSession): SpeakingSession {
    assertSpeakingSession(session);
    if(storage.getItem(speakingDeletionKey(session.id)))throw new SpeakingStorageError('conflict');
    const key = `${STORAGE_KEY}_${session.id}`;
    let current: SpeakingSession | null;
    let history: HistoryItem[];
    try {
        current = readSpeaking(storage, session.id);
        if (!current) {
            const active = readSpeaking(storage);
            if (active?.id === session.id)
                current = active;
        }
        const rawHistory = storage.getItem(HISTORY_KEY);
        history = rawHistory ? JSON.parse(rawHistory) : [];
        if (!Array.isArray(history) || !history.every(row => row && typeof row.id === 'string'))
            throw new Error();
    }
    catch {
        throw new SpeakingStorageError('corrupt');
    }
    if (current && (current.revision !== session.revision || current.updatedAt > session.updatedAt))
        throw new SpeakingStorageError('conflict');
    const next = { ...session, revision: session.revision + 1, updatedAt: Math.max(Date.now(), session.updatedAt + 1) };
    const item: HistoryItem = { id: next.id, title: next.scenario?.title || next.opinionQuestion?.topic || next.topic || 'Speaking practice', topic: next.topic,
        speakingType: next.speakingType, mode: next.mode, level: next.targetLevel, createdAt: next.createdAt, messageCount: next.messages.length,
        score: next.finalScore, isCompleted: next.isCompleted };
    const entries: [
        string,
        string
    ][] = [[key, JSON.stringify(next)], [STORAGE_KEY, JSON.stringify(next)],
        [HISTORY_KEY, JSON.stringify([item, ...history.filter(h => h.id !== next.id)])]];
    const originals = entries.map(([k]) => storage.getItem(k));
    try {
        for (const [k, v] of entries)
            storage.setItem(k, v);
    }
    catch {
        for (let i = entries.length - 1; i >= 0; i--) {
            try {
                if (originals[i] === null)
                    storage.removeItem(entries[i][0]);
                else
                    storage.setItem(entries[i][0], originals[i]!);
            }
            catch { /* surface failure; do not claim rollback succeeded */ }
        }
        throw new SpeakingStorageError('write');
    }
    return next;
}
export async function saveSpeaking(session: SpeakingSession): Promise<SpeakingSession> {
 const write=async()=>{const result=writeSpeaking(learningStorage,session);await flushLearningStorage();return result};
 return typeof navigator!=='undefined'&&navigator.locks?navigator.locks.request('coachmyenglish-speaking-write',write):write();
}
/** Explicit history selection changes the active snapshot, preserving the record's original schema bytes. */
export async function activateSpeaking(id: string): Promise<SpeakingSession> {
    const activate = async () => {
        const session = readSpeaking(learningStorage, id);
        if (!session)
            throw new SpeakingStorageError('corrupt');
        if(learningStorage.getItem(speakingDeletionKey(id)))throw new SpeakingStorageError('conflict');
        const raw = learningStorage.getItem(`${STORAGE_KEY}_${id}`)!;
        try {
            learningStorage.setItem(STORAGE_KEY, raw);
        }
        catch {
            throw new SpeakingStorageError('write');
        }
        await flushLearningStorage();
        return session;
    };
    return typeof navigator!=='undefined'&&navigator.locks?navigator.locks.request('coachmyenglish-speaking-write',activate):activate();
}

/** Read-only archive, including unindexed backups and active-only legacy records. One corrupt record cannot hide the others. */
export function readSpeakingArchive(storage: Storage): { rows: SpeakingHistoryRow[]; warnings: number } {
    const records = new Map<string, SpeakingHistoryRow>();
    let warnings = 0;
    try {
        for (const h of readSpeakingHistory(storage).filter(h=>!storage.getItem(speakingDeletionKey(h.id)))) records.set(h.id, { ...h, updatedAt: h.createdAt || 0, answered: null, total: null, percent: null, attempts: 0, review: 0, readable: false });
    } catch { warnings++; }
    const keys: string[] = [];
    for (let i=0;i<storage.length;i++) { const k=storage.key(i); if(k && (k === STORAGE_KEY || k.startsWith(`${STORAGE_KEY}_`))) keys.push(k); }
    for (const key of keys) {
        try {
            const raw = storage.getItem(key);
            if (!raw) continue;
            const s = restoreSpeaking(JSON.parse(raw));
            if(storage.getItem(speakingDeletionKey(s.id)))continue;
            // Prefer canonical per-id records over an older active snapshot.
            const previous = records.get(s.id);
            if (!previous?.readable || s.updatedAt >= previous.updatedAt) records.set(s.id, speakingHistoryRow(s));
        } catch { warnings++; }
    }
    return { rows: [...records.values()], warnings };
}

/** Minimal tombstones prevent a stale open tab from resurrecting an explicitly deleted session. */
export const speakingDeletionKey=(id:string)=>`speaking_deleted_${id}`;
export function deleteSpeakingRecord(storage:Storage,id:string) {
    if(!id||id.length>300)throw new SpeakingStorageError('corrupt');
    const history=readSpeakingHistory(storage),key=`${STORAGE_KEY}_${id}`;
    const active=storage.getItem(STORAGE_KEY);
    let matches=false;
    try{matches=!!active&&JSON.parse(active).id===id}catch{ /* preserve an unrelated corrupt active record */ }
    const changes:[string,string|null][]=[[speakingDeletionKey(id),String(Date.now())],[key,null],[HISTORY_KEY,JSON.stringify(history.filter(h=>h.id!==id))],...(matches?[[STORAGE_KEY,null] as [string,null]]:[])];
    const originals=changes.map(([k])=>storage.getItem(k));
    try{for(const [k,value] of changes){if(value===null)storage.removeItem(k);else storage.setItem(k,value)}}catch{for(let i=changes.length-1;i>=0;i--){try{if(originals[i]===null)storage.removeItem(changes[i][0]);else storage.setItem(changes[i][0],originals[i]!)}catch{}}throw new SpeakingStorageError('write')}
}
export async function deleteSpeaking(id:string) {
 const work=async()=>{deleteSpeakingRecord(learningStorage,id);await flushLearningStorage();await deleteSpeakingAudio(id)};
 return typeof navigator!=='undefined'&&navigator.locks?navigator.locks.request('coachmyenglish-speaking-write',work):work();
}
