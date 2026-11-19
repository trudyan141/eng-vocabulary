export const MAX_MP3_LYRICS_CHARS = 24000;
const MAX_ID3_TAG_BYTES = 1024 * 1024;
const TIMING_OWNER = 'coachmyenglish.karaoke.word-timings';
export interface Mp3KaraokeTiming { start: number; end: number }

function synchsafe(value: number): number[] {
  if (!Number.isSafeInteger(value) || value < 0 || value > 0x0fffffff) throw new Error('MP3 lyric tag is too large.');
  return [(value >> 21) & 0x7f, (value >> 14) & 0x7f, (value >> 7) & 0x7f, value & 0x7f];
}

function readSynchsafe(bytes: Uint8Array, offset: number) {
  return (bytes[offset] << 21) | (bytes[offset + 1] << 14) | (bytes[offset + 2] << 7) | bytes[offset + 3];
}

function readFrameSize(bytes: Uint8Array, offset: number, version: number) {
  if (version === 4) return readSynchsafe(bytes, offset);
  return (bytes[offset] * 0x1000000) + (bytes[offset + 1] << 16) + (bytes[offset + 2] << 8) + bytes[offset + 3];
}

function frameText(bytes: Uint8Array, encoding: number, start: number) {
  const decoder = encoding === 0 ? new TextDecoder('iso-8859-1')
    : encoding === 1 ? new TextDecoder('utf-16')
      : encoding === 2 ? new TextDecoder('utf-16be')
        : encoding === 3 ? new TextDecoder('utf-8') : null;
  if (!decoder) return '';
  return decoder.decode(bytes.subarray(start)).replace(/\0+$/u, '').trim();
}

function lyricTextFromFrame(frame: Uint8Array) {
  if (frame.length < 5) return '';
  const encoding = frame[0];
  let textStart = 4;
  if (encoding === 1 || encoding === 2) {
    while (textStart + 1 < frame.length && (frame[textStart] !== 0 || frame[textStart + 1] !== 0)) textStart += 2;
    textStart += 2;
  } else {
    while (textStart < frame.length && frame[textStart] !== 0) textStart += 1;
    textStart += 1;
  }
  return frameText(frame, encoding, Math.min(textStart, frame.length));
}

/** Create an ID3v2.4 USLT (unsynchronized lyrics) tag in UTF-8. */
export function createId3LyricsTag(script: string) {
  if (!script.trim() || script.length > MAX_MP3_LYRICS_CHARS) throw new Error('MP3 script is empty or too long.');
  const lyrics = new TextEncoder().encode(script);
  const frameBody = new Uint8Array(5 + lyrics.length);
  frameBody.set([3, 0x65, 0x6e, 0x67, 0]); // UTF-8, English, empty descriptor
  frameBody.set(lyrics, 5);
  const frameHeader = new Uint8Array(10);
  frameHeader.set([0x55, 0x53, 0x4c, 0x54]); // USLT
  frameHeader.set(synchsafe(frameBody.length), 4);
  const tagSize = frameHeader.length + frameBody.length;
  if (tagSize > MAX_ID3_TAG_BYTES) throw new Error('MP3 script tag is too large.');
  const tag = new Uint8Array(10 + tagSize);
  tag.set([0x49, 0x44, 0x33, 4, 0, 0]); // ID3v2.4, no flags
  tag.set(synchsafe(tagSize), 6);
  tag.set(frameHeader, 10);
  tag.set(frameBody, 20);
  return tag;
}

function createFrame(id: string, body: Uint8Array) {
  const header = new Uint8Array(10);
  header.set(new TextEncoder().encode(id));
  header.set(synchsafe(body.length), 4);
  return new Uint8Array([...header, ...body]);
}

function createTag(frames: Uint8Array[]) {
  const size = frames.reduce((total, frame) => total + frame.length, 0);
  if (size > MAX_ID3_TAG_BYTES) throw new Error('MP3 metadata is too large.');
  const tag = new Uint8Array(10 + size);
  tag.set([0x49, 0x44, 0x33, 4, 0, 0]);
  tag.set(synchsafe(size), 6);
  let offset = 10;
  for (const frame of frames) { tag.set(frame, offset); offset += frame.length; }
  return tag;
}

/** Store exact Edge word positions in a compact private ID3 frame alongside the lyrics. */
export function createId3KaraokeTimingTag(timings: Array<Mp3KaraokeTiming | null>) {
  if (!timings.length || timings.length > 12000) throw new Error('MP3 timing data is empty or too large.');
  const compact = timings.map(timing => timing && Number.isFinite(timing.start) && Number.isFinite(timing.end) && timing.start >= 0 && timing.end > timing.start
    ? [Math.round(timing.start * 1000), Math.round(timing.end * 1000)] : null);
  if (!compact.some(Boolean)) throw new Error('MP3 timing data is empty.');
  const owner = new TextEncoder().encode(TIMING_OWNER);
  const json = new TextEncoder().encode(JSON.stringify(compact));
  const body = new Uint8Array(owner.length + 1 + json.length);
  body.set(owner); body.set(json, owner.length + 1);
  return createTag([createFrame('PRIV', body)]);
}

