import { skillsRequest } from './learning/client';
import { object, text, finite } from './learning/schema';
export interface IpaAudioFeedback {
    quality: 'usable' | 'insufficient'; practiceScore: number | null; reason: string; model: string; provider: 'Gemini';
    assessedAt: number; pronunciation: null; fluency: null; prosody: null; rubricVersion: 'ipa-audio-2';
}
export async function requestIpaAudioFeedback(input: { audio: Blob; durationMs: number; word: string; targetSound: string; consent: boolean }, key: string, model: string, signal: AbortSignal): Promise<IpaAudioFeedback> {
    if (!input.consent) throw new Error('Chưa đồng ý gửi bản thu đến Gemini.');
    if (!key.trim()) throw new Error('Thêm Gemini key trong Cài đặt để nhận góp ý từ bản thu.');
    if (!input.audio.size || input.audio.size > 5 * 1024 * 1024 || !input.audio.type.startsWith('audio/')) throw new Error('Bản thu chưa hợp lệ. Hãy thu lại.');
    if (signal.aborted) throw new DOMException('Đã hủy đánh giá.', 'AbortError');
    const bytes = new Uint8Array(await input.audio.arrayBuffer()); let binary = '';
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    if (signal.aborted) throw new DOMException('Đã hủy đánh giá.', 'AbortError');
    const response = await skillsRequest('/api/speaking/ipa/assess', { consent: true, audio: btoa(binary), mimeType: input.audio.type.split(';')[0], durationMs: input.durationMs, referenceText: input.word, targetSound: input.targetSound }, key, signal, 35000, model);
    if (!object(response) || (response.quality === 'usable' ? !finite(response.practiceScore, 0, 100) || !Number.isInteger(response.practiceScore) : response.practiceScore !== null) || !['usable', 'insufficient'].includes(String(response.quality)) || !text(response.reason, 3000) || response.provider !== 'Gemini' || response.model !== model || !Number.isFinite(response.assessedAt) || response.rubricVersion !== 'ipa-audio-2' || response.pronunciation !== null || response.fluency !== null || response.prosody !== null) throw new Error('Nhận xét chưa hợp lệ. Bạn có thể thử lại với cùng bản thu.');
    return response as unknown as IpaAudioFeedback;
}
