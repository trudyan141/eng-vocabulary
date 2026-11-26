import type { ToeicQuestion, ToeicQuestionGroup, ToeicPart } from '@/types/toeic';

/**
 * YouTube video IDs for official ETS 2024 Test 01 Listening sections (Public verified stream)
 */
export const ETS_2024_TEST_01_YOUTUBE: Record<number, { videoId: string; title: string }> = {
  1: { videoId: '2V1Ev4fQjmw', title: 'ETS TOEIC 2024 - Test 01 (Part 1 Photographs)' },
  2: { videoId: '2V1Ev4fQjmw', title: 'ETS TOEIC 2024 - Test 01 (Part 2 Question - Response)' },
  3: { videoId: '2V1Ev4fQjmw', title: 'ETS TOEIC 2024 - Test 01 (Part 3 Conversations)' },
  4: { videoId: '2V1Ev4fQjmw', title: 'ETS TOEIC 2024 - Test 01 (Part 4 Short Talks)' },
};

/**
 * Exact question timestamps and duration in seconds for ETS 2024 Test 01.
 * Starts directly at question prompt (skipping general test intros, directions, and sample questions)
 * and ends immediately when options finish reading.
 */
export const ETS_2024_TEST_01_TIMING: Record<number, { timestamp: number; duration: number }> = {
  // Part 1: Photographs (starts directly at "Number 1", stops ~1.5s before next question)
  1: { timestamp: 98, duration: 25 },
  2: { timestamp: 124, duration: 28 },
  3: { timestamp: 156, duration: 27 },
  4: { timestamp: 185, duration: 26 },
  5: { timestamp: 213, duration: 26 },
  6: { timestamp: 241, duration: 26 },

  // Part 2: Question - Response (starts directly at "Number 7", stops ~1.5s before next question)
  7: { timestamp: 302, duration: 17 },
  8: { timestamp: 321, duration: 19 },
  9: { timestamp: 342, duration: 20 },
  10: { timestamp: 364, duration: 19 },
  11: { timestamp: 385, duration: 16 },
  12: { timestamp: 403, duration: 19 },
  13: { timestamp: 424, duration: 18 },
  14: { timestamp: 444, duration: 20 },
  15: { timestamp: 466, duration: 19 },
  16: { timestamp: 487, duration: 17 },
  17: { timestamp: 506, duration: 18 },
  18: { timestamp: 526, duration: 17 },
  19: { timestamp: 545, duration: 18 },
  20: { timestamp: 565, duration: 19 },
  21: { timestamp: 586, duration: 18 },
  22: { timestamp: 606, duration: 17 },
  23: { timestamp: 625, duration: 19 },
  24: { timestamp: 646, duration: 18 },
  25: { timestamp: 666, duration: 20 },
  26: { timestamp: 688, duration: 19 },
  27: { timestamp: 709, duration: 19 },
  28: { timestamp: 730, duration: 20 },
  29: { timestamp: 752, duration: 19 },
  30: { timestamp: 773, duration: 19 },
  31: { timestamp: 794, duration: 20 },

  // Part 3: Short Conversations (13 conversations, stops ~2s before next conversation)
  32: { timestamp: 846, duration: 73 },
  33: { timestamp: 846, duration: 73 },
  34: { timestamp: 846, duration: 73 },
  35: { timestamp: 921, duration: 79 },
  36: { timestamp: 921, duration: 79 },
  37: { timestamp: 921, duration: 79 },
  38: { timestamp: 1002, duration: 69 },
  39: { timestamp: 1002, duration: 69 },
  40: { timestamp: 1002, duration: 69 },
  41: { timestamp: 1073, duration: 89 },
  42: { timestamp: 1073, duration: 89 },
  43: { timestamp: 1073, duration: 89 },
  44: { timestamp: 1164, duration: 76 },
  45: { timestamp: 1164, duration: 76 },
  46: { timestamp: 1164, duration: 76 },
  47: { timestamp: 1242, duration: 83 },
  48: { timestamp: 1242, duration: 83 },
  49: { timestamp: 1242, duration: 83 },
  50: { timestamp: 1327, duration: 76 },
  51: { timestamp: 1327, duration: 76 },
  52: { timestamp: 1327, duration: 76 },
  53: { timestamp: 1405, duration: 78 },
  54: { timestamp: 1405, duration: 78 },
  55: { timestamp: 1405, duration: 78 },
  56: { timestamp: 1485, duration: 78 },
  57: { timestamp: 1485, duration: 78 },
  58: { timestamp: 1485, duration: 78 },
  59: { timestamp: 1565, duration: 71 },
  60: { timestamp: 1565, duration: 71 },
  61: { timestamp: 1565, duration: 71 },
  62: { timestamp: 1638, duration: 102 },
  63: { timestamp: 1638, duration: 102 },
  64: { timestamp: 1638, duration: 102 },
  65: { timestamp: 1742, duration: 87 },
  66: { timestamp: 1742, duration: 87 },
  67: { timestamp: 1742, duration: 87 },
  68: { timestamp: 1831, duration: 87 },
  69: { timestamp: 1831, duration: 87 },
  70: { timestamp: 1831, duration: 87 },

  // Part 4: Short Talks (10 talks, stops ~2s before next talk)
  71: { timestamp: 1950, duration: 79 },
  72: { timestamp: 1950, duration: 79 },
  73: { timestamp: 1950, duration: 79 },
  74: { timestamp: 2031, duration: 81 },
  75: { timestamp: 2031, duration: 81 },
  76: { timestamp: 2031, duration: 81 },
  77: { timestamp: 2114, duration: 80 },
  78: { timestamp: 2114, duration: 80 },
  79: { timestamp: 2114, duration: 80 },
  80: { timestamp: 2196, duration: 77 },
  81: { timestamp: 2196, duration: 77 },
  82: { timestamp: 2196, duration: 77 },
  83: { timestamp: 2275, duration: 74 },
  84: { timestamp: 2275, duration: 74 },
  85: { timestamp: 2275, duration: 74 },
  86: { timestamp: 2351, duration: 82 },
  87: { timestamp: 2351, duration: 82 },
  88: { timestamp: 2351, duration: 82 },
  89: { timestamp: 2435, duration: 72 },
  90: { timestamp: 2435, duration: 72 },
  91: { timestamp: 2435, duration: 72 },
  92: { timestamp: 2509, duration: 78 },
  93: { timestamp: 2509, duration: 78 },
  94: { timestamp: 2509, duration: 78 },
  95: { timestamp: 2589, duration: 82 },
  96: { timestamp: 2589, duration: 82 },
  97: { timestamp: 2589, duration: 82 },
  98: { timestamp: 2673, duration: 75 },
  99: { timestamp: 2673, duration: 75 },
  100: { timestamp: 2673, duration: 75 },
};

