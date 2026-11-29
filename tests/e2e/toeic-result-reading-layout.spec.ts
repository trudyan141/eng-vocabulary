import { expect, test } from '@playwright/test';
import { ETS_2024_TEST_01 } from '../../src/data/toeic/ets-2024-test-01';
import { ETS_2024_TEST_02 } from '../../src/data/toeic/ets-2024-test-02';
import { ETS_2024_TEST_03 } from '../../src/data/toeic/ets-2024-test-03';
import { TOEIC_TESTS } from '../../src/data/toeic';
import { calculateToeicScore } from '../../src/lib/toeic/scoring';

const answers: Record<number, 'A' | 'B' | 'C' | 'D'> = {};
let listeningWrong = 0;
let readingWrong = 0;
for (const part of ETS_2024_TEST_01.parts) {
  for (const group of part.groups) {
    for (const question of group.questions) {
      const isListening = part.partNumber <= 4;
      const wrongLimit = isListening ? 8 : 13;
      const wrongCount = isListening ? listeningWrong : readingWrong;
      const answer = wrongCount < wrongLimit
        ? (question.correctAnswer === 'A' ? 'B' : 'A')
        : question.correctAnswer;
      answers[question.questionNumber] = answer;
      if (answer !== question.correctAnswer) {
        if (isListening) listeningWrong++;
        else readingWrong++;
      }
    }
  }
}

const { score, partStats } = calculateToeicScore(ETS_2024_TEST_01, answers);
const test02Score = calculateToeicScore(ETS_2024_TEST_02, {});
const attempt = {
  id: 'toeic-layout-fixture',
  testId: 'ets-2024-test-01',
  testTitle: 'ETS TOEIC 2024 - Test 01',
  mode: 'full' as const,
  startedAt: 1_800_000_000_000,
  completedAt: 1_800_005_880_000,
  timeSpentSeconds: 5_880,
  answers,
  flags: [],
  score,
  partStats,
};

test('TOEIC result shows a 945 score, readable Part 5 blanks and continuous Part 6/7 paragraphs', async ({ page }, testInfo) => {
  await page.addInitScript(value => {
    localStorage.setItem('toeic_history', JSON.stringify([value]));
  }, attempt);

  await page.goto('/toeic/ets-2024-test-01/result/toeic-layout-fixture');
  await expect(page.locator('.toeic-score-big').first()).toContainText('945');
  await expect(page.locator('.floating-pami')).toBeHidden();

  const part5Question = page.locator('#review-q-102');
  await part5Question.scrollIntoViewIfNeeded();
  await expect(part5Question.locator('.toeic-inline-blank')).toHaveCount(1);
  await expect(part5Question.getByRole('button', { name: 'Giải thích bằng Gemini' })).toBeVisible();

  const part6Question = page.locator('#review-q-131');
  await part6Question.scrollIntoViewIfNeeded();
  await part6Question.locator('.toeic-review-passage-summary').click();
  await expect(part6Question.locator('.toeic-doc-paragraph p').first()).toContainText(
    'beautiful, eco-friendly garden'
  );

  const part7Question = page.locator('#review-q-147');
  await part7Question.scrollIntoViewIfNeeded();
  await part7Question.locator('.toeic-review-passage-summary').click();
  await expect(part7Question.locator('.toeic-doc-paragraph p').first()).toContainText(
    'verify that all components are included and place'
  );

  for (const width of [320, 390, 430, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator('#review-q-147')).toBeVisible();
    const widths = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
      overflowers: Array.from(document.querySelectorAll<HTMLElement>('body *'))
        .map(element => ({
          tag: element.tagName,
          className: typeof element.className === 'string' ? element.className : '',
          id: element.id,
          left: Math.round(element.getBoundingClientRect().left),
          right: Math.round(element.getBoundingClientRect().right),
          width: Math.round(element.getBoundingClientRect().width),
          text: element.innerText?.trim().replace(/\s+/g, ' ').slice(0, 90),
          parentClass: element.parentElement?.className,
        }))
        .filter(element => element.right > document.documentElement.clientWidth + 1)
        .slice(0, 12),
    }));
    expect(widths.content, `horizontal overflow at ${width}px: ${JSON.stringify(widths.overflowers)}`)
      .toBeLessThanOrEqual(widths.viewport);
    if (width === 320 || width === 1280) {
      await page.screenshot({ path: testInfo.outputPath(`result-${width}px.png`) });
    }
  }
});

