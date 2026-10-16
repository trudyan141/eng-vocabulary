'use client';
import { useEffect, useMemo, useState } from 'react';
import { createParagraphTranslator } from '@/lib/paragraph-translator';
import { translateToVietnamese } from '@/services/translation';
import { useSettings } from '@/hooks/useSettings';

export function useParagraphTranslation(text: string | undefined, enabled: boolean, nextText?: string) {
  const { settings, loading: settingsLoading } = useSettings();
  const { geminiApiKey, geminiSkillsModel } = settings;
  const client = useMemo(() => createParagraphTranslator((value, signal) =>
    translateToVietnamese(value, signal, { geminiApiKey, geminiSkillsModel })), [geminiApiKey, geminiSkillsModel]);
  const [state, setState] = useState<{ client: typeof client; text: string; value: string | null; loading: boolean } | null>(null);
  const active = enabled && !settingsLoading;

  useEffect(() => () => client.cancel(), [client, active]);
  useEffect(() => {
    if (!active || !text) return;
    let current = true;
    client.retain(nextText ? [text, nextText] : [text]);
    const cached = client.peek(text);
    const load = async () => {
      setState({ client, text, value: cached ?? null, loading: cached === undefined });
      try {
        const value = await client.get(text);
        if (!current) return;
        setState({ client, text, value, loading: false });
        // Prioritize the visible paragraph; warm only one upcoming paragraph after success.
        if (nextText && nextText !== text) void client.get(nextText).catch(() => {});
      } catch (error) {
        if (current) setState({ client, text, value: error instanceof Error ? error.message : 'Chưa dịch được bằng Gemini. Tắt/bật Dịch để thử lại.', loading: false });
      }
    };
    void load();
    return () => { current = false; };
  }, [text, nextText, active, client]);

  const cached = active && text ? client.peek(text) : undefined;
  const matches = active && state?.client === client && state.text === text;
  return { translation: cached ?? (matches ? state.value : null), loading: Boolean(active && text && cached === undefined && (!matches || state.loading)) };
}
