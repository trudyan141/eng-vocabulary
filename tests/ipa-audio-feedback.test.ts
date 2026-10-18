import test from 'node:test';
import assert from 'node:assert/strict';
import { POST } from '../src/app/api/speaking/ipa/assess/route';
const req = (patch = {}, headers = {}) => new Request('http://localhost/api/speaking/ipa/assess', { method: 'POST', headers: { 'x-gemini-api-key': 'synthetic-key', 'x-gemini-model': 'gemini-2.5-flash', ...headers }, body: JSON.stringify({ consent: true, audio: 'eA==', mimeType: 'audio/webm', durationMs: 1400, referenceText: 'sit', targetSound: 'ɪ', ...patch }) });
test('IPA sends actual inline audio and word/sound to selected Gemini, preserves insufficient and no acoustic score', async () => {
    const before = globalThis.fetch; let quality = 'usable'; let calls = 0;
    globalThis.fetch = async (url, options) => { calls++; assert.match(String(url), /gemini-2.5-flash:generateContent/); const b = JSON.parse(String(options?.body)); assert.deepEqual(b.contents[0].parts[1].inlineData, { mimeType: 'audio/webm', data: 'eA==' }); assert.match(b.contents[0].parts[0].text, /IPA|single.word/); assert.match(b.contents[0].parts[0].text, /sit/); assert.match(b.contents[0].parts[0].text, /ɪ/); return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify({ quality, feedback: 'Synthetic feedback: try a short relaxed vowel.', practiceScore: quality === 'usable' ? 85 : null }) }] } }] }); };
    try { for (quality of ['usable', 'insufficient']) { const r = await POST(req()); assert.equal(r.status, 200); const b = await r.json(); assert.equal(b.quality, quality); assert.equal(b.pronunciation, null); assert.equal(b.rubricVersion, 'ipa-audio-2'); assert.equal(b.practiceScore, quality === 'usable' ? 85 : null); assert.equal(b.model, 'gemini-2.5-flash'); } assert.equal(calls, 2); } finally { globalThis.fetch = before; }
});
test('IPA rejects missing consent/invalid metadata before any provider call; quota does not switch model', async () => {
    const before = globalThis.fetch; let calls = 0; globalThis.fetch = async () => { calls++; return Response.json({ error: { message: 'Synthetic quota' } }, { status: 429 }); };
    try { for (const patch of [{ consent: false }, { targetSound: '' }, { durationMs: 16000 }, { audio: '???' }, { mimeType: 'video/mp4' }]) assert.equal((await POST(req(patch))).status, 422); assert.equal(calls, 0); const r = await POST(req()); assert.equal(r.status, 429); assert.equal((await r.json()).error.code, 'quota'); assert.equal(calls, 1); } finally { globalThis.fetch = before; }
});

test('IPA client retains insufficient feedback and blocks consent/key/aborted requests without uploading', async () => {
    const { requestIpaAudioFeedback } = await import('../src/lib/ipa-audio-feedback');
    const before = globalThis.fetch; let calls = 0;
    globalThis.fetch = async (_url, options) => { calls++; const body = JSON.parse(String(options?.body)); assert.equal(body.referenceText, 'sit'); assert.equal(body.audio, 'eA=='); assert.equal(body.mimeType, 'audio/webm'); assert.equal(new Headers(options?.headers).get('x-gemini-model'), 'gemini-2.5-flash'); return Response.json({ quality: 'insufficient', reason: 'Synthetic: too quiet.', provider: 'Gemini', model: 'gemini-2.5-flash', assessedAt: 1, pronunciation: null, fluency: null, prosody: null, practiceScore: null, rubricVersion: 'ipa-audio-2' }); };
    const input = { audio: new Blob(['x'], { type: 'audio/webm;codecs=opus' }), durationMs: 1400, word: 'sit', targetSound: 'ɪ', consent: true }, signal = new AbortController().signal;
    try { await assert.rejects(requestIpaAudioFeedback({ ...input, consent: false }, 'synthetic', 'gemini-2.5-flash', signal)); await assert.rejects(requestIpaAudioFeedback(input, '', 'gemini-2.5-flash', signal)); await assert.rejects(requestIpaAudioFeedback(input, 'synthetic', 'gemini-2.5-flash', AbortSignal.abort())); assert.equal(calls, 0); const result = await requestIpaAudioFeedback(input, 'synthetic', 'gemini-2.5-flash', signal); assert.equal(result.quality, 'insufficient'); assert.equal(calls, 1); } finally { globalThis.fetch = before; }
});

test('IPA never accepts missing, fabricated or out-of-range practice scores',async()=>{
 const original=globalThis.fetch;
 try{for(const practiceScore of [undefined,-1,101,NaN,50.5,null]){globalThis.fetch=async()=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify({quality:'usable',feedback:'Synthetic',practiceScore})}]}}]});assert.equal((await POST(req())).status,422);}}
 finally{globalThis.fetch=original;}
});