test('ETS Test 02 Rainsy article renders as paragraphs before its question choices', async ({ page }, testInfo) => {
  const attempt = {
    id: 'toeic-rainsy-fixture',
    testId: 'ets-2024-test-02',
    testTitle: 'ETS TOEIC 2024 - Test 02',
    mode: 'full' as const,
    startedAt: 1_800_000_000_000,
    completedAt: 1_800_005_880_000,
    timeSpentSeconds: 5_880,
    answers: {},
    flags: [],
    score: test02Score.score,
    partStats: test02Score.partStats,
  };
  await page.addInitScript(value => {
    localStorage.setItem('toeic_history', JSON.stringify([value]));
  }, attempt);

  await page.goto('/toeic/ets-2024-test-02/result/toeic-rainsy-fixture');
  const question = page.locator('#review-q-151');
  await question.scrollIntoViewIfNeeded();
  await question.locator('.toeic-review-passage-summary').click();
  const passage = question.locator('.toeic-review-passage-body');

  await expect(passage.locator('.toeic-doc-table')).toHaveCount(0);
  await expect(passage.locator('.toeic-doc-heading')).toContainText('Rainsy To Move Headquarters');
  await expect(passage).toContainText(
    'Rainsy helps these businesses manage and understand their customer data.'
  );
  await expect(passage).toContainText(
    'The company\'s new Dade offices are located at 12 Glacier Parkway.'
  );
  await expect(question.locator('.toeic-options-list')).toContainText(
    'It stores and analyzes consumer information.'
  );
  await page.screenshot({ path: testInfo.outputPath('rainsy-reading-1280px.png') });
});

test('ETS Test 02 Shipping article reads continuously while a real schedule remains a table', async ({ page }, testInfo) => {
  const shippingAttempt = {
    id: 'toeic-shipping-fixture',
    testId: 'ets-2024-test-02',
    testTitle: 'ETS TOEIC 2024 - Test 02',
    mode: 'full' as const,
    startedAt: 1_800_000_000_000,
    completedAt: 1_800_005_880_000,
    timeSpentSeconds: 5_880,
    answers: {},
    flags: [],
    score: test02Score.score,
    partStats: test02Score.partStats,
  };
  await page.addInitScript(value => {
    localStorage.setItem('toeic_history', JSON.stringify([value.shipping, value.schedule]));
  }, { shipping: shippingAttempt, schedule: attempt });

  await page.goto('/toeic/ets-2024-test-02/result/toeic-shipping-fixture');
  const shippingQuestion = page.locator('#review-q-168');
  await shippingQuestion.scrollIntoViewIfNeeded();
  await shippingQuestion.locator('.toeic-review-passage-summary').click();
  const shippingPassage = shippingQuestion.locator('.toeic-review-passage-body');
  await expect(shippingPassage.locator('.toeic-doc-paragraph').first()).toBeVisible();
  await expect(shippingPassage.locator('.toeic-doc-columns')).toHaveCount(0);
  await expect(shippingPassage.locator('.toeic-doc-table')).toHaveCount(0);
  await expect(shippingPassage).toContainText('Shipping Disruptions');
  await expect(shippingPassage).toContainText('investors, and government officials');
  await expect(shippingPassage).toContainText('Either way, suppliers risk triggering customer dissatisfaction.');
  await page.screenshot({ path: testInfo.outputPath('shipping-reading-layout.png') });

  await page.goto('/toeic/ets-2024-test-01/result/toeic-layout-fixture');
  const scheduleQuestion = page.locator('#review-q-149');
  await scheduleQuestion.scrollIntoViewIfNeeded();
  await scheduleQuestion.locator('.toeic-review-passage-summary').click();
  await expect(scheduleQuestion.locator('.toeic-review-passage-body .toeic-doc-table')).toBeVisible();
  await expect(scheduleQuestion.locator('.toeic-review-passage-body .toeic-doc-table')).toContainText('Winnipeg');
  await expect(scheduleQuestion.locator('.toeic-review-passage-body .toeic-doc-table')).toContainText('Toulouse');
});