export const ETS_2024_TEST_01_TIMESTAMPS: Record<number, number> = Object.fromEntries(
  Object.entries(ETS_2024_TEST_01_TIMING).map(([k, v]) => [Number(k), v.timestamp])
);

/**
 * Exact question timestamps and duration in seconds for ETS 2024 Test 02.
 * Video: raHtElcm2U4 (Nguyễn Thị Yến Vy - ETS TOEIC 2024 Listening Test 2)
 * Audited directly against YouTube transcript and audio playback.
 */
export const ETS_2024_TEST_02_TIMING: Record<number, { timestamp: number; duration: number }> = {
  // Part 1: Photographs (starts directly at "Number 1", stops right after option D)
  1: { timestamp: 66, duration: 25 },  // (A) She's inserting a cord into an outlet.
  2: { timestamp: 92, duration: 28 },  // (B) A pillow is being arranged on a seat.
  3: { timestamp: 125, duration: 26 }, // (C) A rolling chair has been placed next to a counter.
  4: { timestamp: 152, duration: 28 }, // (D) Wood is piled near a fence.
  5: { timestamp: 182, duration: 26 }, // (C) Tents have been set up in a parking area.
  6: { timestamp: 209, duration: 28 }, // (D) A luggage rack has two levels.

  // Part 2: Question - Response (audited directly against raHtElcm2U4 YouTube transcript)
  7: { timestamp: 288, duration: 16 },
  8: { timestamp: 307, duration: 16 },
  9: { timestamp: 326, duration: 16 },
  10: { timestamp: 345, duration: 17 },
  11: { timestamp: 365, duration: 17 },
  12: { timestamp: 385, duration: 16 },
  13: { timestamp: 404, duration: 19 },
  14: { timestamp: 426, duration: 19 },
  15: { timestamp: 448, duration: 17 },
  16: { timestamp: 468, duration: 17 },
  17: { timestamp: 488, duration: 18 },
  18: { timestamp: 509, duration: 18 },
  19: { timestamp: 530, duration: 18 },
  20: { timestamp: 551, duration: 15 },
  21: { timestamp: 569, duration: 16 },
  22: { timestamp: 588, duration: 20 },
  23: { timestamp: 611, duration: 16 },
  24: { timestamp: 630, duration: 17 },
  25: { timestamp: 650, duration: 19 },
  26: { timestamp: 672, duration: 17 },
  27: { timestamp: 692, duration: 17 },
  28: { timestamp: 712, duration: 17 },
  29: { timestamp: 732, duration: 18 },
  30: { timestamp: 753, duration: 18 },
  31: { timestamp: 774, duration: 17 },

  // Part 3: Conversations (audited against raHtElcm2U4 YouTube transcript)
  32: { timestamp: 863, duration: 67 },
  33: { timestamp: 863, duration: 67 },
  34: { timestamp: 863, duration: 67 },
  35: { timestamp: 932, duration: 70 },
  36: { timestamp: 932, duration: 70 },
  37: { timestamp: 932, duration: 70 },
  38: { timestamp: 1004, duration: 73 },
  39: { timestamp: 1004, duration: 73 },
  40: { timestamp: 1004, duration: 73 },
  41: { timestamp: 1079, duration: 85 },
  42: { timestamp: 1079, duration: 85 },
  43: { timestamp: 1079, duration: 85 },
  44: { timestamp: 1166, duration: 81 },
  45: { timestamp: 1166, duration: 81 },
  46: { timestamp: 1166, duration: 81 },
  47: { timestamp: 1249, duration: 84 },
  48: { timestamp: 1249, duration: 84 },
  49: { timestamp: 1249, duration: 84 },
  50: { timestamp: 1335, duration: 84 },
  51: { timestamp: 1335, duration: 84 },
  52: { timestamp: 1335, duration: 84 },
  53: { timestamp: 1421, duration: 85 },
  54: { timestamp: 1421, duration: 85 },
  55: { timestamp: 1421, duration: 85 },
  56: { timestamp: 1508, duration: 81 },
  57: { timestamp: 1508, duration: 81 },
  58: { timestamp: 1508, duration: 81 },
  59: { timestamp: 1591, duration: 70 },
  60: { timestamp: 1591, duration: 70 },
  61: { timestamp: 1591, duration: 70 },
  62: { timestamp: 1663, duration: 87 },
  63: { timestamp: 1663, duration: 87 },
  64: { timestamp: 1663, duration: 87 },
  65: { timestamp: 1752, duration: 90 },
  66: { timestamp: 1752, duration: 90 },
  67: { timestamp: 1752, duration: 90 },
  68: { timestamp: 1844, duration: 88 },
  69: { timestamp: 1844, duration: 88 },
  70: { timestamp: 1844, duration: 88 },

  // Part 4: Short Talks (audited against raHtElcm2U4 YouTube transcript)
  71: { timestamp: 2039, duration: 67 },
  72: { timestamp: 2039, duration: 67 },
  73: { timestamp: 2039, duration: 67 },
  74: { timestamp: 2108, duration: 78 },
  75: { timestamp: 2108, duration: 78 },
  76: { timestamp: 2108, duration: 78 },
  77: { timestamp: 2188, duration: 78 },
  78: { timestamp: 2188, duration: 78 },
  79: { timestamp: 2188, duration: 78 },
  80: { timestamp: 2268, duration: 85 },
  81: { timestamp: 2268, duration: 85 },
  82: { timestamp: 2268, duration: 85 },
  83: { timestamp: 2355, duration: 74 },
  84: { timestamp: 2355, duration: 74 },
  85: { timestamp: 2355, duration: 74 },
  86: { timestamp: 2431, duration: 83 },
  87: { timestamp: 2431, duration: 83 },
  88: { timestamp: 2431, duration: 83 },
  89: { timestamp: 2516, duration: 72 },
  90: { timestamp: 2516, duration: 72 },
  91: { timestamp: 2516, duration: 72 },
  92: { timestamp: 2590, duration: 95 },
  93: { timestamp: 2590, duration: 95 },
  94: { timestamp: 2590, duration: 95 },
  95: { timestamp: 2687, duration: 88 },
  96: { timestamp: 2687, duration: 88 },
  97: { timestamp: 2687, duration: 88 },
  98: { timestamp: 2777, duration: 93 },
  99: { timestamp: 2777, duration: 93 },
  100: { timestamp: 2777, duration: 93 },
};

