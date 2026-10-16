import type { SpeakingSession, SpeakingAttempt } from '@/lib/speaking-learning';
import { speakingTextScore } from '@/lib/speaking-progress';
import SpeakingFeedback from './SpeakingFeedback';
const labels: Record<string, string> = { Relevance: 'Đúng ý', Organisation: 'Sắp xếp ý', Vocabulary: 'Từ vựng', Grammar: 'Ngữ pháp' };
/** A recap of actual AI feedback, never a fabricated session/proficiency score. */
export default function SpeakingSummary({ session, onAssess }: { session: SpeakingSession; onAssess: (a: SpeakingAttempt) => void }) {
    const attempts = session.learning.attempts;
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
      {!!missing.length && <div className="sp-grade-retry"><p>{missing.length} câu cần chấm bổ sung. Bản chữ và tiến trình vẫn được giữ.</p><button data-intent="secondary" onClick={() => { for (const a of missing) onAssess(a); }}>Chấm các câu còn thiếu</button></div>}
      {!!attempts.length && <details className="sp-recap-details"><summary>Điểm và cách sửa từng câu · {attempts.length} lần thử</summary>{session.learning.questions.map((q, i) => {
          const rows = attempts.filter(a => a.questionId === q.id);
          return <section key={q.id}><h3>{i + 1}. {q.text}</h3>{!rows.length && <p>Chưa trả lời.</p>}{rows.map((a, n) => <details key={a.id}><summary>Lần {n + 1} · {a.feedbackStatus === 'pending' ? 'Đang chấm…' : a.feedback ? a.feedback.criteria.map(c => `${labels[c.name]} ${c.score ?? '—'}/4`).join(' · ') : 'Cần chấm'}</summary><blockquote>{a.text}</blockquote><SpeakingFeedback attempt={a} onAssess={() => onAssess(a)}/></details>)}</section>;
      })}</details>}
      <p className="sp-note">Góp ý AI dựa trên bản chữ, không phải chứng nhận CEFR/IELTS. Phát âm cần bài kiểm tra có âm thanh.</p>
    </div>;
}
