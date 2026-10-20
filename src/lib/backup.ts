import {assertAssessment} from './speaking-assessment/validation';
import { assertReadingBackup } from './reading/schema';
import { assertReadingPreferences } from './reading/spec';
import { assertSpeakingSession } from './speaking-learning';
import type { AppSettings } from '@/types';
import { assertSkillsBackup } from './learning/schema';
import { assertDictationBackup } from './dictation/schema';

const secretField = /api.?key|token|secret|password|credential/i;

/** Backups only carry preferences. Recurse to cover future provider credentials too. */
export function withoutCredentials<T>(value: T): T {
  if (typeof Blob !== 'undefined' && value instanceof Blob) return value;
  if (Array.isArray(value)) return value.map(withoutCredentials) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).filter(([key]) => !secretField.test(key))
      .map(([key, item]) => [key, withoutCredentials(item)])) as T;
  }
  return value;
}

export function mergeBackupSettings(current: AppSettings, incoming: Partial<AppSettings>): AppSettings {
  const safe = withoutCredentials(incoming);
  return { ...current, ...safe, tts: { ...current.tts, ...safe.tts },
    roleplay: { ...current.roleplay, ...safe.roleplay } };
}

const object = (value: unknown): value is Record<string, unknown> =>
  Boolean(value && typeof value === 'object' && !Array.isArray(value));
const record = (value: unknown) => object(value) && Object.values(value).every(object);
const namedRows = (value: unknown) => Array.isArray(value) && value.every(item => object(item) && typeof item.id === 'string');