/**
 * Exact question timestamps and duration in seconds for ETS 2024 Test 03.
 * Video: we-X6ao8gkY (Nguyễn Thị Yến Vy - TOEIC 2024 Listening Test 3)
 * Audited directly against YouTube transcript and audio playback.
 */
export const ETS_2024_TEST_03_TIMING: Record<number, { timestamp: number; duration: number }> = {
  // Part 1: Photographs (starts directly at "Number 1", stops right after option D)
  1: { timestamp: 77, duration: 23 },  // (D) She's holding a towel.
  2: { timestamp: 100, duration: 27 }, // (C) They're facing a shelving unit / putting trash in a bag.
  3: { timestamp: 137, duration: 21 }, // (D) Musicians have gathered in a circle.
  4: { timestamp: 158, duration: 22 }, // (B) Some tool sets have been laid out.
  5: { timestamp: 180, duration: 23 }, // (B) A roof is under construction.
  6: { timestamp: 203, duration: 26 }, // (D) A wooden structure has been built near some trees.

  // Part 2: Question - Response (audited directly against we-X6ao8gkY YouTube transcript)
  7: { timestamp: 328, duration: 16 },
  8: { timestamp: 347, duration: 17 },
  9: { timestamp: 367, duration: 16 },
  10: { timestamp: 386, duration: 16 },
  11: { timestamp: 405, duration: 17 },
  12: { timestamp: 425, duration: 17 },
  13: { timestamp: 445, duration: 17 },
  14: { timestamp: 466, duration: 16 },
  15: { timestamp: 485, duration: 17 },
  16: { timestamp: 505, duration: 18 },
  17: { timestamp: 527, duration: 17 },
  18: { timestamp: 547, duration: 18 },
  19: { timestamp: 568, duration: 18 },
  20: { timestamp: 589, duration: 16 },
  21: { timestamp: 608, duration: 19 },
  22: { timestamp: 630, duration: 18 },
  23: { timestamp: 651, duration: 18 },
  24: { timestamp: 672, duration: 18 },
  25: { timestamp: 693, duration: 16 },
  26: { timestamp: 712, duration: 20 },
  27: { timestamp: 735, duration: 17 },
  28: { timestamp: 755, duration: 18 },
  29: { timestamp: 776, duration: 16 },
  30: { timestamp: 795, duration: 18 },
  31: { timestamp: 816, duration: 17 },

  // Part 3: Conversations (audited against we-X6ao8gkY YouTube transcript)
  32: { timestamp: 908, duration: 71 },
  33: { timestamp: 908, duration: 71 },
  34: { timestamp: 908, duration: 71 },
  35: { timestamp: 981, duration: 78 },
  36: { timestamp: 981, duration: 78 },
  37: { timestamp: 981, duration: 78 },
  38: { timestamp: 1061, duration: 72 },
  39: { timestamp: 1061, duration: 72 },
  40: { timestamp: 1061, duration: 72 },
  41: { timestamp: 1135, duration: 77 },
  42: { timestamp: 1135, duration: 77 },
  43: { timestamp: 1135, duration: 77 },
  44: { timestamp: 1214, duration: 80 },
  45: { timestamp: 1214, duration: 80 },
  46: { timestamp: 1214, duration: 80 },
  47: { timestamp: 1296, duration: 70 },
  48: { timestamp: 1296, duration: 70 },
  49: { timestamp: 1296, duration: 70 },
  50: { timestamp: 1368, duration: 79 },
  51: { timestamp: 1368, duration: 79 },
  52: { timestamp: 1368, duration: 79 },
  53: { timestamp: 1449, duration: 78 },
  54: { timestamp: 1449, duration: 78 },
  55: { timestamp: 1449, duration: 78 },
  56: { timestamp: 1529, duration: 72 },
  57: { timestamp: 1529, duration: 72 },
  58: { timestamp: 1529, duration: 72 },
  59: { timestamp: 1603, duration: 79 },
  60: { timestamp: 1603, duration: 79 },
  61: { timestamp: 1603, duration: 79 },
  62: { timestamp: 1684, duration: 86 },
  63: { timestamp: 1684, duration: 86 },
  64: { timestamp: 1684, duration: 86 },
  65: { timestamp: 1772, duration: 82 },
  66: { timestamp: 1772, duration: 82 },
  67: { timestamp: 1772, duration: 82 },
  68: { timestamp: 1856, duration: 96 },
  69: { timestamp: 1856, duration: 96 },
  70: { timestamp: 1856, duration: 96 },

  // Part 4: Short Talks (audited against we-X6ao8gkY YouTube transcript)
  71: { timestamp: 2075, duration: 80 },
  72: { timestamp: 2075, duration: 80 },
  73: { timestamp: 2075, duration: 80 },
  74: { timestamp: 2157, duration: 81 },
  75: { timestamp: 2157, duration: 81 },
  76: { timestamp: 2157, duration: 81 },
  77: { timestamp: 2240, duration: 73 },
  78: { timestamp: 2240, duration: 73 },
  79: { timestamp: 2240, duration: 73 },
  80: { timestamp: 2315, duration: 83 },
  81: { timestamp: 2315, duration: 83 },
  82: { timestamp: 2315, duration: 83 },
  83: { timestamp: 2400, duration: 72 },
  84: { timestamp: 2400, duration: 72 },
  85: { timestamp: 2400, duration: 72 },
  86: { timestamp: 2474, duration: 79 },
  87: { timestamp: 2474, duration: 79 },
  88: { timestamp: 2474, duration: 79 },
  89: { timestamp: 2555, duration: 72 },
  90: { timestamp: 2555, duration: 72 },
  91: { timestamp: 2555, duration: 72 },
  92: { timestamp: 2629, duration: 82 },
  93: { timestamp: 2629, duration: 82 },
  94: { timestamp: 2629, duration: 82 },
  95: { timestamp: 2713, duration: 78 },
  96: { timestamp: 2713, duration: 78 },
  97: { timestamp: 2713, duration: 78 },
  98: { timestamp: 2793, duration: 97 },
  99: { timestamp: 2793, duration: 97 },
  100: { timestamp: 2793, duration: 97 },
};

