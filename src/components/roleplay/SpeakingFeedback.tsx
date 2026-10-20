import SpeakingAssessmentResult from '@/components/speaking/SpeakingAssessmentResult';
import { Bookmark, RefreshCw } from 'lucide-react';
import type { SpeakingAttempt } from '@/lib/speaking-learning';
export default function SpeakingFeedback({attempt,onAssess,onReview,marked=false}:{attempt:SpeakingAttempt;onAssess:()=>void;onReview?:()=>void;marked?:boolean}) {
 if(attempt.assessment||attempt.assessmentStatus)return <SpeakingAssessmentResult assessment={attempt.assessment} pending={attempt.assessmentStatus==='pending'} error={attempt.assessmentError} onRetry={onAssess} onSave={attempt.assessment&&attempt.assessmentError?.startsWith('Kết quả vẫn')?onAssess:undefined}/>;
 const f=attempt.feedback,labels:Record<string,string>={Relevance:'Đúng câu hỏi',Organisation:'Sắp xếp ý',Vocabulary:'Từ vựng',Grammar:'Ngữ pháp'};
 return <section className="sp-feedback" aria-label="Góp ý nội dung">
  {!f?<p>{attempt.feedbackStatus==='pending'?'Đang chấm nội dung…':attempt.feedbackStatus==='unavailable'?'Chưa nhận được góp ý. Câu trả lời vẫn được giữ.':'Nhận góp ý để luyện câu này rõ hơn.'}</p>:<>
    <p><strong>Điểm tốt:</strong> {f.strength}</p><p><strong>Tập trung sửa:</strong> {f.improvement}</p>
    <p><strong>Câu sửa:</strong> {f.rewrite}</p>
    {f.upgrade&&<div className="sp-upgrade"><strong>Luyện cao hơn một bước · câu mẫu {f.upgrade.fromLevel} → {f.upgrade.toLevel}</strong><p>{f.upgrade.text}</p><small>{f.upgrade.why}</small></div>}
    {f.criteria.some(c=>c.score===null)?<p className="sp-note">{f.quality==='insufficient'?'Kiểm tra hoặc bổ sung bản chữ để chấm rõ hơn.':'Kết quả cũ còn thiếu điểm. Bấm chấm lại.'}</p>:<div className="sp-score-chips">{f.criteria.map(c=><span key={c.name}>{labels[c.name]}: <strong>{c.score}/4</strong></span>)}</div>}


    <details><summary>Xem tiêu chí</summary><ul>{f.criteria.filter(c=>c.score!==null).map(c=><li key={c.name}><strong>{labels[c.name]} · {c.score}/4</strong>{c.evidence&&<blockquote>“{c.evidence}”</blockquote>}<p>{c.advice}</p></li>)}</ul></details>
  </>}
  <div className="sp-feedback-actions"><button data-intent="secondary" aria-label={'Đánh giá lại'} title="Chấm nội dung câu trả lời" disabled={attempt.feedbackStatus==='pending'} onClick={onAssess}><RefreshCw size={14}/>{attempt.feedbackStatus==='pending'?'Đang chấm…':'Đánh giá lại'}</button>{onReview&&<button data-intent="warning" aria-label={marked?'✓ Đã đánh dấu cần ôn':'Đánh dấu cần ôn câu này'} title="Đánh dấu để ôn lại" aria-pressed={marked} onClick={onReview}><Bookmark size={14}/>{marked?'Đã lưu ôn':'Cần ôn'}</button>}</div>
 </section>;
}
