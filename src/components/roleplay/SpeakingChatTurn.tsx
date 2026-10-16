import type { SpeakingAttempt, SpeakingSession } from '@/lib/speaking-learning';
import SpeakingMessage from './SpeakingMessage';
export default function SpeakingChatTurn({ attempt: a, index, session, busy, onPlay, onRetry }: {
    attempt: SpeakingAttempt;
    index: number;
    session: SpeakingSession;
    busy: boolean;
    onPlay: (text: string) => void;
    onAssess: () => void;
    onRetry: () => void;
    onReview: () => void;
}) {
    return <article className="sp-attempt" aria-label={`Lượt trả lời ${index + 1}`}>
    <SpeakingMessage user label="Bạn" text={a.text} playLabel="Nghe câu trả lời của bạn" onPlay={onPlay}/>
    {a.replyStatus === 'done' && a.reply ? <SpeakingMessage label={session.scenario?.aiRole || 'AI'} text={a.reply} playLabel="Nghe lại phản hồi" onPlay={onPlay}/> :
      <div className="sp-bubble"><small className="sp-speaker">{session.scenario?.aiRole || 'AI'}</small>{a.reply && <p>{a.reply}</p>}<p role="status">{a.replyStatus === 'pending' ? 'Đang trả lời…' : a.reply ? 'Phản hồi bị gián đoạn.' : 'Chưa có phản hồi AI.'}</p>{a.replyStatus === 'unavailable' && <button data-intent="secondary" disabled={busy} onClick={onRetry}>Thử phản hồi lại</button>}</div>}
  </article>;
}
