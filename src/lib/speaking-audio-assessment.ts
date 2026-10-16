/** Integration boundary only. No audio is recorded, retained or sent by this module. */
export interface AudioAssessmentInput {
    audio: Blob;
    locale: 'en-US' | 'en-GB';
    task: 'scripted' | 'unscripted';
    referenceText?: string;
    consentToProcess: boolean;
}
export interface AudioAssessmentResult {
    status: 'assessed';
    source: 'audio';
    provider: string;
    model: string;
    assessedAt: number;
    pronunciation: number | null;
    fluency: number | null;
    quality: 'usable' | 'insufficient';
    reason: string;
}
export type AudioAssessmentOutcome = AudioAssessmentResult | {
    status: 'unavailable';
    source: 'audio';
    pronunciation: null;
    fluency: null;
    reason: string;
};
export interface SpeakingAudioProvider {
    assess(input: AudioAssessmentInput, signal: AbortSignal): Promise<AudioAssessmentResult>;
}
const unavailable = (reason: string): AudioAssessmentOutcome => ({ status: 'unavailable', source: 'audio', pronunciation: null, fluency: null, reason });
export async function assessSpeakingAudio(input: AudioAssessmentInput, signal: AbortSignal, provider?: SpeakingAudioProvider): Promise<AudioAssessmentOutcome> {
    if (!input.consentToProcess)
        return unavailable('Chưa đồng ý gửi âm thanh để xử lý.');
    if (!input.audio.size || !input.audio.type.startsWith('audio/'))
        return unavailable('Chưa có âm thanh gốc hợp lệ.');
    if (input.task === 'scripted' && !input.referenceText?.trim())
        return unavailable('Bài đọc mẫu cần nội dung tham chiếu.');
    if (!provider)
        return unavailable('Chưa cấu hình dịch vụ chấm âm thanh.');
    if (signal.aborted)
        return unavailable('Đã hủy chấm âm thanh.');
    try {
        const result = await provider.assess(input, signal);
        if (signal.aborted)
            return unavailable('Đã hủy chấm âm thanh.');
        if (result.source !== 'audio' || result.status !== 'assessed' || !result.provider || !result.model || !Number.isFinite(result.assessedAt) ||
            !['usable', 'insufficient'].includes(result.quality) || typeof result.reason !== 'string' ||
            [result.pronunciation, result.fluency].some(n => n !== null && (!Number.isFinite(n) || n < 0 || n > 100)))
            return unavailable('Kết quả dịch vụ chưa hợp lệ.');
        if (result.quality === 'insufficient')
            return unavailable(result.reason || 'Âm thanh chưa đủ để chấm.');
        return result;
    }
    catch {
        return unavailable('Chưa phân tích được âm thanh. Có thể tiếp tục luyện bằng bản chữ.');
    }
}
