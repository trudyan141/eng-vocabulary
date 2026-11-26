import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IELTS_PLACEMENT_BANK } from '../src/data/ielts/placement-bank';
import { IELTS_PARAPHRASE_BANK } from '../src/data/ielts/paraphrases';
import { IELTS_GRAMMAR_LESSONS, IELTS_ROADMAP_STAGES } from '../src/data/ielts/roadmap';
import { IELTS_LISTENING_DRILLS, IELTS_READING_DRILLS } from '../src/data/ielts/drills';
import { IELTS_MOCK_CATALOG } from '../src/data/ielts/catalog';
import { buildIeltsMockTest } from '../src/data/ielts/mock-builder';
import { CORE_VOCAB_300, CORE_VOCAB_TOPICS } from '../src/data/ielts/core-vocab-300';
import { IELTS_BEGINNER_GLOSSARY } from '../src/data/ielts/format-guides';
import {
  mapPlacementScoreToStage,
  pickRandomPlacementSet,
  getIeltsRoadmapProgress,
  recordGrammarQuizAnswer,
  resetGrammarLessonAnswers,
  toggleRoadmapTask,
} from '../src/lib/ielts/roadmap-storage';
import {
  exportIeltsBackupJson,
  getIeltsMistakes,
  recordMistakesFromSection,
  setMistakeResolved,
  updateMistakeReason,
} from '../src/lib/ielts/mistakes';
import {
  deleteSavedAiDrill,
  getAiDrillProgressMap,
  getSavedAiDrills,
  IELTS_AI_SKILL_META,
  saveAiDrillProgress,
  saveGeneratedAiDrill,
} from '../src/lib/ielts/ai-drills-storage';
import { localOnly } from '../src/lib/cloud/types';
import { validateSyncEntity } from '../src/lib/cloud/validation';
import { normalizeSearchText, paginateItems } from '../src/lib/pagination';
import type { IeltsQuestion } from '../src/types/ielts';

