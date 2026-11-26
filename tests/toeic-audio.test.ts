import test from 'node:test';
import assert from 'node:assert/strict';
import { 
  buildToeicSpeechText, 
  buildToeicSpeechSegments,
  ETS_2024_TEST_01_YOUTUBE, 
  getOfficialAudioSeekInfo,
  ETS_2024_TEST_01_TIMESTAMPS,
  getToeicVoice,
  toeicTTS,
  toeicAudio
} from '../src/lib/toeic/audio-player';
import type { ToeicQuestion, ToeicQuestionGroup } from '../src/types/toeic';

test('buildToeicSpeechText formats Part 1 photograph options with pauses', () => {
  const q: ToeicQuestion = {
    id: 'q1',
    part: 1,
    questionNumber: 1,
    imageUrl: 'https://example.com/photo.jpg',
    options: [
      { label: 'A', text: '(A) She is typing on a keyboard.' },
      { label: 'B', text: '(B) She is writing in a book.' },
      { label: 'C', text: '(C) She is looking through a window.' },
      { label: 'D', text: '(D) She is filing documents.' }
    ],
    correctAnswer: 'A',
    transcript: '(A) She is typing on a keyboard.\n(B) She is writing in a book.\n(C) She is looking through a window.\n(D) She is filing documents.',
    explanation: 'Test exp'
  };

  const text = buildToeicSpeechText(1, q);
  assert.match(text, /Number 1/);
  assert.match(text, /A,\s*She is typing on a keyboard\./);
  assert.match(text, /B,\s*She is writing in a book\./);
});

test('buildToeicSpeechText formats Part 2 Question-Response with 3 options', () => {
  const q: ToeicQuestion = {
    id: 'q7',
    part: 2,
    questionNumber: 7,
    questionText: 'Where did you leave the vehicle keys?',
    options: [
      { label: 'A', text: 'On the desk.' },
      { label: 'B', text: 'Yes, yesterday.' },
      { label: 'C', text: 'By Friday.' }
    ],
    correctAnswer: 'A',
    transcript: 'Where did you leave the vehicle keys?\n(A) On the desk.\n(B) Yes, yesterday.\n(C) By Friday.',
    explanation: 'Test exp'
  };

  const text = buildToeicSpeechText(2, q);
  assert.match(text, /Question number 7/);
  assert.match(text, /Where did you leave the vehicle keys\?/);
  assert.match(text, /A,\s*On the desk\./);
  assert.match(text, /B,\s*Yes, yesterday\./);
  assert.match(text, /C,\s*By Friday\./);
});

test('buildToeicSpeechText formats Part 3 conversation with dialogue and question prompts', () => {
  const group: ToeicQuestionGroup = {
    id: 'g32',
    part: 3,
    title: 'Office relocation',
    transcript: 'Man: Have you started packing?\nWoman: Not yet.',
    questions: [
      {
        id: 'q32',
        part: 3,
        questionNumber: 32,
        questionText: 'What are the speakers discussing?',
        options: [{ label: 'A', text: 'Relocation' }],
        correctAnswer: 'A',
        transcript: '',
        explanation: ''
      },
      {
        id: 'q33',
        part: 3,
        questionNumber: 33,
        questionText: 'What is the woman waiting for?',
        options: [{ label: 'A', text: 'Boxes' }],
        correctAnswer: 'A',
        transcript: '',
        explanation: ''
      }
    ]
  };

  const text = buildToeicSpeechText(3, group.questions[0], group);
  assert.match(text, /Have you started packing\?/);
  assert.match(text, /Number 32\..*What are the speakers discussing\?/);
  assert.match(text, /Number 33\..*What is the woman waiting for\?/);
});

