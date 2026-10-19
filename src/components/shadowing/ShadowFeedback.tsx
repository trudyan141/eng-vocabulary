import {BadgeCheck,RotateCcw} from 'lucide-react';
import type {ShadowAudioFeedback} from '@/lib/shadowing/types';
export default function ShadowFeedback({feedback,retell=false}:{feedback:ShadowAudioFeedback;retell?:boolean}){
 const scored=feedback.rubricVersion!=='qualitative-audio-1',score=scored?feedback.practiceScore:null;
 return <div className="shadow-feedback" aria-label={retell?'Kết quả kể lại ý':'Kết quả nói bám'}>
  {scored?<div className="shadow-result-heading"><span className="shadow-score" title={`Điểm luyện tập · ${feedback.provider}`} data-tone={score===null?'neutral':score>=80?'success':'review'}>
   {score!==null&&score>=80?<BadgeCheck size={17} aria-hidden="true"/>:<RotateCcw size={16} aria-hidden="true"/>}<strong>{score===null?'Chưa chấm được':`${score}/100`}</strong>
  </span>{score!==null?<span className="shadow-result-label">{score>=80?'Đạt mục tiêu':'Cần luyện thêm'}</span>:null}</div>:null}
  <p>{feedback.reason}</p>
  {scored&&feedback.corrections.length?<ul className="shadow-corrections">{feedback.corrections.map((c,i)=><li key={i}>
   <strong lang="en">{c.expected}</strong><span>Nghe được: {c.heard}</span><p>{c.tip}</p>
  </li>)}</ul>:null}
 </div>;
}
