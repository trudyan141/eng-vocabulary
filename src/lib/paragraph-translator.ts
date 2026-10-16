/** Reader-local, bounded cache. Pending requests only survive within current + next. */
export function createParagraphTranslator(
  load: (text: string, signal: AbortSignal) => Promise<string>,
  now = Date.now,
) {
  const values = new Map<string, { value: string; expires: number }>();
  const pending = new Map<string, { controller: AbortController; promise: Promise<string> }>();
  const peek = (text: string) => {
    const entry = values.get(text);
    if (entry && entry.expires > now()) return entry.value;
    values.delete(text);
  };
  const retain = (texts: string[]) => {
    for (const [key, request] of pending) {
      if (!texts.includes(key)) {
        pending.delete(key);
        request.controller.abort();
      }
    }
  };
  return {
    peek, retain,
    cancel: () => retain([]),
    get(text: string): Promise<string> {
      const cached = peek(text);
      if (cached !== undefined) return Promise.resolve(cached);
      const existing = pending.get(text);
      if (existing) return existing.promise;
      const controller = new AbortController();
      const promise = load(text, controller.signal).then(value => {
        if (!controller.signal.aborted) {
          values.delete(text);
          values.set(text, { value, expires: now() + 300_000 });
          if (values.size > 100) values.delete(values.keys().next().value!);
        }
        return value;
      }).finally(() => {
        if (pending.get(text)?.controller === controller) pending.delete(text);
      });
      pending.set(text, { controller, promise });
      return promise;
    },
  };
}