function setupMockWindow() {
  const store = new Map<string, string>();
  const mockStorage = {
    get length() {
      return store.size;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    setItem(key: string, val: string) {
      store.set(key, val);
    },
    removeItem(key: string) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
  (globalThis as unknown as Record<string, unknown>).window = globalThis;
  (globalThis as unknown as Record<string, unknown>).localStorage = mockStorage;
}

test('Placement bank has 10 distinct authentic sets (120 unique Qs), no fake options/meta-rules, and real audio on listening Qs', () => {
  assert.equal(IELTS_PLACEMENT_BANK.length, 10);

  const ids = new Set<string>();
  const prompts = new Set<string>();
  let totalQuestions = 0;
  const bannedOptions = new Set(['MAYBE', 'UNKNOWN', 'SOMETIMES', 'ALWAYS', 'BOTH', 'NONE', 'UNCLEAR', 'EQUAL', 'BOTH A & B']);
  const metaRegex = /\b(Task 1|Task 2|CD-IELTS|Band Score|Overall Band)\b/i;

  for (const set of IELTS_PLACEMENT_BANK) {
    assert.equal(set.questions.length, 12, `${set.id} must have 12 questions`);
    for (const q of set.questions) {
      totalQuestions += 1;
      assert.ok(!ids.has(q.id), `Duplicate ID ${q.id}`);
      assert.ok(!prompts.has(q.prompt), `Duplicate prompt in ${q.id}: ${q.prompt}`);
      ids.add(q.id);
      prompts.add(q.prompt);
      assert.ok(q.explanationVi.length > 5);
      assert.ok(q.translationVi && q.translationVi.length > 10, `${q.id} must include full Vietnamese translationVi`);

      // Guard against IELTS exam-rule meta questions
      assert.ok(!metaRegex.test(q.prompt), `${q.id} contains IELTS meta rule: ${q.prompt}`);
      assert.ok(!metaRegex.test(q.passageSnippet || ''), `${q.id} snippet contains IELTS meta rule`);

      // Guard against fake 4th TFNG options
      for (const opt of q.options) {
        assert.ok(!bannedOptions.has(opt.text), `${q.id} has unrealistic option "${opt.text}"`);
      }
      if (q.options.some((o) => o.text === 'NOT GIVEN')) {
        assert.equal(q.options.length, 3, `${q.id} TFNG/YNNG must have strictly 3 options`);
      }
      if (q.category === 'listening') {
        assert.ok(q.audioDialogue && q.audioDialogue.length >= 1, `${q.id} listening must have real audioDialogue`);
      }
    }
  }
  assert.equal(totalQuestions, 120);

  // Check random picker avoids immediate repeat
  const first = IELTS_PLACEMENT_BANK[0];
  for (let i = 0; i < 15; i++) {
    const next = pickRandomPlacementSet(IELTS_PLACEMENT_BANK, first.id);
    assert.notEqual(next.id, first.id);
  }
});

test('Placement score maps cleanly to 4 roadmap stages and beginner grammar/300-word vocab/glossary banks exist', () => {
  assert.equal(mapPlacementScoreToStage(2, 12), 'stage0');
  assert.equal(mapPlacementScoreToStage(6, 12), 'stage1');
  assert.equal(mapPlacementScoreToStage(9, 12), 'stage2');
  assert.equal(mapPlacementScoreToStage(12, 12), 'stage3');

  assert.equal(IELTS_ROADMAP_STAGES.length, 4);
  assert.equal(IELTS_GRAMMAR_LESSONS.length, 6);
  for (const l of IELTS_GRAMMAR_LESSONS) {
    assert.ok(l.formulas.length >= 2, `${l.id} must have structured formulas`);
    assert.ok(l.rulePointsVi.length >= 2, `${l.id} must have line-by-line rule points`);
    assert.equal(l.quizzes.length, 3, `${l.id} must have 3 practice quizzes`);
    for (const qz of l.quizzes) {
      assert.ok(qz.translationVi && qz.translationVi.length > 10, `${l.id} quiz must include translationVi`);
    }
  }
  assert.ok(IELTS_PARAPHRASE_BANK.length >= 30);

  // 300 real core IELTS words across 10 topics with real examples, translations, word+sentence IPA
  assert.equal(CORE_VOCAB_300.length, 300);
  assert.equal(CORE_VOCAB_TOPICS.length, 10);
  const seenWords = new Set<string>();
  for (const w of CORE_VOCAB_300) {
    assert.ok(!seenWords.has(w.word), `Duplicate core vocab word: ${w.word}`);
    seenWords.add(w.word);
    assert.ok(w.ipa.startsWith('/') && w.ipa.endsWith('/') && !w.ipa.includes('^'), `Invalid IPA for ${w.word}: ${w.ipa}`);
    assert.ok(w.meaningVi.length > 0 && !/[\u4e00-\u9fff]/.test(w.meaningVi), `Non-Vietnamese meaning for ${w.word}`);
    assert.ok(
      w.example.length > 15 && !w.example.includes('IELTS learners often encounter'),
      `Generic or short example for ${w.word}: ${w.example}`
    );
    assert.ok(
      new RegExp(`\\b${w.word}\\b`, 'i').test(w.example),
      `Example sentence for "${w.word}" must contain exact word for Gap-Fill: ${w.example}`
    );
    assert.ok(w.exampleVi && w.exampleVi.length > 10, `Missing exampleVi for ${w.word}`);
    assert.ok(w.exampleIpa && w.exampleIpa.startsWith('/') && w.exampleIpa.endsWith('/'), `Invalid exampleIpa for ${w.word}`);
  }

  // Beginner terminology glossary explicitly explains Skimming & Scanning + 3-step method + app links
  const terms = IELTS_BEGINNER_GLOSSARY.map((g) => g.term).join(' ');
  assert.ok(terms.includes('Skimming') && terms.includes('Scanning') && terms.includes('Distractor'));
  for (const item of IELTS_BEGINNER_GLOSSARY) {
    assert.ok(item.practiceStepsVi.length >= 3, `${item.term} must have >= 3 concrete practice steps`);
    assert.ok(item.appLinks.length >= 1, `${item.term} must link to real app practice route`);
    assert.ok(item.aiDrillSkill, `${item.term} must have an aiDrillSkill`);
  }

  for (const part of IELTS_LISTENING_DRILLS) {
    for (const grp of part.groups) {
      for (const q of grp.questions) {
        assert.ok(q.translationVi && q.translationVi.length > 8, `Listening drill ${q.id} missing translationVi`);
      }
    }
  }
  for (const passage of IELTS_READING_DRILLS) {
    for (const grp of passage.groups) {
      for (const q of grp.questions) {
        assert.ok(q.translationVi && q.translationVi.length > 8, `Reading drill ${q.id} missing translationVi`);
      }
    }
  }
  const sampleMock = buildIeltsMockTest(IELTS_MOCK_CATALOG[0]);
  for (const part of sampleMock.listening) {
    for (const grp of part.groups) {
      for (const q of grp.questions) {
        assert.ok(q.translationVi && q.translationVi.length > 8, `Mock listening ${q.id} missing translationVi`);
      }
    }
  }
  for (const passage of sampleMock.reading) {
    for (const grp of passage.groups) {
      for (const q of grp.questions) {
        assert.ok(q.translationVi && q.translationVi.length > 8, `Mock reading ${q.id} missing translationVi`);
      }
    }
  }
});

test('Mistake book auto-records wrong questions, tags reasons, resolves on retry, and exports credential-free backup', async () => {
  setupMockWindow();

  const rp = await toggleRoadmapTask('s0-ipa');
  assert.ok(rp.completedTaskIds.includes('s0-ipa'));
  assert.ok(getIeltsRoadmapProgress().completedTaskIds.includes('s0-ipa'));

  const sampleQ: IeltsQuestion[] = [
    {
      id: 'q-tfng',
      questionNumber: 1,
      type: 'tfng',
      prompt: 'The tower is taller than 50 metres.',
      correctAnswers: ['NOT GIVEN'],
      explanationVi: 'Bài không đề cập chiều cao.',
      translationVi: 'Tòa tháp cao hơn 50 mét.',
    },
    {
      id: 'q-gap',
      questionNumber: 2,
      type: 'gap_fill',
      prompt: 'Material used: ___',
      correctAnswers: ['glass'],
      maxWords: 1,
      explanationVi: 'Trong bài nói dùng kính (glass).',
    },
  ];

  await recordMistakesFromSection({
    skill: 'reading',
    sourceId: 'test-1',
    sourceTitle: 'Sample Reading',
    questions: sampleQ,
    answers: { 1: 'FALSE', 2: 'glass' },
  });

  const mistakes = getIeltsMistakes();
  assert.equal(mistakes.length, 1);
  assert.equal(mistakes[0].questionNumber, 1);
  assert.equal(mistakes[0].reason, 'tfng_vs_ng');
  assert.equal(mistakes[0].translationVi, 'Tòa tháp cao hơn 50 mét.');
  assert.equal(mistakes[0].resolved, false);

  await updateMistakeReason(mistakes[0].id, 'missed_paraphrase');
  assert.equal(getIeltsMistakes()[0].reason, 'missed_paraphrase');

  await setMistakeResolved(mistakes[0].id, true);
  assert.equal(getIeltsMistakes()[0].resolved, true);

  const backupJson = exportIeltsBackupJson();
  assert.ok(!/geminiApiKey|api.?key|secret|password/i.test(backupJson));
});

test('Grammar lessons persist completion when all 3 quizzes are answered correctly and auto-complete s0-grammar', async () => {
  setupMockWindow();

  // Completing all 3 quizzes of lesson 0 records completion for that lesson
  const l0 = IELTS_GRAMMAR_LESSONS[0];
  let prog = await recordGrammarQuizAnswer({
    lessonId: l0.id,
    quizIdx: 0,
    answerKey: l0.quizzes[0].correctKey,
    lessonQuizzes: l0.quizzes,
    totalGrammarLessons: IELTS_GRAMMAR_LESSONS.length,
  });
  assert.equal(prog.completedGrammarLessonIds?.includes(l0.id), false);

  await recordGrammarQuizAnswer({
    lessonId: l0.id,
    quizIdx: 1,
    answerKey: l0.quizzes[1].correctKey,
    lessonQuizzes: l0.quizzes,
    totalGrammarLessons: IELTS_GRAMMAR_LESSONS.length,
  });
  prog = await recordGrammarQuizAnswer({
    lessonId: l0.id,
    quizIdx: 2,
    answerKey: l0.quizzes[2].correctKey,
    lessonQuizzes: l0.quizzes,
    totalGrammarLessons: IELTS_GRAMMAR_LESSONS.length,
  });
  assert.equal(prog.completedGrammarLessonIds?.includes(l0.id), true);
  assert.equal(getIeltsRoadmapProgress().completedGrammarLessonIds?.includes(l0.id), true);

  // Completing remaining 5 lessons auto-marks roadmap task s0-grammar done
  for (const lesson of IELTS_GRAMMAR_LESSONS.slice(1)) {
    for (let i = 0; i < lesson.quizzes.length; i++) {
      prog = await recordGrammarQuizAnswer({
        lessonId: lesson.id,
        quizIdx: i,
        answerKey: lesson.quizzes[i].correctKey,
        lessonQuizzes: lesson.quizzes,
        totalGrammarLessons: IELTS_GRAMMAR_LESSONS.length,
      });
    }
  }
  assert.equal(prog.completedGrammarLessonIds?.length, 6);
  assert.ok(prog.completedTaskIds.includes('s0-grammar'));

  // Resetting one lesson's quiz answers clears its quiz picks cleanly
  const reset = await resetGrammarLessonAnswers(l0.id);
  assert.equal(reset.grammarQuizAnswers?.[`${l0.id}:0`], undefined);
});

test('AI drills storage: skill library persistence, progress tracking, deletion, and cloud validation contract', async () => {
  setupMockWindow();

  assert.equal(IELTS_AI_SKILL_META.length, 6);
  assert.equal(localOnly('local', 'ielts_ai_drills_v1'), true);
  assert.equal(localOnly('local', 'ielts_ai_drill_progress_v1'), true);
  assert.equal(localOnly('practice', 'ielts:ai_drill:demo-1'), false);
  assert.equal(localOnly('practice', 'ielts:ai_drill_progress:demo-1'), false);

  assert.doesNotThrow(() =>
    validateSyncEntity(
      'practice',
      'ielts:ai_drill:demo-1',
      {
        id: 'ielts:ai_drill:demo-1',
        updatedAt: Date.now(),
        feature: 'ielts',
        href: '/ielts/ai-drills?skill=tfng_logic',
        title: 'AI Drill Demo',
        data: {},
      },
      false
    )
  );
  assert.doesNotThrow(() =>
    validateSyncEntity(
      'practice',
      'ielts:ai_drill_progress:demo-1',
      {
        id: 'ielts:ai_drill_progress:demo-1',
        updatedAt: Date.now(),
        feature: 'ielts',
        href: '/ielts/ai-drills?skill=tfng_logic',
        title: 'Tiến độ: demo-1',
        data: {},
      },
      false
    )
  );

  const d1 = await saveGeneratedAiDrill({
    id: 'demo-skim-1',
    skill: 'skimming_scanning',
    level: 'beginner',
    title: 'Westfield Recycling Drill',
    targetTechniqueVi: 'Đọc lướt tìm ý chính và năm.',
    contextText: 'In 1998 Westfield launched a recycling program.',
    questions: [
      {
        id: 'q1',
        prompt: 'What year did it launch?',
        options: ['1995', '1998'],
        correctAnswer: '1998',
        explanationVi: 'Bài nêu rõ mốc 1998.',
      },
    ],
  });
  const d2 = await saveGeneratedAiDrill({
    id: 'demo-tfng-1',
    skill: 'tfng_logic',
    level: 'intermediate',
    title: 'Solar Adoption Logic',
    targetTechniqueVi: 'Phân biệt FALSE và NOT GIVEN.',
    contextText: 'Solar installations rose in urban rooftops.',
    questions: [
      {
        id: 'q1',
        prompt: 'Solar installations fell.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctAnswer: 'FALSE',
        explanationVi: 'Bài ghi rose, trái với fell.',
      },
    ],
  });

  assert.equal(d1.saved.id, 'demo-skim-1');
  assert.equal(d2.syncState, 'local_guest');
  assert.equal(getSavedAiDrills().length, 2);
  assert.equal(getSavedAiDrills('skimming_scanning').length, 1);
  assert.equal(getSavedAiDrills('tfng_logic').length, 1);
  assert.equal(getSavedAiDrills('speaking_peel').length, 0);

  await saveAiDrillProgress({
    drillId: 'demo-skim-1',
    skill: 'skimming_scanning',
    answers: { q1: '1998' },
    submitted: true,
    correctCount: 1,
    totalCount: 1,
    attemptsCount: 1,
    completedAt: 1700000000000,
  });

  const progMap = getAiDrillProgressMap();
  assert.equal(progMap['demo-skim-1']?.submitted, true);
  assert.equal(progMap['demo-skim-1']?.correctCount, 1);
  assert.equal(progMap['demo-skim-1']?.attemptsCount, 1);

  const afterDel = await deleteSavedAiDrill('demo-skim-1');
  assert.equal(afterDel.drills.length, 1);
  assert.equal(afterDel.drills[0]?.id, 'demo-tfng-1');
  assert.equal(getSavedAiDrills('skimming_scanning').length, 0);
  assert.equal(getSavedAiDrills('tfng_logic').length, 1);
});

test('Pagination and accent-insensitive Vietnamese search handle 100+ items safely', () => {
  const items = Array.from({ length: 105 }, (_, idx) => ({
    id: `drill-${idx + 1}`,
    title: idx === 42 ? 'Đề Đọc Năng Lượng Mặt Trời' : `Micro-Drill #${idx + 1}`,
  }));

  const p1 = paginateItems(items, 1, 6);
  assert.equal(p1.totalItems, 105);
  assert.equal(p1.totalPages, 18);
  assert.equal(p1.currentPage, 1);
  assert.equal(p1.pageItems.length, 6);
  assert.equal(p1.pageItems[0]?.id, 'drill-1');

  const pLast = paginateItems(items, 99, 6);
  assert.equal(pLast.currentPage, 18);
  assert.equal(pLast.pageItems.length, 3);
  assert.equal(pLast.pageItems[2]?.id, 'drill-105');

  const qNorm = normalizeSearchText('nang luong mat troi');
  const matched = items.filter((item) => normalizeSearchText(item.title).includes(qNorm));
  assert.equal(matched.length, 1);
  assert.equal(matched[0]?.id, 'drill-43');

  const clampedAfterFilter = paginateItems(matched, 12, 6);
  assert.equal(clampedAfterFilter.currentPage, 1);
  assert.equal(clampedAfterFilter.totalPages, 1);
  assert.equal(clampedAfterFilter.pageItems.length, 1);
});