test('ETS Test 02 survey ratings and receipt columns stay aligned as tables', async ({ page }, testInfo) => {
  const fixture = {
    id: 'toeic-test02-table-fixture',
    testId: 'ets-2024-test-02',
    testTitle: 'ETS TOEIC 2024 - Test 02',
    mode: 'full' as const,
    startedAt: 1_800_000_000_000,
    completedAt: 1_800_005_880_000,
    timeSpentSeconds: 5_880,
    answers: {},
    flags: [],
    score: test02Score.score,
    partStats: test02Score.partStats,
  };
  await page.addInitScript(value => {
    localStorage.setItem('toeic_history', JSON.stringify([value]));
  }, fixture);

  await page.goto('/toeic/ets-2024-test-02/result/toeic-test02-table-fixture');
  for (const [questionNumber, expected] of [[176, 'Sweetness'], [186, 'Quantity']] as const) {
    const question = page.locator(`#review-q-${questionNumber}`);
    await question.scrollIntoViewIfNeeded();
    await question.locator('.toeic-review-passage-summary').click();
    const table = question.locator('.toeic-review-passage-body .toeic-doc-table').last();
    await expect(table).toBeVisible();
    await expect(table).toContainText(expected);
    if (questionNumber === 176) await expect(table).toContainText('Peanut Brittle');
    if (questionNumber === 186) await expect(table).toContainText('$152.00');
    await table.scrollIntoViewIfNeeded();
    if (testInfo.project.name === 'mobile') {
      const wrapper = question.locator('.toeic-doc-table-wrap').last();
      const overflow = await wrapper.evaluate(element => element.scrollWidth - element.clientWidth);
      expect(overflow, `table should fit without horizontal scrolling (overflow ${overflow}px)`).toBeLessThanOrEqual(1);
      if (questionNumber === 176) {
        const firstRating = table.locator('tbody tr').first();
        await expect(firstRating.locator('td[data-label="Sweetness"]')).toHaveText('2');
        await expect(firstRating.locator('td[data-label="Colour"]')).toHaveText('4');
      }
    }
    await page.screenshot({ path: testInfo.outputPath(`reading-table-${questionNumber}.png`) });
    await question.locator('.toeic-review-passage-summary').click();
  }
});

test('ETS Test 03 shows confirmations, chats, articles, and schedules in distinct formats', async ({ page }, testInfo) => {
  const score = calculateToeicScore(ETS_2024_TEST_03, {});
  const fixture = {
    id: 'toeic-test03-format-fixture',
    testId: 'ets-2024-test-03',
    testTitle: 'ETS TOEIC 2024 - Test 03',
    mode: 'full' as const,
    startedAt: 1_800_000_000_000,
    completedAt: 1_800_005_880_000,
    timeSpentSeconds: 5_880,
    answers: {},
    flags: [],
    score: score.score,
    partStats: score.partStats,
  };
  await page.addInitScript(value => {
    localStorage.setItem('toeic_history', JSON.stringify([value]));
  }, fixture);
  await page.goto('/toeic/ets-2024-test-03/result/toeic-test03-format-fixture');

  const booking = page.locator('#review-q-153');
  await booking.scrollIntoViewIfNeeded();
  await booking.locator('.toeic-review-passage-summary').click();
  await expect(booking.locator('.toeic-doc-fields')).toBeVisible();
  await expect(booking.locator('.toeic-doc-fields')).toContainText('Credit card ending in 1037');

  const chat = page.locator('#review-q-172');
  await chat.scrollIntoViewIfNeeded();
  await chat.locator('.toeic-review-passage-summary').click();
  await expect(chat.locator('.toeic-doc-chat')).toBeVisible();
  await expect(chat.locator('.toeic-doc-chat-item')).toHaveCount(8);
  await expect(chat.locator('.toeic-doc-chat-sender').first()).toContainText('Marcus Steuber');
  await chat.locator('.toeic-doc-chat').scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath('chat-messages-layout.png') });

  const article = page.locator('#review-q-181');
  await article.scrollIntoViewIfNeeded();
  await article.locator('.toeic-review-passage-summary').click();
  await expect(article.locator('.toeic-review-passage-body')).toContainText('easy-to-use app');
  await expect(article.locator('.toeic-doc-columns')).toHaveCount(0);

  const schedule = page.locator('#review-q-186');
  await schedule.scrollIntoViewIfNeeded();
  await schedule.locator('.toeic-review-passage-summary').click();
  await expect(schedule.locator('.toeic-doc-list')).toContainText('Wild Open Range');
  await expect(schedule.locator('.toeic-doc-list')).toContainText('To Be Announced');

  const multiDocument = page.locator('#review-q-196');
  await multiDocument.scrollIntoViewIfNeeded();
  await multiDocument.locator('.toeic-review-passage-summary').click();
  const documents = multiDocument.locator('.toeic-review-passage-body .toeic-doc-card');
  await expect(documents).toHaveCount(3);
  await expect(multiDocument.locator('.toeic-review-passage-body'))
    .toContainText('company-wide e-mail to explain it.');
  await expect(multiDocument.locator('.toeic-review-passage-body'))
    .toContainText('More effort could be made to reuse supplies');
  await documents.nth(1).scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath('woolf-three-source-documents.png') });
});

