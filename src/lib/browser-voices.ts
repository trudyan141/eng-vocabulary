/** Device voice names are hints, never a quality certification. */
export interface BrowserVoiceIdentity {
    name: string;
    lang: string;
    voiceURI?: string;
    default?: boolean;
    localService?: boolean;
}
const novelty = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|eddy|flo|fred|good news|grandma|grandpa|jester|junior|kathy|organ|princess|ralph|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox)(?:\b|$)/i;
export function hasEnhancedVoiceLabel(voice: BrowserVoiceIdentity): boolean {
    return /\b(natural|neural|enhanced|premium|wavenet)\b/i.test(voice.name);
}
export function rankBrowserVoices<T extends BrowserVoiceIdentity>(voices: readonly T[], accent = 'en-US'): T[] {
    const score = (v: T) => (hasEnhancedVoiceLabel(v) ? 100 : 0) + (v.lang.toLowerCase() === accent.toLowerCase() ? 20 : 0) + (v.default ? 5 : 0);
    return voices.filter(v => /^en(?:[-_]|$)/i.test(v.lang) && !novelty.test(v.name))
        .slice().sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name) || (a.voiceURI || '').localeCompare(b.voiceURI || ''));
}
export function findBrowserVoice<T extends BrowserVoiceIdentity>(voices: readonly T[], id: string): T | undefined {
    return voices.find(v => v.voiceURI === id) || voices.find(v => v.name === id) || voices.find(v => v.name.toLowerCase() === id.toLowerCase());
}
