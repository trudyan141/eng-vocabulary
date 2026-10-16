'use client';
import { useId, useRef, useState } from 'react';
import { Check, ChevronDown, Circle, Target, X } from 'lucide-react';
import IconAction from '@/components/ui/IconAction';

export default function SpeakingObjectives({ objectives, completed }: {
    objectives: { id: string; description: string }[];
    completed: string[];
}) {
    const dialog = useRef<HTMLDialogElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const heading = useId();
    const [open, setOpen] = useState(false);
    const count = new Set(objectives.filter(o => completed.includes(o.id)).map(o => o.id)).size;
    const show = () => {
        const panel = dialog.current, anchor = trigger.current;
        if (!panel || !anchor) return;
        const rect = anchor.getBoundingClientRect();
        panel.style.setProperty('--objective-left', `${Math.max(16, Math.min(rect.left, window.innerWidth - 376))}px`);
        panel.style.setProperty('--objective-top', `${Math.min(rect.bottom + 8, Math.max(16, window.innerHeight - 300))}px`);
        panel.showModal();
        setOpen(true);
    };
    return <>
        <button ref={trigger} type="button" data-intent="ghost" className="sp-objectives-trigger" aria-haspopup="dialog" aria-expanded={open} onClick={show}>
            <Target size={18} aria-hidden="true"/><span>Mục tiêu <strong>{count}/{new Set(objectives.map(o => o.id)).size}</strong></span><ChevronDown size={15} aria-hidden="true"/>
        </button>
        <dialog ref={dialog} className="sp-objectives-dialog" aria-labelledby={heading} onClose={() => setOpen(false)} onClick={e => {
            const rect = e.currentTarget.getBoundingClientRect();
            if (e.target === e.currentTarget && (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)) e.currentTarget.close();
        }}>
            <header><h2 id={heading}>Mục tiêu buổi học <span>{count}/{new Set(objectives.map(o => o.id)).size}</span></h2><IconAction label="Đóng mục tiêu" onClick={() => dialog.current?.close()}><X size={18}/></IconAction></header>
            <ul>{objectives.map(o => <li key={o.id} data-complete={completed.includes(o.id)}>{completed.includes(o.id) ? <Check size={18} aria-label="Đã hoàn thành"/> : <Circle size={16} aria-label="Chưa hoàn thành"/>}<span>{o.description}</span></li>)}</ul>
        </dialog>
    </>;
}