test('ETS Test 03 exam room preserves Woolf document boundaries and numbered recommendations', async ({ page }, testInfo) => {
  await page.addInitScript(draft => {
    localStorage.setItem('toeic_draft_ets-2024-test-03', JSON.stringify(draft));
  }, {
    testId: 'ets-2024-test-03',
    mode: 'part',
    selectedPart: 7,
    startedAt: 1_800_000_000_000,
    lastSavedAt: 1_800_000_000_000,
    remainingSeconds: 3000,
    answers: {},
    flags: [],
    currentQuestionNumber: 196,
  });

  await page.goto('/toeic/ets-2024-test-03/exam?mode=part&part=7');
  const passage = page.locator('.toeic-passage-text');
  await expect(passage.locator('.toeic-doc-card')).toHaveCount(3);
  await expect(passage.getByRole('heading', { name: 'Woolf Flooring Report Summary' }))
    .toBeVisible();
  await expect(passage.locator('.toeic-doc-ordered-list li')).toHaveCount(4);
  await expect(passage.locator('.toeic-doc-ordered-list'))
    .toHaveCSS('list-style-type', 'decimal');
  await expect(passage).toContainText('company-wide e-mail to explain it.');
  await passage.locator('.toeic-doc-card').nth(2).scrollIntoViewIfNeeded();
  await page.screenshot({ path: testInfo.outputPath('woolf-exam-room-documents.png') });
});

test('ETS Test 05 restores the article, purchase order, and three-source reading layouts', async ({ page }, testInfo) => {
  const testDefinition = TOEIC_TESTS.find(test => test.id === 'ets-2024-test-05');
  expect(testDefinition).toBeTruthy();
  const result = calculateToeicScore(testDefinition!, {});
  const fixture = {
    id: 'toeic-test05-format-fixture',
    testId: testDefinition!.id,
    testTitle: testDefinition!.title,
    mode: 'full' as const,
    startedAt: 1_800_000_000_000,
    completedAt: 1_800_005_880_000,
    timeSpentSeconds: 5_880,
    answers: {},
    flags: [],
    score: result.score,
    partStats: result.partStats,
  };
  await page.addInitScript(value => {
    localStorage.setItem('toeic_history', JSON.stringify([value]));
  }, fixture);
  await page.goto(`/toeic/${testDefinition!.id}/result/${fixture.id}`);

  const examples = [
    { question: 161, documents: 1, title: 'Aussie Coffee Fair This Weekend' },
    { question: 181, documents: 2, title: 'PURCHASE ORDER' },
    { question: 186, documents: 3, title: 'House Constructed Using 3-D Technology For Sale' },
    { question: 196, documents: 3, title: 'Senano Designs Buys Gendalla in $60 Million Deal' },
  ];

  for (const example of examples) {
    const question = page.locator(`#review-q-${example.question}`);
    await question.scrollIntoViewIfNeeded();
    await question.locator('.toeic-review-passage-summary').click();
    const passage = question.locator('.toeic-review-passage-body');
    await expect(passage.locator('.toeic-doc-card')).toHaveCount(example.documents);
    await expect(passage).toContainText(example.title);
    await expect(passage.locator('.toeic-doc-columns')).toHaveCount(0);
    if (example.question === 181) {
      await expect(passage.locator('.toeic-doc-table')).toHaveCount(2);
      await expect(passage.locator('.toeic-doc-fields').last()).toContainText('$7,360.00');
    }
    await passage.scrollIntoViewIfNeeded();
    await page.screenshot({ path: testInfo.outputPath(`test05-reading-${example.question}.png`) });
    await question.locator('.toeic-review-passage-summary').click();
  }
});

