import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import WebSocket, { WebSocketServer } from 'ws';
import { synthesizeEdge, synthesizeEdgeSegments, type EdgeSpeechOptions } from '../src/lib/edge-tts.server';

async function server(run: (url: string, wss: WebSocketServer) => Promise<void>) {
  const wss = new WebSocketServer({ host: '127.0.0.1', port: 0 });
  await once(wss, 'listening');
  try {
    const address = wss.address();
    assert.ok(address && typeof address !== 'string');
    await run(`ws://127.0.0.1:${address.port}`, wss);
  } finally {
    for (const client of wss.clients) client.terminate();
    await new Promise<void>(resolve => wss.close(() => resolve()));
  }
}
const audioFrame = (audio: Buffer, headers = 'Path:audio\r\nContent-Type:audio/mpeg\r\n') => {
  const head = Buffer.from(headers), size = Buffer.alloc(2);
  size.writeUInt16BE(head.length);
  return Buffer.concat([size, head, audio]);
};
const end = 'Path:turn.end\r\n\r\n';
const word = (text: string, offset: number) => `Path:audio.metadata\r\nContent-Type:application/json; charset=utf-8\r\n\r\n${JSON.stringify({ Metadata: [{ Type: 'WordBoundary', Data: { Offset: offset, Duration: 5000000, text: { Text: text } } }] })}`;
const fixture = 'A synthetic sentence with <tags> & punctuation.';
const settings = { voiceId: 'en-US-EmmaNeural', speed: 0.8, pitch: 1.1 };

