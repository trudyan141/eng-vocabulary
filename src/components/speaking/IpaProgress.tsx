import type { CSSProperties } from 'react';
import { ipaScoreTone } from '@/lib/ipa-progress';
import './capture-review.css';
export default function IpaProgress({ score, label, legacy = false }: { score?: number; label: string; legacy?: boolean }) {
    const hasScore = typeof score === 'number' && Number.isFinite(score);
    return <div className="ipa-progress" data-tone={legacy ? 'legacy' : hasScore ? ipaScoreTone(score) : 'empty'}>
        <div className="ipa-progress-track" role="progressbar" aria-label={`${label} · ${hasScore ? legacy ? 'Khớp chữ cũ' : 'Điểm luyện tập AI' : 'Chưa luyện'}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={hasScore ? score : undefined} style={{ '--ipa-progress': `${hasScore ? score : 0}%` } as CSSProperties}><span/></div>
        <span className="ipa-progress-label">{hasScore ? `${legacy ? 'Chữ cũ' : score > 80 ? 'Ổn' : 'Luyện thêm'} · ${score}/100${legacy ? '' : ' (AI)'}` : 'Chưa luyện'}</span>
    </div>;
}