test('exam room audit opens every Part 7 passage in every TOEIC test', async ({ page }, testInfo) => {
  test.setTimeout(240_000);

  let auditedGroups = 0;
  for (const testDefinition of TOEIC_TESTS) {
    const readingGroups = testDefinition.parts
      .filter(part => part.partNumber === 7)
      .flatMap(part => part.groups);
    if (readingGroups.length === 0) continue;
    const getGroupHeading = (group: typeof readingGroups[number]) =>
      group.title || 'Part 7 Reading Passage';

    await page.addInitScript(({ testId, draft }) => {
      localStorage.setItem(`toeic_draft_${testId}`, JSON.stringify(draft));
    }, {
      testId: testDefinition.id,
      draft: {
        testId: testDefinition.id,
        mode: 'part' as const,
        selectedPart: 7 as const,
        startedAt: 1_800_000_000_000,
        lastSavedAt: 1_800_000_000_000,
        remainingSeconds: 3_000,
        answers: {},
        flags: [],
        currentQuestionNumber: readingGroups[0].questions[0]?.questionNumber,
      },
    });
    await page.goto(`/toeic/${testDefinition.id}/exam?mode=part&part=7`);

    for (let groupIndex = 0; groupIndex < readingGroups.length; groupIndex++) {
      const group = readingGroups[groupIndex];
      const passage = page.locator('.toeic-passage-text');
      await expect(passage, `${testDefinition.id} ${group.id} exam passage`).toBeVisible();
      await expect(page.locator('.toeic-passage-title')).toHaveText(getGroupHeading(group));
      const expectedDocuments = (group.passageText?.match(/\n\s*(?:---+|={3,})\s*\n/g) ?? []).length + 1;
      await expect(
        passage.locator('.toeic-doc-card'),
        `${testDefinition.id} ${group.id} document count`
      ).toHaveCount(expectedDocuments);

      const dimensions = await passage.evaluate(element => ({
        width: element.clientWidth,
        scrollWidth: element.scrollWidth,
        tables: Array.from(element.querySelectorAll<HTMLElement>('.toeic-doc-table-wrap'))
          .map(table => ({ width: table.clientWidth, scrollWidth: table.scrollWidth })),
      }));
      expect(
        dimensions.scrollWidth,
        `${testDefinition.id} ${group.id} exam passage overflows: ${JSON.stringify(dimensions)}`
      ).toBeLessThanOrEqual(dimensions.width + 1);
      for (const table of dimensions.tables) {
        expect(
          table.scrollWidth,
          `${testDefinition.id} ${group.id} exam table overflows: ${JSON.stringify(table)}`
        ).toBeLessThanOrEqual(table.width + 1);
      }

      auditedGroups++;
      if (groupIndex < readingGroups.length - 1) {
        const nextLabel = group.questions.length > 1 ? 'Đoạn tiếp theo' : 'Câu tiếp theo';
        await page.getByRole('button', { name: new RegExp(nextLabel) }).click();
        await expect(page.locator('.toeic-passage-title'))
          .toHaveText(getGroupHeading(readingGroups[groupIndex + 1]));
      }
    }
  }
  expect(auditedGroups).toBeGreaterThan(0);
  await page.screenshot({ path: testInfo.outputPath('last-reading-passage-desktop.png') });
});

