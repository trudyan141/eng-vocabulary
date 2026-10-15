import type { DictionaryEntry } from '@/types';
import { fetchJSON } from '@/lib/http';

type DictionaryResponse = { response: Response; data: DictionaryEntry[] & { error?: string } };
export class DictionaryRequestError extends Error {}

// The public API allows browser requests. Avoid making Vercel's connection to it
// a single point of failure; the same-origin proxy still helps restricted clients.
export async function requestDictionary(word: string, signal?: AbortSignal): Promise<DictionaryResponse> {
  const owner = new AbortController();
  const deadline = AbortSignal.timeout(6_000);
  const requestSignal = AbortSignal.any([owner.signal, deadline, ...(signal ? [signal] : [])]);
  const encoded = encodeURIComponent(word.toLowerCase().trim());
  const request = async (url: string): Promise<DictionaryResponse> => {
    requestSignal.throwIfAborted();
    const result = await fetchJSON<DictionaryResponse['data']>(url, { signal: requestSignal }, 6_000);
    if (result.response.status === 404) return result;
    if (!result.response.ok) throw new DictionaryRequestError('The dictionary is unavailable. Please try again.');
    if (!Array.isArray(result.data) || !result.data.length || result.data.some(entry =>
      typeof entry?.word !== 'string' || !entry.word || !Array.isArray(entry.phonetics) || !Array.isArray(entry.meanings)
    )) throw new DictionaryRequestError('The dictionary returned an invalid result. Please try again.');
    return result;
  };

  let startProxy!: () => void;
  const proxyReady = new Promise<void>(resolve => { startProxy = resolve; });
  const timer = setTimeout(startProxy, 800);
  const proxy = proxyReady.then(() => request(`/api/dictionary?word=${encoded}`));
  const direct = request(`https://api.dictionaryapi.dev/api/v2/entries/en/${encoded}`).catch(error => {
    startProxy(); // Network/CORS errors should not wait for the hedge timer.
    throw error;
  });
  try {
    return await Promise.any([direct, proxy]);
  } catch (error) {
    if (requestSignal.aborted) throw requestSignal.reason;
    if (error instanceof AggregateError) throw error.errors.find(reason => reason instanceof DictionaryRequestError) || error.errors[0];
    throw error;
  } finally {
    clearTimeout(timer);
    owner.abort(); // Cancel the losing request and prevent a delayed proxy start.
    startProxy();
  }
}
