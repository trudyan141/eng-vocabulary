import test from 'node:test';
import assert from 'node:assert/strict';
import { WordSilenceDetector } from '../src/lib/word-silence-detector';
test('word stop waits for actual signal, keeps a pause, then ends once after quiet tail', () => {
    const d = new WordSilenceDetector();
    for (let t = 0; t < 1000; t += 100) assert.equal(d.sample(0.0003, t), false);
    assert.equal(d.sample(0.015, 1000), false); assert.equal(d.sample(0.02, 1100), false);
    assert.equal(d.sample(0.0003, 1500), false); assert.equal(d.sample(0.012, 1600), false);
    assert.equal(d.sample(0.0003, 2300), false); assert.equal(d.sample(0.0003, 2600), true);
    assert.equal(d.sample(0, 2800), false);
});
test('steady background and isolated click never count as a completed spoken word', () => {
    const noise = new WordSilenceDetector(); for (let t = 0; t <= 5000; t += 100) assert.equal(noise.sample(0.01, t), false);
    const click = new WordSilenceDetector(); for (let t = 0; t <= 5000; t += 100) assert.equal(click.sample(t === 1000 ? 0.03 : 0.0002, t), false);
});
test('a word spoken immediately after permission can end without waiting for the hard cap', () => {
    const d=new WordSilenceDetector();for(const t of [100,200,300])assert.equal(d.sample(0.02,t),false);
    for(const t of [400,500,600,700,800,900,1000,1100])assert.equal(d.sample(0.0003,t),false);
    assert.equal(d.sample(0.0003,1200),true);
});
