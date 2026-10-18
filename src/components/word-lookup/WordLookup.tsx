'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { openWordLookup, WORD_LOOKUP_EVENT, type WordLookupRequest } from './events';

// The dictionary, translation, pronunciation, storage and popup code load on selection.
let panelModule: Promise<typeof import('./WordLookupPanel')> | undefined;
const loadPanel = () => panelModule ??= import('./WordLookupPanel');
const EXCLUDED = 'input,textarea,select,button,a,nav,pre,code,[contenteditable]:not([contenteditable="false"]),[data-word-lookup-ignore],.word-tooltip,[data-word-lookup-scope]';

export default function WordLookup() {
  const pathname = usePathname();
  return <SelectionHost key={pathname} />;
}

function SelectionHost() {
  const [active, setActive] = useState<{ request: WordLookupRequest; id: number; Panel: typeof import('./WordLookupPanel').default } | null>(null);
  const sequence = useRef(0);
  const lastSelection = useRef('');
  const close = useCallback(() => {
    sequence.current++;
    lastSelection.current = '';
    setActive(null);
    window.getSelection()?.removeAllRanges();
  }, []);

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const open = (event: Event) => {
      const request = (event as CustomEvent<WordLookupRequest>).detail;
      const id = ++sequence.current;
      // Resolve the chunk before mounting; avoid Suspense's delayed reveal on selection.
      void loadPanel().then(module => {
        if (alive && sequence.current === id) setActive({ request, id, Panel: module.default });
      }).catch(() => {
        panelModule = undefined;
        if (alive) void import('sonner').then(({ toast }) => toast.error('Chưa mở được tra từ. Hãy chọn lại hoặc tải lại trang.'));
      });
    };
    const select = () => {
      if (document.activeElement?.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])')) return;
      const selection = window.getSelection();
      if (!selection?.rangeCount || selection.isCollapsed) { lastSelection.current = ''; return; }
      const word = selection.toString().trim();
      // Single English words, including apostrophes/hyphens. Never scan/tokenize page text.
      if (!/^[a-zA-Z]+(?:['’‐-][a-zA-Z]+)*$/.test(word) || word.length > 80) return;
      const range = selection.getRangeAt(0);
      const start = range.startContainer instanceof Element ? range.startContainer : range.startContainer.parentElement;
      const end = range.endContainer instanceof Element ? range.endContainer : range.endContainer.parentElement;
      if (!start || !end || start.closest(EXCLUDED) || end.closest(EXCLUDED)) return;
      if (!start.closest('main,dialog,[role="dialog"]') || !end.closest('main,dialog,[role="dialog"]')) return;
      if (lastSelection.current === word) return;
      lastSelection.current = word;
      openWordLookup(word, range.getBoundingClientRect());
    };
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(select, 180); // Coalesce touch handles and keyboard selection changes.
    };
    window.addEventListener(WORD_LOOKUP_EVENT, open);
    document.addEventListener('selectionchange', schedule);
    window.addEventListener('learning-stop-audio', close);
    return () => {
      alive = false;
      clearTimeout(timer);
      window.removeEventListener(WORD_LOOKUP_EVENT, open);
      document.removeEventListener('selectionchange', schedule);
      window.removeEventListener('learning-stop-audio', close);
    };
  }, [close]);

  // A navigation unmounts even an in-flight panel without keeping route content alive.
  const Panel = active?.Panel;
  return active && Panel ? <Panel key={active.id} request={active.request} onClose={close} /> : null;
}
