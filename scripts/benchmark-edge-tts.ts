/** Live benchmark with fixed synthetic text only; never reads settings, keys or learner data. */
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { synthesizeEdge } from '../src/lib/edge-tts.server';

const fixtures = [
  { id: 'reply-short', text: 'Good morning! Would you like a table by the window, or would you prefer to sit outside?' },
  { id: 'listening-opening', text: 'A student told a funny story at school. ' + 'The teacher smiled as the class listened to the story. '.repeat(3) },
  { id: 'listening-long', text: 'A student told a funny story at school. ' + 'The teacher smiled as the class listened to the story. '.repeat(10) },
];
const args = process.argv.slice(2);
const flag = (name: string, fallback: string) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const mode = flag('--mode', 'compare');
const runs = Number(flag('--runs', '3'));
const voice = flag('--voice', 'en-US-EmmaNeural');
const baseURL = flag('--url', 'http://127.0.0.1:3192');
const output = resolve(flag('--output', '.local/edge-tts-step1/benchmark.json'));
if (!['compare', 'api'].includes(mode) || !Number.isInteger(runs) || runs < 1 || runs > 10) throw Error('Use --mode compare|api --runs 1..10.');
if (mode === 'api' && !['127.0.0.1', 'localhost', '[::1]'].includes(new URL(baseURL).hostname)) throw Error('API benchmark requires an isolated local preview.');
if (!output.includes(`${process.cwd()}/.local/`)) throw Error('Write benchmark output inside the ignored .local directory.');

type Row = { round: number; fixture: string; chars: number; transport: string; result: string; totalMs: number; bytes: number; headersMs?: number; connectMs?: number; firstAudioMs?: number; serverTiming?: string | null; status?: number };
const rows: Row[] = [];
const metadata = {
  runtime: process.version, mode, runs, voice, speed: 1, pitch: 1, deadlineMs: 15000,
  fixtureHashes: Object.fromEntries(fixtures.map(f => [f.id, createHash('sha256').update(f.text).digest('hex')])),
  limits: 'Live synthetic requests. Provider completion is not audible browser startup. No cache or physical device measurement. Small sample; no p95 or universal speedup claim.',
};
async function main() {
await mkdir(dirname(output), { recursive: true });
for (let round = 1; round <= runs; round++) for (const fixture of fixtures) {
  const transports = mode === 'api' ? ['api'] : round % 2 ? ['legacy-proxy', 'direct'] : ['direct', 'legacy-proxy'];
  for (const transport of transports) {
    const started = performance.now();
    const row: Row = { round, fixture: fixture.id, chars: fixture.text.length, transport, result: 'pending', totalMs: 0, bytes: 0 };
    const signal = AbortSignal.timeout(15000);
    try {
      if (transport === 'direct') {
        const result = await synthesizeEdge(fixture.text, { voiceId: voice, speed: 1, pitch: 1 }, { signal });
        row.bytes = result.audio.length;
        Object.assign(row, result.timings);
      } else {
        // Reproduces @hocgin/edge-tts@1.0.30's unconditional JSON/base64 proxy path.
        const response = await fetch(transport === 'api' ? `${baseURL}/api/tts/edge` : 'https://bun.hocgin.top/speak', {
          method: 'POST', signal,
          ...(transport === 'api' ? { headers: { 'Content-Type': 'application/json' } } : {}),
          body: JSON.stringify(transport === 'api' ? { text: fixture.text, voiceId: voice, speed: 1, pitch: 1 } : { text: fixture.text, voice, rate: '+0%', pitch: '+0Hz', volume: '+0%' }),
        });
        row.headersMs = Math.round(performance.now() - started);
        row.status = response.status;
        row.serverTiming = response.headers.get('server-timing');
        if (!response.ok) { await response.body?.cancel(); throw Error('provider-error'); }
        if (transport === 'api') row.bytes = (await response.arrayBuffer()).byteLength;
        else {
          const data = await response.json();
          if (typeof data?.data?.audioBase64 !== 'string') throw Error('invalid-payload');
          row.bytes = Buffer.from(data.data.audioBase64, 'base64').length;
        }
      }
      row.result = row.bytes ? 'ok' : 'empty';
    } catch {
      row.result = signal.aborted ? 'timeout' : 'provider-error';
    }
    row.totalMs = Math.round(performance.now() - started);
    rows.push(row);
    await writeFile(output, JSON.stringify({ ...metadata, rows }, null, 2) + '\n');
    console.log(JSON.stringify(row));
  }
}
for (const fixture of fixtures) for (const transport of [...new Set(rows.map(row => row.transport))]) {
  const sample = rows.filter(row => row.fixture === fixture.id && row.transport === transport);
  const times = sample.filter(row => row.result === 'ok').map(row => row.totalMs).sort((a, b) => a - b);
  const middle = Math.floor(times.length / 2);
  const medianMs = !times.length ? null : times.length % 2 ? times[middle] : (times[middle - 1] + times[middle]) / 2;
  console.log(JSON.stringify({ fixture: fixture.id, transport, success: times.length, attempts: sample.length, medianMs, rangeMs: times.length ? [times[0], times.at(-1)] : null }));
}
if (rows.some(row => row.result !== 'ok')) process.exitCode = 1;
}
void main().catch(() => { console.error('Benchmark failed. No provider body was logged.'); process.exitCode = 1; });
