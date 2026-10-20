'use client';
import SpeakingAssessmentResult from '@/components/speaking/SpeakingAssessmentResult';
import {useState} from 'react';
import {BadgeCheck,RotateCcw} from 'lucide-react';
import Popup from '@/components/ui/Popup';
import type {ShadowAudioFeedback} from '@/lib/shadowing/types';
export default function ShadowFeedback({feedback,retell=false,blockedReason}:{feedback?:ShadowAudioFeedback;retell?:boolean;blockedReason?:string|null}){
 const [guide,setGuide]=useState(false);
 if(blockedReason)return <div className="shadow-feedback"><div className="shadow-result-heading"><span className="shadow-score" data-tone="neutral"><strong>Thu lại để đánh giá</strong></span></div><p>{blockedReason}</p></div>;
 if(!feedback)return null;
 if(feedback.assessment)return <div><SpeakingAssessmentResult assessment={feedback.assessment}/>{feedback.sourceReview==='learner-confirmed'&&<p>Điểm tham khảo</p>}</div>;
 const scored=feedback.rubricVersion!=='qualitative-audio-1',score=scored?feedback.practiceScore:null;
 const manual=feedback.sourceReview==='learner-confirmed';
 return <div className="shadow-feedback" aria-label={retell?'Kết quả kể lại ý':'Kết quả nói bám'}>
  {scored?<div className="shadow-result-heading"><span className="shadow-score" title={`Điểm luyện tập · ${feedback.provider}`} data-tone={score===null?'neutral':score>=80?'success':score>=50?'warning':'danger'}>
   {score!==null&&score>=80?<BadgeCheck size={17} aria-hidden="true"/>:<RotateCcw size={16} aria-hidden="true"/>}<strong>{score===null?'Đánh giá lại':`${score}/100`}</strong>
  </span>{score!==null?<span className="shadow-result-label">{score>=80?(manual?'Làm tốt':'Đạt mục tiêu'):'Cần luyện thêm'}{manual?' · Điểm tham khảo':''}</span>:null}<button type="button" data-intent="secondary" className="shadow-score-help" aria-haspopup="dialog" aria-expanded={guide} onClick={()=>setGuide(true)}>Cách chấm điểm</button></div>:null}
  <p>{feedback.reason}</p>
  {scored&&feedback.corrections.length?<ul className="shadow-corrections">{feedback.corrections.map((c,i)=><li key={i}>
   <strong lang="en">{c.expected}</strong><span>Nghe được: {c.heard}</span><p>{c.tip}</p>
  </li>)}</ul>:null}
  <Popup open={guide} onClose={()=>setGuide(false)} title="Cách chấm điểm">
   <div className="shadow-score-guide">
    <dl>
     <div><dt data-tone="success">80–100 · Đạt mục tiêu</dt><dd>Nội dung đúng, lời nói rõ; có thể còn lỗi nhỏ để luyện tiếp.</dd></div>
     <div><dt data-tone="warning">50–79 · Cần luyện thêm</dt><dd>Đã nghe ra nội dung, nhưng còn từ thiếu, sai hoặc chỗ chưa rõ.</dd></div>
     <div><dt data-tone="danger">0–49 · Luyện từng cụm</dt><dd>Nội dung còn thiếu hoặc khác nhiều. Nghe lại và thử từng cụm ngắn nhé.</dd></div>
    </dl>
    <p>{retell?'Kể lại: xét ý chính và độ rõ của lời nói; được dùng cách diễn đạt riêng.':'Nói bám: xét từ đọc đúng, độ đầy đủ so với câu mẫu và độ rõ của lời nói. Nếu nhiều từ chưa khớp, điểm được giữ dưới 80.'}</p>
    <p>Đây là điểm luyện tập do AI ước lượng, không phải phần trăm phát âm chuẩn. Âm thanh chưa rõ sẽ có thao tác thu lại hoặc đánh giá lại, không quy thành 0.</p>
    {manual?<p><strong>Điểm tham khảo:</strong> bạn đã xác nhận bản thu có giọng mình. Màu vẫn theo mức điểm; nhãn này nhắc rằng hệ thống chưa xác định chắc giọng trong bản thu.</p>:null}
   </div>
  </Popup>
 </div>;
}
