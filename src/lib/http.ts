/** A deadline bounds fetch + response body, not just the time to receive headers. */
export async function fetchJSON<T>(url: string, init: RequestInit = {}, timeoutMs = 8_000): Promise<{ response: Response; data: T }> {
  const signal = init.signal ? AbortSignal.any([init.signal, AbortSignal.timeout(timeoutMs)]) : AbortSignal.timeout(timeoutMs);
  const response = await fetch(url, { ...init, signal });
  const data = await response.json() as T;
  return { response, data };
}

export async function withDeadline<T>(work: Promise<T>, timeoutMs: number, signal?: AbortSignal): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let cancel: (() => void) | undefined;
  try {
    return await Promise.race([work, new Promise<never>((_, reject) => {
      cancel = () => reject(new DOMException('The request was cancelled.', 'AbortError'));
      if (signal?.aborted) { cancel(); return; }
      signal?.addEventListener('abort', cancel, { once: true });
      timer = setTimeout(() => reject(new DOMException('The request took too long.', 'TimeoutError')), timeoutMs);
    })]);
  } finally {
    clearTimeout(timer);
    if (cancel) signal?.removeEventListener('abort', cancel);
  }
}
