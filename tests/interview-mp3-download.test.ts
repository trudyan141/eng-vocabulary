import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  isLoopbackHostname, isSafeInterviewMp3Filename, MAX_INTERVIEW_MP3_BYTES, saveInterviewMp3,
} from '../src/lib/interview-mp3-download.server';

test('project MP3 output accepts loopback only and a single safe filename', () => {
  assert.equal(isLoopbackHostname('localhost'), true);
  assert.equal(isLoopbackHostname('127.0.0.1'), true);
  assert.equal(isLoopbackHostname('[::1]'), true);
  assert.equal(isLoopbackHostname('example.com'), false);
  assert.equal(isLoopbackHostname('192.168.1.10'), false);
  assert.equal(isSafeInterviewMp3Filename('tell-me-about-yourself-interview.mp3'), true);
  assert.equal(isSafeInterviewMp3Filename('../outside.mp3'), false);
  assert.equal(isSafeInterviewMp3Filename('Interview.mp3'), false);
});

test('project MP3 output creates a unique filename and preserves the supplied audio bytes', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'interview-mp3-'));
  try {
    const first = await saveInterviewMp3(directory, 'synthetic-interview.mp3', new Uint8Array([1, 2, 3]));
    const second = await saveInterviewMp3(directory, 'synthetic-interview.mp3', new Uint8Array([4, 5, 6]));
    assert.equal(first, 'synthetic-interview.mp3');
    assert.equal(second, 'synthetic-interview-2.mp3');
    assert.deepEqual(await readFile(path.join(directory, first)), Buffer.from([1, 2, 3]));
    assert.deepEqual(await readFile(path.join(directory, second)), Buffer.from([4, 5, 6]));
    assert.deepEqual((await readdir(directory)).sort(), [first, second].sort());
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('project MP3 output rejects empty or oversized audio before creating files', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'interview-mp3-limit-'));
  try {
    await assert.rejects(saveInterviewMp3(directory, 'empty.mp3', new Uint8Array()), RangeError);
    await assert.rejects(saveInterviewMp3(directory, 'large.mp3', new Uint8Array(MAX_INTERVIEW_MP3_BYTES + 1)), RangeError);
    assert.deepEqual(await readdir(directory), []);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