export type ToeicAudioSourceMode = 'official' | 'tts';

export interface OfficialAudioInfo {
  videoId: string;
  timestamp: number;
  duration?: number;
  title: string;
}

export const ETS_OFFICIAL_TEST_VIDEOS: Record<string, { videoId: string; title: string; partStarts: Record<number, number> }> = {
  'ets-2024-test-01': {
    videoId: '2V1Ev4fQjmw',
    title: 'ETS TOEIC 2024 - Test 01 (Băng thi gốc ETS)',
    partStarts: { 1: 98, 2: 302, 3: 846, 4: 1950 },
  },
  'ets-2024-test-02': {
    videoId: 'raHtElcm2U4',
    title: 'ETS TOEIC 2024 - Test 02 (Băng thi gốc ETS)',
    partStarts: { 1: 66, 2: 288, 3: 862, 4: 2039 },
  },
  'ets-2024-test-03': {
    videoId: 'we-X6ao8gkY',
    title: 'ETS TOEIC 2024 - Test 03 (Băng thi gốc ETS)',
    partStarts: { 1: 77, 2: 328, 3: 907, 4: 2075 },
  },
};

/**
 * Returns the official tape video ID, timestamp and duration for a given question.
 * Only returns a valid stream for tests and questions that have authentic verified recordings.
 * If no verified recording exists, returns null so the app gracefully defaults to natural Edge TTS.
 */
export function getOfficialAudioSeekInfo(
  testId: string,
  partNumber: number,
  questionNumber: number
): OfficialAudioInfo | null {
  if (partNumber > 4) return null;

  if (testId === 'ets-2024-test-01') {
    const timing = ETS_2024_TEST_01_TIMING[questionNumber];
    if (!timing) return null;
    return {
      videoId: '2V1Ev4fQjmw',
      timestamp: timing.timestamp,
      duration: timing.duration,
      title: `ETS TOEIC 2024 - Test 01 (Part ${partNumber} - Câu ${questionNumber})`,
    };
  }

  if (testId === 'ets-2024-test-02') {
    const timing = ETS_2024_TEST_02_TIMING[questionNumber];
    if (!timing) return null;
    return {
      videoId: 'raHtElcm2U4',
      timestamp: timing.timestamp,
      duration: timing.duration,
      title: `ETS TOEIC 2024 - Test 02 (Part ${partNumber} - Câu ${questionNumber})`,
    };
  }

  if (testId === 'ets-2024-test-03') {
    const timing = ETS_2024_TEST_03_TIMING[questionNumber];
    if (!timing) return null;
    return {
      videoId: 'we-X6ao8gkY',
      timestamp: timing.timestamp,
      duration: timing.duration,
      title: `ETS TOEIC 2024 - Test 03 (Part ${partNumber} - Câu ${questionNumber})`,
    };
  }

  return null;
}

const NATURAL_MALE_VOICES = [
  'en-US-AndrewMultilingualNeural',
  'en-US-BrianMultilingualNeural',
  'en-US-AndrewNeural',
  'en-GB-RyanNeural',
  'en-US-BrianNeural',
  'en-AU-WilliamNeural',
] as const;

const NATURAL_FEMALE_VOICES = [
  'en-US-EmmaMultilingualNeural',
  'en-US-EmmaNeural',
  'en-GB-SoniaNeural',
  'en-US-AvaMultilingualNeural',
] as const;

const SPEAKER_PREFIX_REGEX = /^(?:man|woman|speaker|narrator|announcer|host|nam|nữ)(?:\s*\d+)?\s*[:\-–]\s*/i;

function normalizeDialogueTurns(raw: string): string {
  return raw
    .replace(/\\n/g, '\n')
    .replace(/\r\n/g, '\n')
    // Split inline speaker turns like "...platform?Woman: Yes..." into separate lines
    .replace(/([^\n])(\s*(?:Man|Woman|Speaker\s*\d+|Nam|Nữ)(?:\s*\d+)?\s*:)/gi, '$1\n$2');
}

/**
 * Returns authentic TOEIC native English accent voices matching ETS testing patterns.
 * Uses only live-verified expressive Edge Natural / Multilingual voices across US, UK, and AU accents.
 */
export function getToeicVoice(questionNumber: number, partNumber: number): string {
  const accents = [
    'en-US-AndrewMultilingualNeural', // American Male (Natural)
    'en-US-EmmaMultilingualNeural',   // American Female (Natural)
    'en-GB-RyanNeural',               // British Male (Natural)
    'en-GB-SoniaNeural',              // British Female (Natural)
    'en-US-BrianMultilingualNeural',  // American Male (Natural)
    'en-US-EmmaNeural',               // American Female (Natural)
    'en-AU-WilliamNeural',            // Australian Male (Natural)
    'en-US-AndrewNeural',             // American Male (Natural)
  ];
  const idx = Math.abs((questionNumber * 3 + partNumber) % accents.length);
  return accents[idx];
}