test('getOfficialAudioSeekInfo returns authentic video and timestamp for ETS tests', () => {
  // Part 1: starts directly at question prompt without directions
  const infoQ1 = getOfficialAudioSeekInfo('ets-2024-test-01', 1, 1);
  assert.ok(infoQ1);
  assert.equal(infoQ1.videoId, '2V1Ev4fQjmw');
  assert.equal(infoQ1.timestamp, 98);
  assert.equal(infoQ1.duration, 25);

  const infoQ2 = getOfficialAudioSeekInfo('ets-2024-test-01', 1, 2);
  assert.ok(infoQ2);
  assert.equal(infoQ2.timestamp, 124);
  assert.equal(infoQ2.duration, 28);

  // Part 2: starts directly at question prompt without directions
  const infoQ7 = getOfficialAudioSeekInfo('ets-2024-test-01', 2, 7);
  assert.ok(infoQ7);
  assert.equal(infoQ7.videoId, '2V1Ev4fQjmw');
  assert.equal(infoQ7.timestamp, 302);
  assert.equal(infoQ7.duration, 17);

  // Part 3: Questions 32-34 belong to Conversation 1 and share start timestamp
  const infoQ32 = getOfficialAudioSeekInfo('ets-2024-test-01', 3, 32);
  const infoQ33 = getOfficialAudioSeekInfo('ets-2024-test-01', 3, 33);
  const infoQ34 = getOfficialAudioSeekInfo('ets-2024-test-01', 3, 34);
  assert.ok(infoQ32 && infoQ33 && infoQ34);
  assert.equal(infoQ32.videoId, '2V1Ev4fQjmw');
  assert.equal(infoQ32.timestamp, 846);
  assert.equal(infoQ33.timestamp, 846);
  assert.equal(infoQ34.timestamp, 846);
  assert.equal(infoQ32.duration, 73);

  // Part 4: Talk 1 (Q71-73)
  const infoQ71 = getOfficialAudioSeekInfo('ets-2024-test-01', 4, 71);
  assert.ok(infoQ71);
  assert.equal(infoQ71.videoId, '2V1Ev4fQjmw');
  assert.equal(infoQ71.timestamp, 1950);
  assert.equal(infoQ71.duration, 79);

  // Reading sections return null
  assert.equal(getOfficialAudioSeekInfo('ets-2024-test-01', 5, 101), null);

  // Mock / prediction tests return null to avoid playing mismatched tapes
  assert.equal(getOfficialAudioSeekInfo('toeic-2025-mock-01', 1, 1), null);
  assert.equal(getOfficialAudioSeekInfo('toeic-2026-challenger-01', 3, 32), null);

  // Verified official ETS tests return authentic video info matching audio tape
  const infoT2 = getOfficialAudioSeekInfo('ets-2024-test-02', 1, 1);
  assert.ok(infoT2);
  assert.equal(infoT2.videoId, 'raHtElcm2U4');
  assert.equal(infoT2.timestamp, 66);
  assert.equal(infoT2.duration, 25);

  const infoT3 = getOfficialAudioSeekInfo('ets-2024-test-03', 1, 1);
  assert.ok(infoT3);
  assert.equal(infoT3.videoId, 'we-X6ao8gkY');
  assert.equal(infoT3.timestamp, 77);
  assert.equal(infoT3.duration, 23);

  // Unaudited or mock tests return null to ensure zero false playback
  assert.equal(getOfficialAudioSeekInfo('ets-2023-test-01', 1, 1), null);

  // Timestamps dictionary contains all 100 questions
  assert.equal(typeof ETS_2024_TEST_01_TIMESTAMPS[1], 'number');
  assert.equal(typeof ETS_2024_TEST_01_TIMESTAMPS[100], 'number');
});

test('ETS_2024_TEST_01_YOUTUBE covers all 4 listening parts', () => {
  assert.equal(typeof ETS_2024_TEST_01_YOUTUBE[1]?.videoId, 'string');
  assert.equal(typeof ETS_2024_TEST_01_YOUTUBE[2]?.videoId, 'string');
  assert.equal(typeof ETS_2024_TEST_01_YOUTUBE[3]?.videoId, 'string');
  assert.equal(typeof ETS_2024_TEST_01_YOUTUBE[4]?.videoId, 'string');
});

test('getToeicVoice provides variety of English native accents', () => {
  const v1 = getToeicVoice(1, 1);
  const v2 = getToeicVoice(2, 1);
  const v3 = getToeicVoice(3, 1);
  assert.ok(v1.startsWith('en-'));
  assert.ok(v2.startsWith('en-'));
  assert.ok(v3.startsWith('en-'));
  assert.notEqual(v1, v2);
});

