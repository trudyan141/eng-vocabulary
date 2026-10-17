'use client';
import {useState} from 'react';
import type {Attempt,Profile,Revision} from '@/lib/learning/types';
import {suggestShadowReview,shadowPolicy,nextSupport} from '@/lib/shadowing/policy';
import {reviseCourse} from '@/lib/learning/curriculum';
export default function ShadowReviewPrompt({attempts,profile,revision,onApplied}:{attempts:Attempt[];profile:Profile;revision:Revision;onApplied:()=>void}){
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 const policy=shadowPolicy(profile),old=revision.shadowingReview,suggestion=suggestShadowReview(attempts,old?.reviewedAttemptIds||[]);
 if(!suggestion)return null;
 async function apply(change:boolean){if(!suggestion||busy)return;setBusy(true);setError('');try{
  const support=old?.support||policy.support,lengthScale=old?.lengthScale||1;
  const next={reviewedAttemptIds:[...new Set([...(old?.reviewedAttemptIds||[]),...suggestion.attemptIds])],support:change&&suggestion.action==='less-support'?nextSupport(support):support,lengthScale:change&&suggestion.action==='easier'?Math.max(.5,lengthScale-.25):lengthScale};
  await reviseCourse(profile,change?'Điều chỉnh hỗ trợ Shadowing từ ba buổi tự đánh giá':'Giữ mức Shadowing sau ba buổi luyện',next);onApplied();
 }catch(e){setError(e instanceof Error?e.message:'Chưa lưu được đề xuất.')}finally{setBusy(false)}}
 return <section className="club-panel" aria-label="Điều chỉnh Shadowing"><h2>Điều chỉnh lượt Shadowing tiếp theo?</h2><p>{suggestion.action==='easier'?'Hai trong ba buổi gần đây bạn thấy quá khó. Có thể thử mẫu ngắn hơn.':suggestion.action==='less-support'?'Bạn đã theo kịp ít nhất hai trong ba buổi. Có muốn thử bớt một mức hỗ trợ?':'Chưa thấy xu hướng rõ. Bạn có thể giữ mức luyện hiện tại.'}</p><p className="club-small">Dựa trên tự đánh giá, không phải điểm phát âm. Chỉ thay đổi bài chưa mở, giữ kết quả test và bài đang học.</p><div className="club-inline">{suggestion.action!=='hold'?<button data-intent="primary" className="club-button" disabled={busy} onClick={()=>void apply(true)}>Áp dụng phần chưa học</button>:null}<button data-intent="secondary" className="club-button secondary" disabled={busy} onClick={()=>void apply(false)}>Giữ mức hiện tại</button></div>{error?<p role="alert">{error}</p>:null}</section>;
}