function buildGroupIntro(partNumber: 3 | 4, group: ToeicQuestionGroup): string {
  const firstQ = group.questions[0]?.questionNumber;
  const lastQ = group.questions[group.questions.length - 1]?.questionNumber;
  const kind = partNumber === 3 ? 'conversation' : 'talk';
  if (firstQ && lastQ && firstQ !== lastQ) {
    return `Questions ${firstQ} through ${lastQ} refer to the following ${kind}.`;
  }
  return `Question ${firstQ ?? ''} refers to the following ${kind}.`;
}

/**
 * Formats transcript or options into natural speech with natural rhythm and pauses between options.
 * Always announces the question number/range first so listeners have time to prepare.
 */
export function buildToeicSpeechText(
  partNumber: ToeicPart,
  question: ToeicQuestion,
  group?: ToeicQuestionGroup
): string {
  if (partNumber === 1) {
    const opts = question.options
      .map(o => `${o.label}, ${(o.text || '').replace(/^\([A-D]\)\s*/, '')}`)
      .join(' ... ');
    return `Number ${question.questionNumber}. Look at the picture marked number ${question.questionNumber}... ${opts}`;
  }

  if (partNumber === 2) {
    const qText = question.questionText || '';
    const opts = question.options
      .map(o => `${o.label}, ${(o.text || '').replace(/^\([A-D]\)\s*/, '')}`)
      .join(' ... ');
    return `Question number ${question.questionNumber}... ${qText}... ${opts}`;
  }

  if (partNumber === 3 && group) {
    const intro = buildGroupIntro(3, group);
    const rawDialog = group.transcript || group.questions[0]?.transcript || '';
    const normalizedDialog = normalizeDialogueTurns(rawDialog);
    const cleanedDialog = normalizedDialog
      .split('\n')
      .map(line => line.replace(SPEAKER_PREFIX_REGEX, '').trim())
      .filter(Boolean)
      .join(' ... ');
    const qs = group.questions
      .map(q => `Number ${q.questionNumber}. ${q.questionText}`)
      .join(' ... ');
    return `${intro}... ${cleanedDialog}... ${qs}`;
  }

  if (partNumber === 4 && group) {
    const intro = buildGroupIntro(4, group);
    const rawTalk = group.transcript || group.questions[0]?.transcript || '';
    const normalizedTalk = rawTalk.replace(/\\n/g, '\n').replace(/\r\n/g, '\n');
    const cleanedTalk = normalizedTalk
      .split('\n')
      .map(line => line.replace(SPEAKER_PREFIX_REGEX, '').trim())
      .filter(Boolean)
      .join(' ... ');
    const qs = group.questions
      .map(q => `Number ${q.questionNumber}. ${q.questionText}`)
      .join(' ... ');
    return `${intro}... ${cleanedTalk}... ${qs}`;
  }

  return question.questionText || '';
}

export interface ToeicSpeechSegment {
  text: string;
  voiceId: string;
  pauseAfterMs?: number;
}

/**
 * Builds multi-speaker audio segments with authentic gender-matched Natural voices.
 * Handles dialogues with 2, 3, or 4 people, assigning distinct male & female Natural voices.
 * Omits explicit role labels ("Man:", "Woman:") so speech mimics real exam recordings.
 */