function forEachFrame(bytes: Uint8Array, visit: (id: string, start: number, end: number, flags: number) => boolean) {
  if (bytes.length < 10 || bytes[0] !== 0x49 || bytes[1] !== 0x44 || bytes[2] !== 0x33) return;
  const version = bytes[3], flags = bytes[5], tagSize = readSynchsafe(bytes, 6);
  if ((version !== 3 && version !== 4) || flags & 0xc0 || tagSize <= 0 || tagSize > MAX_ID3_TAG_BYTES || tagSize + 10 > bytes.length) return;
  const end = 10 + tagSize;
  let offset = 10;
  while (offset + 10 <= end) {
    const id = String.fromCharCode(...bytes.subarray(offset, offset + 4));
    if (!/^[A-Z0-9]{4}$/u.test(id) || id === '\0\0\0\0') break;
    const size = readFrameSize(bytes, offset + 4, version), frameStart = offset + 10, frameEnd = frameStart + size;
    if (!Number.isSafeInteger(size) || size <= 0 || frameEnd > end) break;
    if (!visit(id, frameStart, frameEnd, bytes[offset + 9])) break;
    offset = frameEnd;
  }
}

/** Extract this app's exact word intervals from an MP3; unrelated files return null. */
export function extractId3KaraokeTimings(bytes: Uint8Array): Array<Mp3KaraokeTiming | null> | null {
  let result: Array<Mp3KaraokeTiming | null> | null = null;
  forEachFrame(bytes, (id, start, end, flags) => {
    if (id !== 'PRIV' || flags & 0x0c) return true;
    const frame = bytes.subarray(start, end), separator = frame.indexOf(0);
    if (separator < 0 || new TextDecoder().decode(frame.subarray(0, separator)) !== TIMING_OWNER) return true;
    try {
      const parsed: unknown = JSON.parse(new TextDecoder().decode(frame.subarray(separator + 1)));
      if (!Array.isArray(parsed) || !parsed.length || parsed.length > 12000) return true;
      const validated = parsed.map(pair => {
        if (pair === null) return null;
        if (!Array.isArray(pair) || pair.length !== 2 || !Number.isSafeInteger(pair[0]) || !Number.isSafeInteger(pair[1]) || pair[0] < 0 || pair[1] <= pair[0]) return null;
        return { start: pair[0] / 1000, end: pair[1] / 1000 };
      });
      if (validated.some(Boolean)) result = validated;
    } catch { /* Malformed optional metadata leaves the track usable without exact timing. */ }
    return true;
  });
  return result;
}

/** Read the first ID3 unsynchronized-lyrics frame, including tags made by this app. */
export function extractId3Lyrics(bytes: Uint8Array): string | null {
  if (bytes.length < 10 || bytes[0] !== 0x49 || bytes[1] !== 0x44 || bytes[2] !== 0x33) return null;
  const version = bytes[3];
  if (version !== 3 && version !== 4) return null;
  const flags = bytes[5];
  if (flags & 0xc0) return null; // Unsupported unsynchronization or extended header.
  const tagSize = readSynchsafe(bytes, 6);
  if (tagSize <= 0 || tagSize > MAX_ID3_TAG_BYTES || tagSize + 10 > bytes.length) return null;
  const end = 10 + tagSize;
  let offset = 10;
  while (offset + 10 <= end) {
    const id = String.fromCharCode(...bytes.subarray(offset, offset + 4));
    if (!/^[A-Z0-9]{4}$/u.test(id) || id === '\0\0\0\0') break;
    const size = readFrameSize(bytes, offset + 4, version);
    const frameFlags = bytes[offset + 9];
    const start = offset + 10;
    const frameEnd = start + size;
    if (!Number.isSafeInteger(size) || size <= 0 || frameEnd > end) break;
    if (id === 'USLT' && !(frameFlags & 0x0c)) {
      const script = lyricTextFromFrame(bytes.subarray(start, frameEnd));
      if (script && script.length <= MAX_MP3_LYRICS_CHARS) return script;
    }
    offset = frameEnd;
  }
  return null;
}

function existingTagEnd(bytes: Uint8Array) {
  if (bytes.length < 10 || bytes[0] !== 0x49 || bytes[1] !== 0x44 || bytes[2] !== 0x33) return 0;
  const size = readSynchsafe(bytes, 6);
  const end = 10 + size + ((bytes[5] & 0x10) ? 10 : 0);
  return size <= MAX_ID3_TAG_BYTES && end <= bytes.length ? end : 0;
}

/** Embed the script in the MP3 so it travels with the downloaded audio file. */
export async function embedId3Lyrics(audio: Blob, script: string) {
  if (audio.size === 0) throw new Error('MP3 audio is empty.');
  const source = new Uint8Array(await audio.arrayBuffer());
  const offset = existingTagEnd(source);
  const preserved: Uint8Array[] = [];
  if (offset) forEachFrame(source, (id, start, end) => {
    if (id !== 'USLT') preserved.push(source.slice(start - 10, end));
    return true;
  });
  const lyricsTag = createId3LyricsTag(script);
  const tag = createTag([...preserved, lyricsTag.subarray(10)]);
  const output = new Uint8Array(tag.length + source.length - offset);
  output.set(tag);
  output.set(source.subarray(offset), tag.length);
  return new Blob([output.buffer], { type: 'audio/mpeg' });
}

/** Read only a bounded prefix of a local audio file; no audio is uploaded. */
export async function readMp3Lyrics(file: Blob) {
  if (file.size < 10) return null;
  const prefix = new Uint8Array(await file.slice(0, MAX_ID3_TAG_BYTES + 10).arrayBuffer());
  return extractId3Lyrics(prefix);
}

export async function readMp3KaraokeTimings(file: Blob) {
  if (file.size < 10) return null;
  const prefix = new Uint8Array(await file.slice(0, MAX_ID3_TAG_BYTES + 10).arrayBuffer());
  return extractId3KaraokeTimings(prefix);
}
