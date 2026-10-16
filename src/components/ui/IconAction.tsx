'use client';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
    label: string;
    tone?: 'audio' | 'translation' | 'danger' | 'neutral';
    children: ReactNode;
};
/** Visually plain utility action; its 44px hit area stays accessible on touch. */
export default function IconAction({ label, tone = 'neutral', children, className = '', ...props }: Props) {
    return <button type="button" data-intent="ghost" data-tone={tone} className={`icon-action ${className}`} aria-label={label} title={label} {...props}>{children}</button>;
}