export function buildToeicSpeechSegments(
  partNumber: ToeicPart,
  question: ToeicQuestion,
  group?: ToeicQuestionGroup
): ToeicSpeechSegment[] {
  if (partNumber === 3 && group) {
    const rawDialog = group.transcript || group.questions[0]?.transcript || '';
    const normalizedDialog = normalizeDialogueTurns(rawDialog);

    const seed = group.questions[0]?.questionNumber ?? question.questionNumber;
    const narratorVoice = NATURAL_FEMALE_VOICES[(seed + 1) % NATURAL_FEMALE_VOICES.length];

    // Announce question range first so listener has time to read/prepare
    const segments: ToeicSpeechSegment[] = [
      {
        text: buildGroupIntro(3, group),
        voiceId: narratorVoice,
        pauseAfterMs: 650,
      },
    ];

    const lines = normalizedDialog
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean);

    // Rotate starting voice per conversation group so each dialogue has fresh natural speakers
    let maleIdx = seed % NATURAL_MALE_VOICES.length;
    let femaleIdx = seed % NATURAL_FEMALE_VOICES.length;
    const speakerVoiceMap = new Map<string, string>();

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const match = line.match(/^([A-Za-z0-9_\s.\u00C0-\u024F\u1E00-\u1EFF]+?)[:\-–]\s*(.*)$/);

      let speaker = '';
      let text = line;

      // Only treat the prefix as a speaker label if it looks like a role/name (not a timestamp like "9:00")
      if (match && !/^\d+$/.test(match[1].trim()) && match[1].trim().length <= 24) {
        speaker = match[1].toLowerCase().trim();
        text = match[2].trim();
      }

      if (!text) continue;

      // Always strip any redundant "Man:", "Woman:", "Nam:", "Nữ:" at the start of text
      text = text.replace(SPEAKER_PREFIX_REGEX, '').trim();
      if (!text) continue;

      let voiceId: string = NATURAL_MALE_VOICES[0];

      if (speaker) {
        if (!speakerVoiceMap.has(speaker)) {
          const isFemale = /(woman|female|w1|w2|\bw\b|girl|mrs|ms|miss|lady|mother|wife|nữ|sarah|jane|mary|lisa|anna|emily|elena|sophia|maria|rachel|charlotte|ava|emma|sonia|natasha)/i.test(speaker);
          if (isFemale) {
            speakerVoiceMap.set(speaker, NATURAL_FEMALE_VOICES[femaleIdx % NATURAL_FEMALE_VOICES.length]);
            femaleIdx++;
          } else {
            speakerVoiceMap.set(speaker, NATURAL_MALE_VOICES[maleIdx % NATURAL_MALE_VOICES.length]);
            maleIdx++;
          }
        }
        voiceId = speakerVoiceMap.get(speaker)!;
      } else {
        voiceId = i % 2 === 0
          ? NATURAL_MALE_VOICES[maleIdx % NATURAL_MALE_VOICES.length]
          : NATURAL_FEMALE_VOICES[femaleIdx % NATURAL_FEMALE_VOICES.length];
      }

      segments.push({
        text,
        voiceId,
        pauseAfterMs: 280,
      });
    }

    if (segments.length > 1) {
      segments[segments.length - 1].pauseAfterMs = 650;
    }

    // Question prompts read by the Natural narrator voice after dialogue
    const qs = group.questions
      .map(q => `Number ${q.questionNumber}. ${q.questionText}`)
      .join(' ... ');

    segments.push({
      text: `... ${qs}`,
      voiceId: narratorVoice,
    });

    return segments;
  }

  if (partNumber === 4 && group) {
    const rawTalk = group.transcript || group.questions[0]?.transcript || '';
    const normalizedTalk = rawTalk.replace(/\\n/g, '\n').replace(/\r\n/g, '\n');
    const cleanedTalk = normalizedTalk
      .split('\n')
      .map(line => line.replace(SPEAKER_PREFIX_REGEX, '').trim())
      .filter(Boolean)
      .join(' ... ');

    const talkVoice = getToeicVoice(question.questionNumber, partNumber);
    const isTalkFemale = /(Ava|Emma|Natasha|Sonia|Jenny|Sara|Libby|Aria|Ana)/i.test(talkVoice);
    const narratorVoice = isTalkFemale
      ? NATURAL_MALE_VOICES[question.questionNumber % NATURAL_MALE_VOICES.length]
      : NATURAL_FEMALE_VOICES[question.questionNumber % NATURAL_FEMALE_VOICES.length];

    const qs = group.questions
      .map(q => `Number ${q.questionNumber}. ${q.questionText}`)
      .join(' ... ');

    return [
      {
        text: buildGroupIntro(4, group),
        voiceId: narratorVoice,
        pauseAfterMs: 650,
      },
      {
        text: cleanedTalk,
        voiceId: talkVoice,
        pauseAfterMs: 650,
      },
      {
        text: `... ${qs}`,
        voiceId: narratorVoice,
      },
    ];
  }

  // Part 1 & Part 2: Narrator announces question number first so listener can prepare,
  // then a contrasting Natural voice reads the question and each option with realistic pauses.
  const speakerVoice = getToeicVoice(question.questionNumber, partNumber);
  const isSpeakerFemale = /(Ava|Emma|Natasha|Sonia|Jenny|Sara|Libby|Aria|Ana)/i.test(speakerVoice);
  const narratorVoice = isSpeakerFemale
    ? NATURAL_MALE_VOICES[question.questionNumber % NATURAL_MALE_VOICES.length]
    : NATURAL_FEMALE_VOICES[question.questionNumber % NATURAL_FEMALE_VOICES.length];

  const appendChoiceSegments = (segments: ToeicSpeechSegment[]) => {
    question.options.forEach((o, idx) => {
      const body = (o.text || '').replace(/^\([A-D]\)\s*/, '').trim();
      const isLast = idx === question.options.length - 1;
      if (!body) {
        segments.push({
          text: `${o.label}.`,
          voiceId: speakerVoice,
          pauseAfterMs: isLast ? 0 : 850,
        });
        return;
      }
      // Say letter clearly, pause ~550ms before statement, then ~950ms before next option
      segments.push({
        text: `${o.label}.`,
        voiceId: speakerVoice,
        pauseAfterMs: 550,
      });
      segments.push({
        text: body,
        voiceId: speakerVoice,
        pauseAfterMs: isLast ? 0 : 950,
      });
    });
  };

  if (partNumber === 1) {
    const segments: ToeicSpeechSegment[] = [
      {
        text: `Number ${question.questionNumber}. Look at the picture marked number ${question.questionNumber}.`,
        voiceId: narratorVoice,
        pauseAfterMs: 650,
      },
    ];
    appendChoiceSegments(segments);
    return segments;
  }

  if (partNumber === 2) {
    const qText = (question.questionText || '').trim();
    const segments: ToeicSpeechSegment[] = [
      {
        text: `Question number ${question.questionNumber}.`,
        voiceId: narratorVoice,
        pauseAfterMs: 550,
      },
    ];
    if (qText) {
      segments.push({
        text: qText,
        voiceId: speakerVoice,
        pauseAfterMs: 900,
      });
    }
    appendChoiceSegments(segments);
    return segments;
  }

  const singleText = buildToeicSpeechText(partNumber, question, group);
  return [{ text: singleText, voiceId: speakerVoice }];
}

/**
 * Manager for browser Web Speech API (speechSynthesis fallback)
 */
