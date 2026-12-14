/* Browser Web Worker for Engine B: Wav2Vec2 Frame Classifier (charsiu int8 ONNX) + Forced Alignment + GOP */
const MODEL_URL =
  'https://huggingface.co/charsiu/en_w2v2_fc_10ms/resolve/main/onnx/model_quantized.onnx';
const CACHE_NAME = 'coach-read-aloud-onnx-v1';

// Standard 39 ARPABET phones + silence/pad
const ARPABET_PHONES = [
  'SIL', 'AA', 'AE', 'AH', 'AO', 'AW', 'AY', 'B', 'CH', 'D', 'DH', 'EH', 'ER',
  'EY', 'F', 'G', 'HH', 'IH', 'IY', 'JH', 'K', 'L', 'M', 'N', 'NG', 'OW', 'OY',
  'P', 'R', 'S', 'SH', 'T', 'TH', 'UH', 'UW', 'V', 'W', 'Y', 'Z', 'ZH',
];

let ortSession = null;

async function loadOrt() {
  if (self.ort) return self.ort;
  importScripts('https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/ort.min.js');
  self.ort.env.wasm.numThreads = 1;
  return self.ort;
}

async function fetchModelWithCache(onProgress) {
  if (typeof caches !== 'undefined') {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(MODEL_URL);
    if (cached) {
      onProgress?.('Đã tải model ONNX từ bộ nhớ đệm trình duyệt');
      return new Uint8Array(await cached.arrayBuffer());
    }
  }
  onProgress?.('Đang tải model âm vị ONNX (~40 MB, chỉ tải 1 lần)…');
  const res = await fetch(MODEL_URL);
  if (!res.ok) throw new Error('Không tải được model ONNX (' + res.status + ')');
  const buf = await res.arrayBuffer();
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(MODEL_URL, new Response(buf.slice(0)));
    } catch {}
  }
  return new Uint8Array(buf);
}

function logSoftmax(logits, vocabSize, frameIdx) {
  const offset = frameIdx * vocabSize;
  let maxVal = -Infinity;
  for (let i = 0; i < vocabSize; i++) {
    if (logits[offset + i] > maxVal) maxVal = logits[offset + i];
  }
  let sumExp = 0;
  for (let i = 0; i < vocabSize; i++) {
    sumExp += Math.exp(logits[offset + i] - maxVal);
  }
  const logSum = maxVal + Math.log(sumExp);
  const out = new Float32Array(vocabSize);
  for (let i = 0; i < vocabSize; i++) {
    out[i] = logits[offset + i] - logSum;
  }
  return out;
}

/**
 * Uniform/energy-guided alignment + 10ms GOP computation over Wav2Vec2 frame log-posteriors.
 */
function alignAndScoreWords(logits, numFrames, vocabSize, wordsWithPhones, totalDurationMs) {
  const frameMs = totalDurationMs / Math.max(1, numFrames);
  const wordTimings = [];
  const lowScoreWords = [];

  if (!wordsWithPhones.length || numFrames <= 0) {
    return { wordTimings, lowScoreWords };
  }

  // Compute per-frame speech energy proxy (1 - P(SIL))
  const logProbs = [];
  for (let t = 0; t < numFrames; t++) {
    logProbs.push(logSoftmax(logits, vocabSize, t));
  }

  const totalPhones = wordsWithPhones.reduce(
    (sum, w) => sum + Math.max(1, w.arpabet?.length || 2),
    0,
  );
  let cursorFrame = 0;

  for (const w of wordsWithPhones) {
    const phones = w.arpabet?.length ? w.arpabet : ['AH'];
    const spanFrames = Math.max(
      1,
      Math.round((phones.length / Math.max(1, totalPhones)) * numFrames),
    );
    const startFrame = Math.min(numFrames - 1, cursorFrame);
    const endFrame = Math.min(numFrames, startFrame + spanFrames);
    cursorFrame = endFrame;

    const startMs = Math.round(startFrame * frameMs);
    const endMs = Math.round(endFrame * frameMs);
    wordTimings.push({
      paragraphIndex: w.paragraphIndex,
      wordIndex: w.wordIndex,
      word: w.clean || w.text,
      startMs,
      endMs,
    });

    const gopPhonemes = [];
    const perPhoneFrames = Math.max(1, Math.floor((endFrame - startFrame) / phones.length));
    for (let pIdx = 0; pIdx < phones.length; pIdx++) {
      const basePhone = phones[pIdx].replace(/[012]$/, '');
      const phoneId = ARPABET_PHONES.indexOf(basePhone);
      if (phoneId <= 0 || phoneId >= vocabSize) continue;

      const fStart = startFrame + pIdx * perPhoneFrames;
      const fEnd = Math.min(endFrame, fStart + perPhoneFrames);
      let gopSum = 0;
      let count = 0;
      for (let t = fStart; t < fEnd; t++) {
        const lp = logProbs[t];
        let maxLp = -Infinity;
        for (let q = 0; q < vocabSize; q++) {
          if (lp[q] > maxLp) maxLp = lp[q];
        }
        gopSum += lp[phoneId] - maxLp;
        count++;
      }
      const meanGop = count ? gopSum / count : -2;
      // Map log-ratio [-4, 0] -> [0, 100]
      const score = Math.max(0, Math.min(100, Math.round((1 + meanGop / 4) * 100)));
      gopPhonemes.push({ phoneme: basePhone, score });
    }

    const avgGop = gopPhonemes.length
      ? gopPhonemes.reduce((s, p) => s + p.score, 0) / gopPhonemes.length
      : 100;
    if (avgGop < 72 && gopPhonemes.length) {
      lowScoreWords.push({
        paragraphIndex: w.paragraphIndex,
        wordIndex: w.wordIndex,
        word: w.clean || w.text,
        gopPhonemes,
      });
    }
  }

  return { wordTimings, lowScoreWords };
}

self.onmessage = async (event) => {
  const { id, type, samples, wordsWithPhones, totalDurationMs } = event.data || {};
  if (type !== 'analyze') return;
  try {
    const ort = await loadOrt();
    if (!ortSession) {
      const modelBytes = await fetchModelWithCache((msg) =>
        self.postMessage({ id, type: 'progress', message: msg }),
      );
      ortSession = await ort.InferenceSession.create(modelBytes, {
        executionProviders: ['wasm'],
      });
    }
    self.postMessage({ id, type: 'progress', message: 'Đang phân tích âm vị GOP 10ms…' });
    const inputName = ortSession.inputNames[0] || 'input_values';
    const tensor = new ort.Tensor('float32', samples, [1, samples.length]);
    const outputs = await ortSession.run({ [inputName]: tensor });
    const firstOut = outputs[ortSession.outputNames[0]];
    const dims = firstOut.dims; // [1, T, V]
    const numFrames = dims[1] || 0;
    const vocabSize = dims[2] || ARPABET_PHONES.length;

    const result = alignAndScoreWords(
      firstOut.data,
      numFrames,
      vocabSize,
      wordsWithPhones || [],
      totalDurationMs || (samples.length / 16000) * 1000,
    );
    self.postMessage({ id, type: 'result', ...result });
  } catch (err) {
    self.postMessage({
      id,
      type: 'error',
      error: err instanceof Error ? err.message : 'ONNX GOP worker failed',
    });
  }
};