/** Validate the full document before any browser/DB writes. */
export function assertBackup(value: unknown): void {
  if (!object(value) || ![1, 2].includes(Number(value.version)) || !object(value.vocabulary) || !object(value.roleplay)) {
    throw new Error('Unsupported or invalid backup');
  }
  if(value.version===2 || value.skills!==undefined) assertSkillsBackup(value.skills);
  if(value.progress!==undefined){
    const p=value.progress;if(!object(p)||p.schemaVersion!==1||!namedRows(p.events)||!namedRows(p.drafts)||!namedRows(p.news)||!Array.isArray(p.newsSources))throw Error('Invalid app progress backup');
    if(p.recovery!==undefined&&!namedRows(p.recovery))throw Error('Invalid recovery backup');
    for(const e of p.events as unknown[]){if(!object(e)||typeof e.feature!=='string'||typeof e.resourceId!=='string'||!['active','review','answer','pronunciation','saved','lookup'].includes(String(e.type))||!Number.isFinite(e.at))throw Error('Invalid activity');if(e.type==='review'&&![0,1,2,3].includes(Number(e.rating)))throw Error('Invalid review rating');if(e.type==='active'&&(!Number.isFinite(e.start)||!Number.isFinite(e.end)||Number(e.end)<Number(e.start)||Number(e.end)-Number(e.start)>20000))throw Error('Invalid active interval')}
    for(const d of p.drafts as unknown[])if(!object(d)||typeof d.feature!=='string'||typeof d.title!=='string'||typeof d.href!=='string'||!d.href.startsWith('/')||d.href.startsWith('//')||d.href.includes('\\')||!Number.isFinite(d.updatedAt))throw Error('Invalid practice draft');
    for(const n of p.news as unknown[])if(!object(n)||typeof n.url!=='string'||!/^https?:\/\//.test(n.url)||typeof n.content!=='string'||typeof n.contentHash!=='string'||typeof n.read!=='boolean'||!Number.isFinite(n.bookmark))throw Error('Invalid news backup');
    for(const source of p.newsSources)if(!object(source)||typeof source.id!=='string'||typeof source.name!=='string'||typeof source.url!=='string'||!/^https?:\/\//.test(source.url))throw Error('Invalid source');
  }
  const words = value.vocabulary.words;
  const cards = value.vocabulary.flashcards;
  if (!Array.isArray(words) || !words.every(word => object(word) && typeof word.id === 'string' &&
    typeof word.word === 'string' && word.word.trim() && Array.isArray(word.meanings) &&
    Array.isArray(word.examples) && Number.isFinite(word.createdAt) && Number.isFinite(word.updatedAt))) {
    throw new Error('Invalid vocabulary');
  }
  if (cards !== undefined && (!Array.isArray(cards) || !cards.every(card => object(card) &&
    typeof card.wordId === 'string' && ['easeFactor', 'interval', 'repetitions', 'dueDate'].every(key => Number.isFinite(card[key]))))) {
    throw new Error('Invalid flashcards');
  }
  if ((value.roleplay.history !== undefined && !namedRows(value.roleplay.history)) ||
    (value.roleplay.sessions !== undefined && !record(value.roleplay.sessions))) throw new Error('Invalid speaking history');
  if (object(value.roleplay.sessions)) for (const [id, session] of Object.entries(value.roleplay.sessions)) {
    if (object(session) && session.schemaVersion !== undefined) { assertSpeakingSession(session); if(session.id !== id) throw new Error('Speaking session ID mismatch'); }
  }
  if (value.settings !== undefined) {
    const settings = value.settings;
    if (!object(settings) || (settings.tts !== undefined && !object(settings.tts)) ||
      (settings.roleplay !== undefined && !object(settings.roleplay)) ||
      (settings.theme !== undefined && !['light', 'dark', 'system'].includes(String(settings.theme))) ||
      (settings.palette !== undefined && !['sunshine','sakura','mint','orchid', 'ocean', 'graphite', 'manga'].includes(String(settings.palette)))) {
      throw new Error('Invalid settings');
    }
    for(const key of ['soundEffects','mascotEnabled','reducedMotion','dictationAutoNext','listeningAutoPlay'])if(settings[key]!==undefined&&typeof settings[key]!=='boolean')throw new Error('Invalid appearance preferences');
    if(settings.reading!==undefined)assertReadingPreferences(settings.reading);
    const tts = settings.tts;
    const roleplay = settings.roleplay;
    if(object(tts)){for(const field of ['elevenLabsModel','puterModel'])if(tts[field]!==undefined&&typeof tts[field]!=='string')throw new Error('Invalid TTS model');if(tts.puterEngine!==undefined&&!['standard','neural','generative'].includes(String(tts.puterEngine)))throw new Error('Invalid TTS engine')}
    if(settings.geminiSkillsModel!==undefined&&typeof settings.geminiSkillsModel!=='string')throw new Error('Invalid Gemini model');
    if ((object(tts) && ((tts.provider !== undefined && !['browser', 'edge', 'elevenlabs', 'murf', 'speechma', 'puter'].includes(String(tts.provider))) ||
      (tts.speed !== undefined && (typeof tts.speed !== 'number' || !Number.isFinite(tts.speed) || tts.speed <= 0)) ||
      (tts.selectedVoice !== undefined && typeof tts.selectedVoice !== 'string'))) ||
      (object(roleplay) && ((roleplay.autoSubmit !== undefined && typeof roleplay.autoSubmit !== 'boolean') ||
      (roleplay.silenceDuration !== undefined && (typeof roleplay.silenceDuration !== 'number' || !Number.isFinite(roleplay.silenceDuration) || roleplay.silenceDuration < 0))))) {
      throw new Error('Invalid preferences');
    }
  }
  for (const field of ['ipaScores', 'wordPronunciationScores']) {
    if (value[field] !== undefined && !record(value[field])) throw new Error(`Invalid ${field}`);
    if(object(value[field]))for(const row of Object.values(value[field]))if(object(row)&&row.assessment!==undefined){assertAssessment(row.assessment);if(row.assessment.preset!=='ipa'||row.assessment.overallScore!==row.score)throw Error('Invalid IPA assessment projection');}
  }
  if (value.reading !== undefined && (!object(value.reading) || !namedRows(value.reading.history) ||
    !namedRows(value.reading.stories))) throw new Error('Invalid reading data');
  if(object(value.reading)&&value.reading.learning!==undefined)assertReadingBackup(value.reading.learning);
  if (value.dictation !== undefined && (!object(value.dictation) || !namedRows(value.dictation.history) ||
    !record(value.dictation.sessions))) throw new Error('Invalid dictation data');
  if (value.dictation !== undefined) assertDictationBackup(value.dictation);
}
