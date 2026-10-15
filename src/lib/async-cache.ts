/** Bounded browser-side resource cache; concurrent consumers share one request. */
export function createAsyncCache<T>(limit = 100, ttl = 5 * 60_000) {
  const values = new Map<string, { value: T; expires: number }>();
  const pending = new Map<string, Promise<T>>();
  return {
    get(key: string, load: () => Promise<T>): Promise<T> {
      const cached = values.get(key);
      if (cached && cached.expires > Date.now()) return Promise.resolve(cached.value);
      if (pending.has(key)) return pending.get(key)!;
      const request = load().then(value => {
        values.delete(key);
        values.set(key, { value, expires: Date.now() + ttl });
        if (values.size > limit) values.delete(values.keys().next().value!);
        return value;
      }).finally(() => pending.delete(key));
      pending.set(key, request);
      return request;
    },
  };
}
