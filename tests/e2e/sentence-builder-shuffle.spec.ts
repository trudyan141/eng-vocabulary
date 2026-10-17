import {test, expect} from '@playwright/test';

test('cached reversed chunks shuffle, resume stably, assemble correctly and reshuffle on restart', async ({page}) => {
  test.setTimeout(60_000);
  await page.goto('/skills/training?type=sentence_builder&level=A2');
  await expect(page.locator('.lesson-chunks')).toBeVisible();
  // This browser context is isolated: turn its synthetic curated fixture into a
  // legacy cached bank, reproducing lessons saved before the shuffle fix.
  const answers = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('vocabulary-app');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      return await new Promise<string[]>((resolve, reject) => {
        const tx = db.transaction('cloudEntities', 'readwrite');
        const store = tx.objectStore('cloudEntities');
        const request = store.getAll();
        let answers: string[] = [];
        request.onsuccess = () => {
          const entity = request.result.find(row => row.scope === 'guest' && row.kind === 'skillContents' && row.value?.type === 'sentence_builder');
          if (!entity) { reject(new Error('Missing synthetic sentence-builder fixture')); return; }
          const content = entity.value;
          answers = content.items.map((item: {answer: string; chunks: string[]}) => {
            item.chunks = item.answer.replace(/[?.!]/g, '').split(' ').reverse();
            return item.answer;
          });
          store.put({...entity, value:content});
        };
        tx.oncomplete = () => resolve(answers);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error('Fixture transaction aborted'));
      });
    } finally { db.close(); }
  });
  await page.reload();
  const bank = page.locator('.lesson-chunks button');
  await expect(bank).toHaveCount(answers[0].replace(/[?.!]/g, '').split(' ').length);
  const initial = await bank.allTextContents();
  const normalize = (value: string) => value.toLowerCase().replace(/[?.!]/g, '').trim();
  expect(normalize(initial.join(' '))).not.toBe(normalize(answers[0]));
  expect(normalize([...initial].reverse().join(' '))).not.toBe(normalize(answers[0]));
  await bank.first().click();
  await page.locator('h1').click();
  await expect(page.getByText('Đã lưu', {exact:true})).toBeVisible();
  expect(await bank.allTextContents()).toEqual(initial);
  await page.reload();
  await expect(page.locator('#lesson-answer')).toHaveValue(initial[0]);
  expect(await bank.allTextContents()).toEqual(initial);

  for (const answer of answers) {
    await page.locator('#lesson-answer').fill('');
    for (const word of answer.replace(/[?.!]/g, '').split(' ')) {
      await page.locator('.lesson-chunks').getByRole('button', {name:word, exact:true}).first().click();
    }
    await expect(page.locator('#lesson-answer')).toHaveValue(answer.replace(/[?.!]/g, ''));
    await page.getByRole('button', {name:'Kiểm tra câu trả lời', exact:true}).click();
    await expect(page.locator('.lesson-feedback.correct')).toBeVisible();
    await page.getByRole('button', {name:/^(Câu tiếp theo|Hoàn thành bài học)$/}).click();
    await expect(page.getByText('Đang lưu…', {exact:true})).toHaveCount(0);
  }
  await expect(page.getByRole('heading', {name:'Bạn đã hoàn thành buổi luyện!'})).toBeVisible();
  await page.getByRole('button', {name:'Luyện lại bài này'}).click();
  await expect(page.locator('#lesson-answer')).toHaveValue('');
  await expect(bank).toHaveCount(initial.length);
  expect(await bank.allTextContents()).not.toEqual(initial);
});
