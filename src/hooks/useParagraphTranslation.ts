'use client';
import { useEffect, useState } from 'react';
import { createAsyncCache } from '@/lib/async-cache';
import { validateTranslation } from '@/lib/translation-response';

const translations = createAsyncCache<string>(100);

export function useParagraphTranslation(text: string | undefined, enabled: boolean) {
  const [state, setState] = useState<{ text: string; value: string | null; loading: boolean }>({ text: '', value: null, loading: false });
  useEffect(() => {
    if (!enabled || !text) return;
    let active = true;
    const load = async () => {
      setState({ text, value: null, loading: true });
      try {
        const value = await translations.get(text, async () => {
          const response = await fetch('/api/translate', { method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, from: 'en', to: 'vi' }), signal: AbortSignal.timeout(15_000) });
          if (!response.ok) throw new Error('Translation unavailable');
          const result = await response.json();
          return validateTranslation(result.translated, text);
        });
        if (active) setState({ text, value, loading: false });
      } catch { if (active) setState({ text, value: 'Chưa dịch được đoạn này. Hãy tắt rồi bật lại Dịch để thử lại.', loading: false }); }
    };
    void load();
    return () => { active = false; };
  }, [text, enabled]);
  const matches = enabled && state.text === text;
  return { translation: matches ? state.value : null, loading: Boolean(matches && state.loading) };
}