export class ToeicTTSManager {
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isPaused: boolean = false;
  private preferredVoice: SpeechSynthesisVoice | null = null;
  private segmentTimer: ReturnType<typeof setTimeout> | null = null;
  private segmentSequenceId: number = 0;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        try {
          const voices = window.speechSynthesis.getVoices();
          this.preferredVoice = voices.find(v => v.lang === 'en-US')
            || voices.find(v => v.lang.startsWith('en-US'))
            || voices.find(v => v.lang.startsWith('en'))
            || null;
        } catch {
          // Ignore voice load errors in restricted environments
        }
      };
      loadVoices();
      if ('onvoiceschanged' in window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }

  public isAvailable(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public isSpeaking(): boolean {
    return Boolean(typeof window !== 'undefined' && window.speechSynthesis?.speaking);
  }

  private resolveEnglishVoice(synth: SpeechSynthesis): SpeechSynthesisVoice | null {
    if (!this.preferredVoice) {
      const voices = synth.getVoices();
      this.preferredVoice = voices.find(v => v.lang === 'en-US')
        || voices.find(v => v.lang.startsWith('en-US'))
        || voices.find(v => v.lang.startsWith('en'))
        || null;
    }
    return this.preferredVoice;
  }

  public speak(
    text: string,
    options: {
      rate?: number;
      onStart?: () => void;
      onEnd?: () => void;
      onError?: (err: Error) => void;
    } = {}
  ): void {
    if (!text || !text.trim()) {
      return;
    }

    if (!this.isAvailable()) {
      options.onError?.(new Error('Trình duyệt không hỗ trợ Web Speech API.'));
      return;
    }

    this.stop();

    // Natural pauses
    const processed = text
      .replace(/\[\[pause:\d+ms\]\]/g, ', ')
      .replace(/\.{3,}/g, '. ');
    const utterance = new SpeechSynthesisUtterance(processed);
    this.currentUtterance = utterance;
    this.isPaused = false;

    const synth = window.speechSynthesis;
    const voice = this.resolveEnglishVoice(synth);
    if (voice) {
      utterance.voice = voice;
    }
    utterance.lang = 'en-US';
    utterance.rate = options.rate ?? 1.0;

    utterance.onstart = () => {
      options.onStart?.();
    };

    utterance.onend = () => {
      this.currentUtterance = null;
      this.isPaused = false;
      options.onEnd?.();
    };

    utterance.onerror = (e) => {
      if (e.error === 'canceled' || e.error === 'interrupted') {
        return;
      }
      this.currentUtterance = null;
      this.isPaused = false;
      options.onError?.(new Error(`Lỗi phát âm thanh: ${e.error}`));
    };

    if (synth.paused) {
      synth.resume();
    }
    synth.speak(utterance);
  }

  public speakSegments(
    segments: ToeicSpeechSegment[],
    options: {
      rate?: number;
      onStart?: () => void;
      onEnd?: () => void;
      onError?: (err: Error) => void;
    } = {}
  ): void {
    const valid = segments
      .map(s => ({
        text: s.text.replace(/\[\[pause:\d+ms\]\]/g, ', ').replace(/\.{3,}/g, '. ').trim(),
        pauseAfterMs: s.pauseAfterMs ?? 0,
      }))
      .filter(s => s.text.length > 0);

    if (valid.length === 0) return;

    if (!this.isAvailable()) {
      options.onError?.(new Error('Trình duyệt không hỗ trợ Web Speech API.'));
      return;
    }

    this.stop();
    const seqId = ++this.segmentSequenceId;
    const synth = window.speechSynthesis;
    const voice = this.resolveEnglishVoice(synth);
    let startedNotified = false;

    const playIndex = (idx: number) => {
      if (this.segmentSequenceId !== seqId) return;
      if (idx >= valid.length) {
        this.currentUtterance = null;
        this.isPaused = false;
        options.onEnd?.();
        return;
      }

      const item = valid[idx];
      const utterance = new SpeechSynthesisUtterance(item.text);
      this.currentUtterance = utterance;
      this.isPaused = false;
      if (voice) utterance.voice = voice;
      utterance.lang = 'en-US';
      utterance.rate = options.rate ?? 1.0;

      utterance.onstart = () => {
        if (!startedNotified && this.segmentSequenceId === seqId) {
          startedNotified = true;
          options.onStart?.();
        }
      };

      utterance.onend = () => {
        if (this.segmentSequenceId !== seqId) return;
        this.currentUtterance = null;
        const delayMs = idx < valid.length - 1 ? Math.max(0, item.pauseAfterMs) : 0;
        if (delayMs > 0) {
          this.segmentTimer = setTimeout(() => {
            this.segmentTimer = null;
            playIndex(idx + 1);
          }, delayMs);
        } else {
          playIndex(idx + 1);
        }
      };

      utterance.onerror = (e) => {
        if (e.error === 'canceled' || e.error === 'interrupted') {
          return;
        }
        this.currentUtterance = null;
        this.isPaused = false;
        options.onError?.(new Error(`Lỗi phát âm thanh: ${e.error}`));
      };

      if (synth.paused) {
        synth.resume();
      }
      synth.speak(utterance);
    };

    playIndex(0);
  }

  public pause(): void {
    if (this.isAvailable() && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      this.isPaused = true;
    }
  }

  public resume(): void {
    if (this.isAvailable() && this.isPaused) {
      window.speechSynthesis.resume();
      this.isPaused = false;
    }
  }

  public stop(): void {
    this.segmentSequenceId++;
    if (this.segmentTimer) {
      clearTimeout(this.segmentTimer);
      this.segmentTimer = null;
    }
    if (this.isAvailable()) {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.cancel();
      this.currentUtterance = null;
      this.isPaused = false;
    }
  }

  public getPaused(): boolean {
    return this.isPaused;
  }
}

export const toeicTTS = new ToeicTTSManager();

export interface AudioPlayOptions {
  voiceId?: string;
  speed?: number;
  segments?: ToeicSpeechSegment[];
  onLoading?: () => void;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: Error) => void;
}

/**
 * Robust TOEIC Audio Manager powered by Edge Neural TTS & HTML5 Audio with fallback to Web Speech.
 * Caches synthesized audio blobs for instant 0ms replays and offline capability.
 */