test('desktop Reading layout audit covers every Part 7 group in every TOEIC test', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Run the all-test corpus audit on desktop before mobile.');
  test.setTimeout(180_000);

  const fixtures = TOEIC_TESTS.map(testDefinition => {
    const result = calculateToeicScore(testDefinition, {});
    return {
      id: `reading-audit-${testDefinition.id}`,
      testId: testDefinition.id,
      testTitle: testDefinition.title,
      mode: 'full' as const,
      startedAt: 1_800_000_000_000,
      completedAt: 1_800_005_880_000,
      timeSpentSeconds: 5_880,
      answers: {},
      flags: [],
      score: result.score,
      partStats: result.partStats,
    };
  });

  await page.addInitScript(attempts => {
    localStorage.setItem('toeic_history', JSON.stringify(attempts));
  }, fixtures);

  let auditedGroups = 0;
  for (const testDefinition of TOEIC_TESTS) {
    const attemptId = `reading-audit-${testDefinition.id}`;
    await page.goto(`/toeic/${testDefinition.id}/result/${attemptId}`);
    const readingGroups = testDefinition.parts
      .filter(part => part.partNumber === 7)
      .flatMap(part => part.groups);

    for (const group of readingGroups) {
      const firstQuestion = group.questions[0];
      if (!firstQuestion) continue;
      const question = page.locator(`#review-q-${firstQuestion.questionNumber}`);
      await question.scrollIntoViewIfNeeded();
      const summary = question.locator('.toeic-review-passage-summary');
      await summary.click();
      const body = question.locator('.toeic-review-passage-body');
      await expect(body, `${testDefinition.id} ${group.id} passage`).toBeVisible();
      const expectedDocuments = (group.passageText?.match(/\n\s*(?:---+|={3,})\s*\n/g) ?? []).length + 1;
      await expect(
        body.locator('.toeic-doc-card'),
        `${testDefinition.id} ${group.id} source document boundaries`
      ).toHaveCount(expectedDocuments);
      await expect(
        body.locator('.toeic-doc-columns'),
        `${testDefinition.id} ${group.id} should not expose extraction columns`
      ).toHaveCount(0);
      if (testDefinition.id === 'ets-2024-test-08' && group.id === 'ets24-t8-p7-g5') {
        await expect(body.locator('.toeic-doc-ordered-list')).toHaveCount(1);
        await expect(body.locator('.toeic-doc-ordered-list li')).toHaveCount(7);
      }
      if (testDefinition.id === 'ets-2024-test-07' && group.id === 'ets24-t7-p7-g14') {
        await expect(body.locator('.toeic-doc-card')).toHaveCount(3);
        await expect(body.locator('.toeic-doc-table')).toHaveCount(1);
        await expect(
          body.locator('.toeic-doc-heading').filter({ hasText: 'Optical Centers Reviews' })
        ).toHaveCount(1);
      }
      if (testDefinition.id === 'ets-2024-test-07' && group.id === 'ets24-t7-p7-g6') {
        await expect(body.locator('.toeic-doc-paragraph')).toHaveCount(4);
        await expect(body).toContainText('For photos of our workshop');
        await expect(body).not.toContainText('ntormation');
      }
      if (testDefinition.id === 'ets-2024-test-04' && group.id === 'ets24-t4-p7-g7') {
        await expect(body.locator('.toeic-doc-paragraph')).toHaveCount(4);
        await expect(
          body.locator('.toeic-doc-heading').filter({ hasText: 'Martino Technical has been providing' })
        ).toHaveCount(0);
        await expect(body).toContainText('more than 30 years.');
      }
      const dimensions = await body.evaluate(element => ({
        width: element.clientWidth,
        scrollWidth: element.scrollWidth,
        tables: Array.from(element.querySelectorAll<HTMLElement>('.toeic-doc-table-wrap'))
          .map(table => ({ width: table.clientWidth, scrollWidth: table.scrollWidth })),
      }));
      expect(
        dimensions.scrollWidth,
        `${testDefinition.id} ${group.id} passage overflows its desktop card: ${JSON.stringify(dimensions)}`
      ).toBeLessThanOrEqual(dimensions.width + 1);
      for (const table of dimensions.tables) {
        expect(
          table.scrollWidth,
          `${testDefinition.id} ${group.id} table overflows on desktop: ${JSON.stringify(table)}`
        ).toBeLessThanOrEqual(table.width + 1);
      }
      auditedGroups++;
    }
  }
  expect(auditedGroups).toBeGreaterThan(0);
});
