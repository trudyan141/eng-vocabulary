import { open, mkdir, unlink } from 'node:fs/promises';
import path from 'node:path';

export const MAX_INTERVIEW_MP3_BYTES = 25 * 1024 * 1024;
const safeMp3Filename = /^[a-z0-9](?:[a-z0-9-]{0,82})\.mp3$/;

export function isLoopbackHostname(hostname: string) {
  const normalized = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  return normalized === 'localhost' || normalized === '127.0.0.1' || normalized === '::1';
}

export function isSafeInterviewMp3Filename(filename: string) {
  return safeMp3Filename.test(filename);
}

export async function saveInterviewMp3(directory: string, filename: string, audio: Uint8Array) {
  if (!isSafeInterviewMp3Filename(filename)) throw new TypeError('Invalid MP3 filename.');
  if (!audio.byteLength || audio.byteLength > MAX_INTERVIEW_MP3_BYTES) throw new RangeError('Invalid MP3 size.');

  await mkdir(directory, { recursive: true, mode: 0o700 });
  const extension = path.extname(filename);
  const stem = path.basename(filename, extension);

  for (let suffix = 1; suffix <= 100; suffix++) {
    const candidate = suffix === 1 ? filename : `${stem}-${suffix}${extension}`;
    const outputPath = path.join(directory, candidate);
    let handle: Awaited<ReturnType<typeof open>>;
    try {
      handle = await open(outputPath, 'wx', 0o600);
    } catch (cause) {
      if (cause && typeof cause === 'object' && 'code' in cause && cause.code === 'EEXIST') continue;
      throw cause;
    }
    try {
      await handle.writeFile(audio);
      return candidate;
    } catch (cause) {
      await handle.close().catch(() => undefined);
      await unlink(outputPath).catch(() => undefined);
      throw cause;
    } finally {
      await handle.close().catch(() => undefined);
    }
  }

  throw new Error('Could not allocate a unique MP3 filename.');
}
