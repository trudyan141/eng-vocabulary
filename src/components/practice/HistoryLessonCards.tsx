import type {ComponentProps} from 'react';
import './practice-workspace.css';
export function HistoryLessonCard({className='',...props}:ComponentProps<'article'>){return <article className={`history-lesson-card ${className}`} {...props}/>;}
export function HistoryLessonGrid({className='',...props}:ComponentProps<'ul'>){return <ul className={`history-lesson-grid ${className}`} {...props}/>;}

export function HistoryBadge({className='',...props}:ComponentProps<'span'>){return <span className={`history-badge ${className}`} {...props}/>;}