test('toeicAudio safely handles lifecycle methods in headless/Node environment', () => {
  assert.equal(toeicAudio.isAvailable(), false);
  assert.equal(toeicAudio.isPlaying(), false);
  assert.equal(toeicAudio.isPaused(), false);
  assert.equal(toeicAudio.isLoading(), false);

  assert.doesNotThrow(() => {
    toeicAudio.pause();
    toeicAudio.resume();
    toeicAudio.stop();
  });
});

test('buildToeicSpeechSegments parses multi-speaker dialogues with distinct voices and omits speaker prefixes', () => {
  const group: ToeicQuestionGroup = {
    id: 'g32',
    part: 3,
    title: 'Project timeline discussion',
    transcript: 'Man: Hello Sarah, have you finished the budget draft?\nWoman: Yes, I sent it to your inbox.\nMan 2: Great, let me review it too.',
    questions: [
      {
        id: 'q32',
        part: 3,
        questionNumber: 32,
        questionText: 'What are the speakers discussing?',
        options: [{ label: 'A', text: 'Budget' }],
        correctAnswer: 'A',
        transcript: '',
        explanation: ''
      },
      {
        id: 'q33',
        part: 3,
        questionNumber: 33,
        questionText: 'Where did the woman send the draft?',
        options: [{ label: 'A', text: 'Inbox' }],
        correctAnswer: 'A',
        transcript: '',
        explanation: ''
      }
    ]
  };

  const segments = buildToeicSpeechSegments(3, group.questions[0], group);
  // Segments: 1 Intro ("Questions 32 through 33...") + 3 Dialogue lines + 1 Questions prompt
  assert.equal(segments.length, 5);

  // Intro: Narrator announces question range first
  assert.equal(segments[0].text, 'Questions 32 through 33 refer to the following conversation.');

  // Line 1: Man speaks with a male Natural voice (no "Man:" prefix)
  assert.match(segments[1].voiceId, /(Andrew|Brian|Ryan|William)/);
  assert.equal(segments[1].text, 'Hello Sarah, have you finished the budget draft?');

  // Line 2: Woman speaks with a female Natural voice (no "Woman:" prefix)
  assert.match(segments[2].voiceId, /(Ava|Emma|Sonia|Natasha)/);
  assert.equal(segments[2].text, 'Yes, I sent it to your inbox.');

  // Line 3: Second man speaks with a different male Natural voice
  assert.match(segments[3].voiceId, /(Andrew|Brian|Ryan|William)/);
  assert.notEqual(segments[3].voiceId, segments[1].voiceId);
  assert.equal(segments[3].text, 'Great, let me review it too.');

  // Questions prompt directly after dialogue
  assert.match(segments[4].text, /Number 32\..*What are the speakers discussing\?/);
});

test('buildToeicSpeechSegments structures Part 4 talk with question-range intro first', () => {
  const group: ToeicQuestionGroup = {
    id: 'g71',
    part: 4,
    title: 'Traffic Announcement',
    transcript: 'Attention drivers, highway 101 is closed due to construction.',
    questions: [
      {
        id: 'q71',
        part: 4,
        questionNumber: 71,
        questionText: 'What is the talk mainly about?',
        options: [{ label: 'A', text: 'Road closure' }],
        correctAnswer: 'A',
        transcript: '',
        explanation: ''
      }
    ]
  };

  const segments = buildToeicSpeechSegments(4, group.questions[0], group);
  assert.equal(segments.length, 3);
  assert.match(segments[0].text, /Question 71 refers to the following talk\./);
  assert.match(segments[1].text, /highway 101 is closed/);
  assert.ok(segments[1].voiceId.startsWith('en-'));
  assert.ok(segments[2].voiceId.startsWith('en-'));
  assert.notEqual(segments[2].voiceId, segments[1].voiceId);
  assert.match(segments[2].text, /Number 71\..*What is the talk mainly about\?/);
});

