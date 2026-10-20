'use client';
import type {SpeakingAssessment,AssessmentGroup} from '@/lib/speaking-assessment/types';
import {CRITERION_LABELS,assessmentTitle} from '@/lib/speaking-assessment/rubrics';
import './speaking-assessment-result.css';
export function AssessmentGroups({groups}:{groups:AssessmentGroup[]}){
 return <div className="sa-groups">{groups.map(g=><section key={`${g.source}:${g.preset}:${g.rubricVersion}:${g.targetLevel}:${g.model}`} className="sa-group"><p><strong>{assessmentTitle(g.preset)}: {g.overallScore===null?'Đánh giá lại':`${g.overallScore}/100`}</strong>{g.graded<g.total&&<span> · {g.graded}/{g.total} lượt</span>}</p><div className="sa-chips">{g.criteria.map(c=><span key={c.id}>{CRITERION_LABELS[c.id]} <strong>{c.score===null?'—':`${Math.round(c.score)}/100`}</strong></span>)}</div>{g.priorities.length>0&&<ul>{g.priorities.map((p,i)=><li key={i}>{p.action}</li>)}</ul>}</section>)}</div>;
}
export default function SpeakingAssessmentResult({assessment,pending=false,error='',onRetry,onSave,saving=false,onPractice}:{assessment?:SpeakingAssessment;pending?:boolean;error?:string;onRetry?:()=>void;onSave?:()=>void;saving?:boolean;onPractice?:()=>void}){
 const a=assessment;
 return <section className="sa-result" aria-label="Đánh giá bài luyện">
  <p className="sa-heading" role="status" aria-live="polite"><strong>{a?assessmentTitle(a.preset):'Đánh giá bài luyện'}{a?.overallScore!==null&&a?.overallScore!==undefined?`: ${a.overallScore}/100`:pending?' · Đang đánh giá…':' · Thử lại'}</strong>{a?.estimatedLevel&&<span>{a.source==='text'?'Mức nội dung':'Mức thể hiện'}: {a.estimatedLevel}</span>}</p>
  {a&&<><p>{a.strength}</p>{a.priorities.length>0&&<ul className="sa-priorities">{a.priorities.map((p,i)=><li key={i}><strong>{CRITERION_LABELS[p.criterionId]}:</strong> {p.action}</li>)}</ul>}
   <div className="sa-criteria">{a.criteria.map(c=><details key={c.id} className="sa-criterion"><summary>{CRITERION_LABELS[c.id]}<span>{c.score===null?'Cần luyện lại':`${c.score}/100`}</span></summary><div className="sa-detail">{c.positive&&<p><strong>Điểm tốt:</strong> {c.positive}</p>}{c.corrections.map((fix,i)=><div key={i} className="sa-correction">{fix.original&&<p lang="en"><del>{fix.original}</del></p>}<p lang="en"><strong>{fix.corrected}</strong></p><p>{fix.explanation}</p></div>)}{c.advice&&<p><strong>Cách sửa:</strong> {c.advice}</p>}{c.practice&&<p><strong>Luyện tiếp:</strong> {c.practice}</p>}</div></details>)}</div>
   {a.rewrite&&<details className="sa-rewrite"><summary>Cách diễn đạt gợi ý</summary><p lang="en">{a.rewrite}</p></details>}
   {a.upgrade&&<details className="sa-rewrite"><summary>Luyện cao hơn một bước · {a.upgrade.fromLevel} → {a.upgrade.toLevel}</summary><p lang="en">{a.upgrade.text}</p><p>{a.upgrade.why}</p></details>}
  </>}
  {error&&<p className="sa-error" role="alert">{error.replace(/(?:Chưa|Không thể|Không) (?:chấm|đánh giá) được\.?/gi,'Bấm Đánh giá lại để tiếp tục.')}</p>}
  {(onRetry||onSave||onPractice)&&<div className="sa-actions">{onSave?<button type="button" data-intent="secondary" disabled={saving||pending} onClick={onSave}>{saving?'Đang lưu…':'Lưu kết quả'}</button>:onRetry?<button type="button" data-intent="secondary" disabled={pending||saving} onClick={onRetry}>{pending?'Đang đánh giá…':'Đánh giá lại'}</button>:null}{onPractice&&<button type="button" data-intent="secondary" disabled={pending||saving} onClick={onPractice}>Luyện lại phần này</button>}</div>}
 </section>;
}
