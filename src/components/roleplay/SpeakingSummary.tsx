import {AssessmentGroups} from '@/components/speaking/SpeakingAssessmentResult';
import {assessmentSummary} from '@/lib/speaking-assessment/scoring';
import type { SpeakingSession, SpeakingAttempt } from '@/lib/speaking-learning';
import { speakingTextScore } from '@/lib/speaking-progress';
import SpeakingFeedback from './SpeakingFeedback';
const labels: Record<string, string> = { Relevance: 'Đúng ý', Organisation: 'Sắp xếp ý', Vocabulary: 'Từ vựng', Grammar: 'Ngữ pháp' };
/** A recap of actual AI feedback, never a fabricated session/proficiency score. */
export default function SpeakingSummary({session,onAssess,onRetryAll,onRetryRecap,recapPending=false,recapError=''}:{session:SpeakingSession;onAssess:(a:SpeakingAttempt)=>void;onRetryAll?:()=>void;onRetryRecap?:()=>void;recapPending?:boolean;recapError?:string}) {
    const attempts = session.learning.attempts;
    const modern=attempts.some(a=>a.assessment||a.assessmentStatus);
    if(modern){
      const results=attempts.flatMap(a=>a.assessment?[a.assessment]:[]),groups=assessmentSummary(results),pending=attempts.filter(a=>a.assessmentStatus==='pending'),missing=attempts.filter(a=>!a.assessment||a.assessment.overallScore===null||a.assessmentStatus==='unavailable');
      const saved=session.learning.recap,ids=new Map(results.map(r=>[r.resultId,r.inputHash]));
      const recap=saved&&saved.groups.flatMap(g=>g.members).length===results.length&&saved.groups.every(g=>g.members.every(m=>ids.get(m.resultId)===m.inputHash))?saved:null;
      return <div className="sp-coach-recap">
        <AssessmentGroups groups={groups}/>
        {recap&&<><p><strong>Điểm tốt của cả buổi:</strong> {recap.strength}</p>{recap.estimatedLevel&&<p><strong>{groups.some(g=>g.source==='audio')?'Mức Speaking':'Mức nội dung'} ước lượng: {recap.estimatedLevel}</strong></p>}{recap.ieltsEstimate&&<p><strong>IELTS ước lượng: {recap.ieltsEstimate.overall.toFixed(1)}</strong></p>}{recap.priorities.length>0&&<ul>{recap.priorities.map((p,i)=><li key={i}>{p.action}</li>)}</ul>}</>}
        {pending.length>0&&<p role="status">Đang đánh giá {pending.length} lượt…</p>}
        {recapPending&&<p role="status">Đang tổng kết đánh giá…</p>}
        {recapError&&<p role="alert">{recapError}</p>}
        <div className="sp-actions">{missing.length>0&&<button data-intent="secondary" disabled={!!pending.length||recapPending} onClick={onRetryAll||(()=>missing.forEach(onAssess))}>Đánh giá lại</button>}{results.length>0&&<button data-intent="secondary" disabled={!!pending.length||recapPending} onClick={onRetryRecap}>{recapPending?'Đang đánh giá…':'Đánh giá lại tổng kết'}</button>}</div>
        <details className="sp-recap-details"><summary>Điểm và cách sửa từng câu · {attempts.length} lượt</summary>{attempts.map((a,i)=><section key={a.id}><h3>Lượt {i+1}</h3><blockquote>{a.text}</blockquote><SpeakingFeedback attempt={a} onAssess={()=>onAssess(a)}/></section>)}</details>
      </div>;
    }
    const graded = attempts.filter(a => a.feedbackStatus === 'done' && a.feedback);
    const pending = attempts.filter(a => a.feedbackStatus === 'pending');
    const missing = attempts.filter(a => a.feedbackStatus !== 'pending' && (!a.feedback || a.feedback.criteria.some(c => c.score === null)));
    const score = speakingTextScore(attempts);
    const latest = graded.at(-1)?.feedback;
    return <div className="sp-coach-recap">
      <p className="sp-session-score" role="status"><strong>Điểm nội dung bài: {score.score === null ? (pending.length ? 'Đang chấm…' : 'Chưa có điểm') : `${score.score}/100`}</strong>{score.graded < score.total && score.score !== null && <span> · Tạm tính từ {score.graded}/{score.total} câu đã chấm</span>}</p>
      {latest && <><p><strong>Điểm bạn làm tốt:</strong> {latest.strength}</p><p><strong>Lần tới, thử tập trung vào:</strong> {latest.improvement}</p><p className="sp-rewrite">“{latest.rewrite}”</p></>}
      {!attempts.length && <p>Chưa có câu trả lời để nhận xét. Tiếp tục buổi này và thử một câu ngắn nhé.</p>}
      <p className="sp-note" role="status">Đã góp ý {graded.length}/{attempts.length} lần thử{pending.length ? ` · đang chấm ${pending.length}` : ''}.</p>
      {!!missing.length && <div className="sp-grade-retry"><p>{missing.length} câu cần chấm bổ sung. Bản chữ và tiến trình vẫn được giữ.</p><button data-intent="secondary" onClick={() => { for (const a of missing) onAssess(a); }}>Đánh giá lại</button></div>}
      {!!attempts.length && <details className="sp-recap-details"><summary>Điểm và cách sửa từng câu · {attempts.length} lần thử</summary>{session.learning.questions.map((q, i) => {
          const rows = attempts.filter(a => a.questionId === q.id);
          return <section key={q.id}><h3>{i + 1}. {q.text}</h3>{!rows.length && <p>Chưa trả lời.</p>}{rows.map((a, n) => <details key={a.id}><summary>Lần {n + 1} · {a.feedbackStatus === 'pending' ? 'Đang chấm…' : a.feedback ? a.feedback.criteria.map(c => `${labels[c.name]} ${c.score ?? '—'}/4`).join(' · ') : 'Cần chấm'}</summary><blockquote>{a.text}</blockquote><SpeakingFeedback attempt={a} onAssess={() => onAssess(a)}/></details>)}</section>;
      })}</details>}

    </div>;
}