test('direct Edge preserves voice/rate/pitch/text, connects only to Microsoft and collects complete audio', async () => {
  await server(async (url, wss) => {
    const messages: string[] = [];
    wss.on('connection', socket => socket.on('message', data => {
      messages.push(data.toString());
      if (!data.toString().includes('Path:ssml')) return;
      socket.send(word('Hello,', 12500000));
      socket.send(audioFrame(Buffer.from([1, 2])));
      socket.send(audioFrame(Buffer.from([3, 4])));
      socket.send(end);
    }));
    const result = await synthesizeEdge(fixture, settings, {
      createSocket: (target, options) => {
        const upstream = new URL(target);
        assert.equal(upstream.hostname, 'api.msedgeservices.com');
        assert.equal(upstream.pathname, '/tts/cognitiveservices/websocket/v1');
        assert.equal(upstream.searchParams.get('Sec-MS-GEC-Version'), '1-143.0.3650.75');
        assert.match(upstream.searchParams.get('Sec-MS-GEC')!, /^[A-F0-9]{64}$/);
        assert.match(String(options.headers?.['User-Agent']), /Edg\//);
        return new WebSocket(url);
      },
    });
    assert.deepEqual(result.audio, Buffer.from([1, 2, 3, 4]));
    assert.deepEqual(result.wordBoundaries, [{ text: 'Hello,', start: 1.25, end: 1.75 }]);
    assert.equal(messages.length, 2);
    assert.match(messages[0], /audio-24khz-48kbitrate-mono-mp3/);
    assert.match(messages[0], /"wordBoundaryEnabled":"true"/);
    assert.match(messages[1], /name="en-US-EmmaNeural"/);
    assert.match(messages[1], /rate="-20%"/);
    assert.match(messages[1], /pitch="\+5Hz"/);
    assert.match(messages[1], /A synthetic sentence with &lt;tags&gt; &amp; punctuation\./);
    assert.ok(result.timings.connectMs <= result.timings.firstAudioMs);
    assert.ok(result.timings.firstAudioMs <= result.timings.totalMs);
  });
});

test('interview segments make ordered single-voice requests and combine their MP3 frames', async () => {
  await server(async (url, wss) => {
    const ssmlMessages: string[] = [];
    wss.on('connection', socket => socket.on('message', data => {
      const message = data.toString();
      if (!message.includes('Path:ssml')) return;
      ssmlMessages.push(message);
      socket.send(word(ssmlMessages.length === 1 ? 'Tell' : 'I', 0));
      socket.send(audioFrame(Buffer.from(ssmlMessages.length === 1 ? [1, 2] : [3, 4])));
      socket.send(end);
    }));
    const result = await synthesizeEdgeSegments([
      { text: 'Tell me about yourself?', voiceId: 'en-GB-RyanNeural' },
      { text: 'I lead frontend teams & build products.', voiceId: 'en-US-AvaNeural' },
    ], { createSocket: (_target, options) => {
      assert.match(String(options.headers?.['User-Agent']), /Edg\//);
      return new WebSocket(url);
    } });
    assert.deepEqual(result.audio, Buffer.from([1, 2, 3, 4]));
    assert.deepEqual(result.wordBoundaries, [
      { text: 'Tell', start: 0, end: 0.5 },
      { text: 'I', start: 2 / 6000, end: 0.5 + 2 / 6000 },
    ]);
    assert.equal(ssmlMessages.length, 2);
    assert.match(ssmlMessages[0], /name="en-GB-RyanNeural"/);
    assert.match(ssmlMessages[0], /Tell me about yourself\?/);
    assert.doesNotMatch(ssmlMessages[0], /<voice[^>]+>.*<voice/);
    assert.doesNotMatch(ssmlMessages[0], /<break/);
    assert.match(ssmlMessages[1], /name="en-US-AvaNeural"/);
    assert.match(ssmlMessages[1], /I lead frontend teams &amp; build products\./);
    assert.doesNotMatch(ssmlMessages[1], /<break/);
    assert.ok(result.timings.connectMs >= 0);
  });
});

test('interview segments reject blank or invalid content before opening the Edge socket', async () => {
  const options: EdgeSpeechOptions = { createSocket: () => { throw Error('must not connect'); } };
  for (const segments of [
    [{ text: 'Question', voiceId: 'en-US-EmmaNeural' }],
    [null, { text: 'Answer', voiceId: 'en-US-AndrewNeural' }],
    [{ text: ' ', voiceId: 'en-US-EmmaNeural' }, { text: 'Answer', voiceId: 'en-US-AndrewNeural' }],
    [{ text: 'Question', voiceId: 'bad' }, { text: 'Answer', voiceId: 'en-US-AndrewNeural' }],
    [{ text: 'q'.repeat(12001), voiceId: 'en-US-EmmaNeural' }, { text: 'Answer', voiceId: 'en-US-AndrewNeural' }],
  ] as const) await assert.rejects(synthesizeEdgeSegments([...segments] as unknown as Parameters<typeof synthesizeEdgeSegments>[0], options), { code: 'invalid_input' });
});

test('a binary frame without turn.end is never accepted as a successful clip', async () => {
  await server(async (url, wss) => {
    wss.on('connection', socket => socket.on('message', data => {
      if (data.toString().includes('Path:ssml')) { socket.send(audioFrame(Buffer.from([1]))); socket.close(); }
    }));
    await assert.rejects(synthesizeEdge(fixture, settings, { createSocket: () => new WebSocket(url) }), { code: 'unavailable' });
  });
});

test('empty or malformed upstream audio fails closed without exposing server frames', async () => {
  for (const payload of [Buffer.from([0]), Buffer.from([0xff, 0xff]), audioFrame(Buffer.from([1]), 'Path:private-fixture\r\n')]) {
    await server(async (url, wss) => {
      wss.on('connection', socket => socket.on('message', data => {
        if (data.toString().includes('Path:ssml')) socket.send(payload);
      }));
      await assert.rejects(synthesizeEdge(fixture, settings, { createSocket: () => new WebSocket(url) }), error => {
        assert.ok(error instanceof Error);
        assert.equal((error as Error & { code: string }).code, 'invalid_audio');
        assert.ok(!error.message.includes('private-fixture'));
        return true;
      });
    });
  }
  await server(async (url, wss) => {
    wss.on('connection', socket => socket.on('message', data => { if (data.toString().includes('Path:ssml')) socket.send(end); }));
    await assert.rejects(synthesizeEdge(fixture, settings, { createSocket: () => new WebSocket(url) }), { code: 'empty_audio' });
  });
});

test('cancellation closes the actual upstream socket before or after the first audio frame', async () => {
  for (const sendAudio of [false, true]) await server(async (url, wss) => {
    const controller = new AbortController();
    let closed: Promise<unknown> | undefined;
    wss.on('connection', socket => {
      closed = once(socket, 'close');
      socket.on('message', data => {
        if (!data.toString().includes('Path:ssml')) return;
        if (sendAudio) socket.send(audioFrame(Buffer.from([1])));
        controller.abort();
      });
    });
    const result = synthesizeEdge(fixture, settings, { signal: controller.signal, createSocket: () => new WebSocket(url) });
    await assert.rejects(result, { name: 'AbortError' });
    await closed;
  });
  const controller = new AbortController(); controller.abort();
  await assert.rejects(synthesizeEdge(fixture, settings, { signal: controller.signal, createSocket: () => { throw Error('must not connect'); } }), { name: 'AbortError' });
});

test('deadline bounds an open silent socket and closes it', async () => {
  await server(async (url, wss) => {
    let closed: Promise<unknown> | undefined;
    wss.on('connection', socket => { closed = once(socket, 'close'); });
    await assert.rejects(synthesizeEdge(fixture, settings, { timeoutMs: 50, createSocket: () => new WebSocket(url) }), { code: 'timeout' });
    await closed;
  });
});

test('a rejected handshake has a safe error and no proxy retry', async () => {
  await server(async (url, wss) => {
    let calls = 0;
    wss.on('headers', (_headers, request) => { request.socket.destroy(); });
    await assert.rejects(synthesizeEdge(fixture, settings, { createSocket: () => { calls++; return new WebSocket(url); } }), { code: 'unavailable' });
    assert.equal(calls, 1);
  });
});

test('invalid text, voice, rate and oversized escaped input are rejected before connecting', async () => {
  const options: EdgeSpeechOptions = { createSocket: () => { throw Error('must not connect'); } };
  for (const [text, config] of [
    ['', settings], ['   ', settings], ['x'.repeat(12001), settings], ["'".repeat(12000), settings],
    [fixture, { ...settings, voiceId: 'en-US-EmmaNeural" />' }],
    [fixture, { ...settings, speed: NaN }], [fixture, { ...settings, speed: 0 }],
    [fixture, { ...settings, pitch: Infinity }],
  ] as const) await assert.rejects(synthesizeEdge(text, config, options), { code: 'invalid_input' });
});

test('a socket send failure is contained and never escapes as an uncaught server exception', async () => {
  await server(async (url) => {
    await assert.rejects(synthesizeEdge(fixture, settings, { timeoutMs: 100, createSocket: () => {
      const socket = new WebSocket(url);
      socket.send = () => { throw Error('private-send-fixture'); };
      return socket;
    } }), { code: 'unavailable' });
  });
});

test('segments with pauseAfterMs insert silent MPEG frames without adding SSML <break>', async () => {
  await server(async (url, wss) => {
    const ssmlMessages: string[] = [];
    wss.on('connection', socket => socket.on('message', data => {
      const message = data.toString();
      if (!message.includes('Path:ssml')) return;
      ssmlMessages.push(message);
      socket.send(word(ssmlMessages.length === 1 ? 'A.' : 'Next', 0));
      socket.send(audioFrame(Buffer.from(ssmlMessages.length === 1 ? [1, 2] : [3, 4])));
      socket.send(end);
    }));

    const result = await synthesizeEdgeSegments(
      [
        { text: 'A.', voiceId: 'en-US-AndrewNeural', pauseAfterMs: 240 },
        { text: 'She is typing.', voiceId: 'en-US-AndrewNeural' },
      ],
      { createSocket: () => new WebSocket(url) },
    );

    assert.equal(ssmlMessages.length, 2);
    assert.doesNotMatch(ssmlMessages[0], /<break/);
    assert.doesNotMatch(ssmlMessages[1], /<break/);

    // 240ms = 10 MPEG-2 Layer III frames * 144 bytes = 1440 silent bytes between [1, 2] and [3, 4]
    assert.equal(result.audio.length, 2 + 1440 + 2);
    assert.deepEqual([...result.audio.subarray(0, 2)], [1, 2]);
    assert.deepEqual([...result.audio.subarray(2, 6)], [0xff, 0xf3, 0x64, 0xc0]);
    assert.deepEqual([...result.audio.subarray(result.audio.length - 2)], [3, 4]);
    assert.ok(result.wordBoundaries[1].start > 0.24);
  });

  await assert.rejects(
    synthesizeEdgeSegments(
      [
        { text: 'A.', voiceId: 'en-US-AndrewNeural', pauseAfterMs: 6000 },
        { text: 'B.', voiceId: 'en-US-AndrewNeural' },
      ],
      { createSocket: () => { throw Error('must not connect'); } },
    ),
    { code: 'invalid_input' },
  );
});