test('toeicTTS safely handles lifecycle methods in headless/Node environment', () => {
  assert.equal(toeicTTS.isAvailable(), false);
  assert.equal(toeicTTS.getPaused(), false);

  // Calling speak with empty text returns early
  toeicTTS.speak('');
  toeicTTS.speak('   ');

  // Calling speak when unavailable calls onError callback
  let errorCaught = false;
  toeicTTS.speak('Test speech', {
    onError: (err) => {
      errorCaught = true;
      assert.match(err.message, /Web Speech API/);
    }
  });
  assert.equal(errorCaught, true);

  // Stop, pause, resume do not throw
  assert.doesNotThrow(() => {
    toeicTTS.pause();
    toeicTTS.resume();
    toeicTTS.stop();
  });
});

test('buildToeicSpeechSegments inserts realistic pauses after Part 1 & Part 2 option letters', () => {
  const p1q: ToeicQuestion = {
    id: 'p1q1',
    part: 1,
    questionNumber: 1,
    imageUrl: '/images/test.jpg',
    options: [
      { label: 'A', text: '(A) She is typing on a keyboard.' },
      { label: 'B', text: '(B) She is writing in a book.' },
      { label: 'C', text: '(C) She is looking through a window.' },
      { label: 'D', text: '(D) She is filing documents.' },
    ],
    correctAnswer: 'A',
    transcript: '',
    explanation: '',
  };

  const p1Segs = buildToeicSpeechSegments(1, p1q);
  // 1 intro + 4 options * (letter + body) = 9 segments
  assert.equal(p1Segs.length, 9);
  assert.equal(p1Segs[0].pauseAfterMs, 650);
  assert.equal(p1Segs[1].text, 'A.');
  assert.equal(p1Segs[1].pauseAfterMs, 550);
  assert.equal(p1Segs[2].text, 'She is typing on a keyboard.');
  assert.equal(p1Segs[2].pauseAfterMs, 950);
  assert.equal(p1Segs[7].text, 'D.');
  assert.equal(p1Segs[7].pauseAfterMs, 550);
  assert.equal(p1Segs[8].text, 'She is filing documents.');
  assert.equal(p1Segs[8].pauseAfterMs, 0);

  const p2q: ToeicQuestion = {
    id: 'p2q7',
    part: 2,
    questionNumber: 7,
    questionText: 'Where did you leave the keys?',
    options: [
      { label: 'A', text: '(A) On the desk.' },
      { label: 'B', text: '(B) At three o’clock.' },
      { label: 'C', text: '(C) Yes, I locked it.' },
    ],
    correctAnswer: 'A',
    transcript: '',
    explanation: '',
  };

  const p2Segs = buildToeicSpeechSegments(2, p2q);
  // 1 intro + 1 question + 3 options * (letter + body) = 8 segments
  assert.equal(p2Segs.length, 8);
  assert.equal(p2Segs[0].pauseAfterMs, 550);
  assert.equal(p2Segs[1].text, 'Where did you leave the keys?');
  assert.equal(p2Segs[1].pauseAfterMs, 900);
  assert.equal(p2Segs[2].text, 'A.');
  assert.equal(p2Segs[2].pauseAfterMs, 550);
  assert.equal(p2Segs[3].text, 'On the desk.');
  assert.equal(p2Segs[3].pauseAfterMs, 950);
  assert.equal(p2Segs[7].pauseAfterMs, 0);
});

test('getOfficialAudioSeekInfo returns authentic ETS YouTube timing for Test 02 and Test 03 Part 2', () => {
  for (let q = 7; q <= 31; q++) {
    const t2 = getOfficialAudioSeekInfo('ets-2024-test-02', 2, q);
    assert.ok(t2, `Test 02 Part 2 Q${q} must have official timestamp`);
    assert.equal(t2.videoId, 'raHtElcm2U4');
    assert.ok(t2.timestamp >= 288);

    const t3 = getOfficialAudioSeekInfo('ets-2024-test-03', 2, q);
    assert.ok(t3, `Test 03 Part 2 Q${q} must have official timestamp`);
    assert.equal(t3.videoId, 'we-X6ao8gkY');
    assert.ok(t3.timestamp >= 328);
  }
});