export class ToeicAudioManager {
  private audioElement: HTMLAudioElement | null = null;
  private currentUrl: string | null = null;
  private isAudioPaused: boolean = false;
  private isAudioLoading: boolean = false;
  private isAudioPlaying: boolean = false;
  private currentPlayId: number = 0;
  private blobCache: Map<string, string> = new Map();
  private abortController: AbortController | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.audioElement = new Audio();
      } catch {
        // SSR / headless
      }
    }
  }

  public isAvailable(): boolean {
    return typeof window !== 'undefined';
  }

  public isPlaying(): boolean {
    if (this.isAudioPlaying) return true;
    if (this.audioElement && !this.audioElement.paused && !this.audioElement.ended) {
      return true;
    }
    return toeicTTS.isSpeaking();
  }

  public isPaused(): boolean {
    if (this.isAudioPaused) return true;
    return toeicTTS.getPaused();
  }

  public isLoading(): boolean {
    return this.isAudioLoading;
  }

  public async play(text: string, options: AudioPlayOptions = {}): Promise<void> {
    const hasSegments = Boolean(options.segments && options.segments.length > 0);
    if (!hasSegments && (!text || !text.trim())) return;

    this.stop();
    const playId = ++this.currentPlayId;
    this.isAudioLoading = true;
    this.isAudioPaused = false;
    options.onLoading?.();

    const voiceId = options.voiceId || 'en-US-AndrewMultilingualNeural';
    const cacheKey = hasSegments
      ? `segments::${JSON.stringify(options.segments)}`
      : `${voiceId}::${text.trim()}`;

    // 1. Check in-memory blob cache
    const cachedUrl = this.blobCache.get(cacheKey);
    if (cachedUrl) {
      this.isAudioLoading = false;
      this.playHtmlAudio(cachedUrl, playId, options);
      return;
    }

    // 2. Fetch from Edge Neural TTS endpoint (with 1 automatic retry on transient 5xx)
    try {
      this.abortController = new AbortController();
      const useSegments = hasSegments && options.segments!.length >= 2;
      const bodyPayload = useSegments
        ? { segments: options.segments }
        : {
            text: hasSegments ? options.segments![0].text : text,
            voiceId: hasSegments ? options.segments![0].voiceId : voiceId,
            speed: options.speed ?? 1.0,
            pitch: 1.0,
          };

      let blob: Blob | null = null;
      let lastFetchErr: unknown = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const res = await fetch('/api/tts/edge', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bodyPayload),
            signal: this.abortController.signal,
          });
          if (!res.ok) {
            throw new Error(`Edge TTS API returned ${res.status}`);
          }
          const candidate = await res.blob();
          if (candidate.size === 0 || (!candidate.type.includes('audio') && candidate.type !== '')) {
            throw new Error('Invalid audio data returned');
          }
          blob = candidate;
          break;
        } catch (fetchErr) {
          lastFetchErr = fetchErr;
          if (this.abortController.signal.aborted || attempt === 1) throw fetchErr;
          await new Promise(resolve => setTimeout(resolve, 300));
        }
      }
      if (!blob) throw lastFetchErr ?? new Error('No audio returned');

      if (this.currentPlayId !== playId) return;

      const url = URL.createObjectURL(blob);
      this.blobCache.set(cacheKey, url);
      this.isAudioLoading = false;
      this.playHtmlAudio(url, playId, options);
    } catch (err: unknown) {
      if (this.currentPlayId !== playId) return;
      this.isAudioLoading = false;

      // Fallback: Web Speech API (speechSynthesis)
      if (toeicTTS.isAvailable()) {
        const ttsCallbacks = {
          onStart: () => {
            if (this.currentPlayId === playId) {
              this.isAudioPlaying = true;
              this.isAudioPaused = false;
              options.onStart?.();
            }
          },
          onEnd: () => {
            if (this.currentPlayId === playId) {
              this.isAudioPlaying = false;
              this.isAudioPaused = false;
              options.onEnd?.();
            }
          },
          onError: (synthErr: Error) => {
            if (this.currentPlayId === playId) {
              this.isAudioPlaying = false;
              this.isAudioPaused = false;
              options.onError?.(synthErr);
            }
          },
        };

        if (hasSegments) {
          toeicTTS.speakSegments(options.segments!, ttsCallbacks);
        } else {
          toeicTTS.speak(text.replace(/\[\[pause:\d+ms\]\]/g, ', '), ttsCallbacks);
        }
      } else {
        const error = err instanceof Error ? err : new Error('Không thể phát âm thanh.');
        this.isAudioPlaying = false;
        options.onError?.(error);
      }
    }
  }

  private playHtmlAudio(url: string, playId: number, options: AudioPlayOptions): void {
    if (typeof window === 'undefined') return;

    if (!this.audioElement) {
      this.audioElement = new Audio();
    }

    const audio = this.audioElement;
    audio.pause();
    audio.src = url;
    audio.currentTime = 0;
    this.currentUrl = url;

    audio.onplaying = () => {
      if (this.currentPlayId === playId) {
        this.isAudioPlaying = true;
        this.isAudioPaused = false;
        options.onStart?.();
      }
    };

    audio.onended = () => {
      if (this.currentPlayId === playId) {
        this.isAudioPlaying = false;
        this.isAudioPaused = false;
        options.onEnd?.();
      }
    };

    audio.onerror = () => {
      if (this.currentPlayId === playId) {
        this.isAudioPlaying = false;
        this.isAudioPaused = false;
        options.onError?.(new Error('Lỗi phát âm thanh HTML5.'));
      }
    };

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        if (this.currentPlayId === playId) {
          this.isAudioPlaying = false;
          this.isAudioPaused = false;
          options.onError?.(err instanceof Error ? err : new Error('Trình duyệt chặn autoplay'));
        }
      });
    }
  }

  public pause(): void {
    this.isAudioPaused = true;
    if (this.audioElement && !this.audioElement.paused) {
      this.audioElement.pause();
    }
    toeicTTS.pause();
  }

  public resume(): void {
    this.isAudioPaused = false;
    if (this.audioElement && this.audioElement.paused && this.currentUrl) {
      void this.audioElement.play().catch(() => {});
    } else {
      toeicTTS.resume();
    }
  }

  public stop(): void {
    this.currentPlayId++;
    this.isAudioLoading = false;
    this.isAudioPaused = false;
    this.isAudioPlaying = false;
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.currentTime = 0;
      this.audioElement.onplaying = null;
      this.audioElement.onended = null;
      this.audioElement.onerror = null;
    }
    toeicTTS.stop();
  }
}

export const toeicAudio = new ToeicAudioManager();
