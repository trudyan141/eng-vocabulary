import type { Profile, Attempt, CEFRLevel } from '@/lib/learning/types';
import type { ShadowPolicy, ShadowSupport, ShadowFocus } from './types';
const levels: CEFRLevel[] = ['A1','A2','B1','B2','C1','C2'];
export function shadowPolicy(profile: Profile, chosen?: CEFRLevel): ShadowPolicy {
 const bands = [profile.listening, profile.speaking].filter((b): b is CEFRLevel => levels.includes(b as CEFRLevel));
 const recommendedLevel = chosen || (bands.length ? levels[Math.min(...bands.map(b => levels.indexOf(b)))] : 'A2');
 const provisional = profile.confidence !== 'coverage-met' || bands.length < 2;
 const tags = ['connected','detail','gist','context'] as const;
 const measured = provisional ? [] : tags.filter(tag => { const s = profile.subscores[tag]; return s && s.total >= 3 && s.correct >= 0 && s.correct <= s.total; });
 const focus: ShadowFocus = measured.sort((a,b) => profile.subscores[a]!.correct/profile.subscores[a]!.total - profile.subscores[b]!.correct/profile.subscores[b]!.total)[0] || 'general';
 const reason = chosen ? `Mức ${chosen} do bạn chọn để luyện; kết quả test được giữ nguyên.` : bands.length ? `Bắt đầu ở ${recommendedLevel}, dựa trên mức nghe và nói hiện có.${provisional ? ' Đây là mức thử vì dữ liệu còn thiếu hoặc tạm thời.' : ''}` : 'Chưa đủ dữ liệu: A2 là mức thử, bạn có thể đổi.';
 return { version:1, policyVersion:'shadowing-policy-1',profileId:profile.id,recommendedLevel,focus,support:levels.indexOf(recommendedLevel)<2?'echo':'text',lengthScale:1,provisional,reason,evidenceIds:profile.assessmentId?[profile.assessmentId]:[],source:chosen?'self-selected':'profile' };
}
export const focusCopy: Record<ShadowFocus,string> = { general:'Nghe nhịp và cách ngắt câu', connected:'Chú ý những cụm âm nối liền nhau', detail:'Nghe rõ các từ khóa và chi tiết', gist:'Giữ mạch ý khi nghe và nói theo', context:'Nghe từ trong ngữ cảnh của câu' };
export function suggestShadowReview(attempts: Attempt[], reviewed: string[] = []) {
 const batch = [...new Map(attempts.filter(a => a.status==='completed' && !reviewed.includes(a.id) && a.answers.some(x => x.shadowing?.rating && x.shadowing.takes.some(t => t.mode==='shadow' && (t.kind==='self-reported'||t.quality==='signal-present')))).map(a=>[a.id,a])).values()].sort((a,b)=>a.createdAt-b.createdAt).slice(0,3);
 if(batch.length<3)return null;
 const ratings=batch.map(a=>{const r=a.answers.map(x=>x.shadowing?.rating);return r.includes('too-hard')?'too-hard':r.includes('comfortable')?'comfortable':'okay'});
 const action=ratings.filter(r=>r==='too-hard').length>=2?'easier':ratings.filter(r=>r==='comfortable').length>=2?'less-support':'hold';
 return { id:`shadowing-policy-1:${batch.map(a=>a.id).join(':')}`,attemptIds:batch.map(a=>a.id),action };
}
export function nextSupport(current: ShadowSupport): ShadowSupport { return current==='echo'?'text':'audio'; }
