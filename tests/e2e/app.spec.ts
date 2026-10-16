import { test, expect, type Page } from '@playwright/test';

// Local lab samples only: no entered text or credentials are collected.
test.beforeEach(async ({ page }) => {
  await page.route('https://api.dictionaryapi.dev/**', route => route.abort());
  await page.addInitScript(() => {
    const samples: { type: string; name: string; duration: number }[] = [];
    Object.defineProperty(window, '__labTimings', { value: samples });
    for (const type of ['longtask', 'event']) {
      if (!PerformanceObserver.supportedEntryTypes.includes(type)) continue;
      new PerformanceObserver(list => {
        for (const item of list.getEntries()) samples.push({ type: item.entryType, name: item.name, duration: item.duration });
      }).observe({ type, buffered: true, durationThreshold: 16 } as PerformanceObserverInit);
    }
  });
});
test.afterEach(async ({ page }, info) => {
  const samples = await page.evaluate(() => (window as Window & { __labTimings?: unknown[] }).__labTimings ?? []);
  await info.attach('lab-interactions', { body: JSON.stringify({ note: 'Unthrottled fixture lab samples, not field INP; current document only.', samples }), contentType: 'application/json' });
});

async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
}

test('home, navigation and appearance persist across reload', async ({ page }, info) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('The language desk');
  const nav = page.getByRole('navigation', { name: info.project.name === 'mobile' ? 'Mobile navigation' : 'Main navigation' });
  await expect(nav).toBeVisible();
  await expect(nav.getByRole('link')).toHaveCount(info.project.name === 'mobile' ? 4 : 10);
  await noOverflow(page);
  await page.screenshot({ path: `.local/screenshots/home-${info.project.name}.png`, fullPage: true });
  await page.goto('/settings');
  await page.getByRole('button', { name: 'Dark', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Dark', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Light', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await noOverflow(page);
});

test('feature entry points fit the viewport and old News links redirect', async ({ page }) => {
  for (const route of ['/vocabulary', '/practice', '/reading', '/listening', '/speaking', '/settings', '/speaking/ipa-pronounciation']) {
    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    await noOverflow(page);
  }
  await page.goto('/news');
  await expect(page).toHaveURL(/\/reading\/today-news$/);
});

test('a suggested word searches the chosen word and persists in the collection', async ({ page }) => {
  await page.route('**/api.datamuse.com/**', route => route.fulfill({ json: [{ word: 'curiosity', score: 100 }] }));
  await page.route('**/api/dictionary?**', route => route.fulfill({ json: [{ word: 'curiosity', phonetic: '/kjʊəˈriɒsəti/', phonetics: [],
    meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'A desire to learn.', example: 'Curiosity brings discovery.', synonyms: [], antonyms: [] }], synonyms: [], antonyms: [] }], sourceUrls: [] }] }));
  await page.route('**/api/translate', route => route.fulfill({ json: { translations:(route.request().postDataJSON().texts||[route.request().postDataJSON().text]).map(()=> 'Sự tò mò'),translated:'Sự tò mò' } }));
  await page.goto('/');
  await page.getByRole('button', { name: 'curiosity', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'curiosity', exact: true })).toBeVisible();
  await page.getByRole('button', { name: /save/i }).first().click();
  await expect(page.getByText('Word saved to your collection!')).toBeVisible();
  await page.goto('/vocabulary/my-words');
  await expect(page.getByText('curiosity', { exact: true }).first()).toBeVisible();
  await page.reload();
  await expect(page.getByText('curiosity', { exact: true }).first()).toBeVisible();
  await noOverflow(page);
});

test('saved Reading stories open and cloze practice preserves the article', async ({ page }) => {
  await page.addInitScript(() => {
    const story = { id: 'fixture-story', title: 'A useful little habit', content: 'Curiosity helps people discover interesting stories and understand different perspectives.\n\nA little practice makes learning easier every day.', cefrLevel: 'B1', duration: 2, createdAt: '2026-10-15', vocabularyWords: [{word:'Curiosity',meaning:'sự tò mò'}, {word:'discover',meaning:'khám phá'}, {word:'practice',meaning:'luyện tập'}], mode: 'story' };
    localStorage.setItem('reading_stories', JSON.stringify([{ ...story, progress: 40 }]));
    localStorage.setItem('story_fixture-story', JSON.stringify(story));
  });
  await page.goto('/reading/practice-reading');
  const title = page.getByText('A useful little habit', { exact: true });
  await expect(title).toBeAttached();
  if (page.viewportSize()!.width < 1024) await expect(title).toBeHidden();
  if (page.viewportSize()!.width < 1024) await page.getByRole('button', { name: 'Lịch sử Reading', exact: true }).click();
  await title.click();
  await expect(page.getByRole('heading', { name: 'A useful little habit' })).toBeVisible();
  await page.getByTitle('Toggle Exercise Mode').click();
  await expect(page.getByRole('button', { name: 'Kiểm tra từ', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Kiểm tra từ', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Quay lại bài đọc' })).toBeVisible();
  await noOverflow(page);
});

test('dictation checks a fixture answer', async ({ page }) => {
  await page.route('**/api/youtube/transcript?**', route => route.fulfill({ json: { videoId: 'fixture1234', title: 'Listening fixture',
    segments: [{ id: 0, text: 'Hello world.', start: 0, duration: 3 }, { id: 1, text: 'A little English every day.', start: 3, duration: 4 }] } }));
  await page.goto('/listening/daily-dictation');
  await page.getByLabel('YouTube video URL').fill('https://www.youtube.com/watch?v=fixture1234');
  await page.getByRole('button', { name: 'Load', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Listening fixture', exact: true })).toBeVisible();
  await page.getByLabel('Your dictation answer').pressSequentially('Hello world.');
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.getByText('✓ Correct!', { exact: true })).toBeVisible();
  await noOverflow(page);
});

for (const mode of ['Roleplay', 'Opinions', 'Your questions']) {
  test(`speaking starts ${mode} with isolated provider fixtures`, async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'speechSynthesis', { value: {
        getVoices: () => [], cancel() {}, pause() {}, resume() {},
        speak(utterance: SpeechSynthesisUtterance) { setTimeout(() => utterance.onend?.(new Event('end') as SpeechSynthesisEvent), 0); },
        addEventListener() {}, removeEventListener() {},
      } });
      Object.defineProperty(window, 'SpeechRecognition', { value: undefined, configurable: true });
      Object.defineProperty(window, 'webkitSpeechRecognition', { value: undefined, configurable: true });
    });
    await page.route('**/api/roleplay', route => route.fulfill({ json: {
      scenario: { title: 'Coffee practice fixture', userRole: 'Customer', aiRole: 'Barista', context: 'A quiet café',
        objectives: [{ id: 'one', description: 'Order a drink' }], rules: { tone: 'friendly', maxUserSentences: 3, aiResponseLength: 'short' } },
      question: 'What helps you learn?', topic: 'Learning', aiMessage: 'Welcome to our speaking fixture.', suggestions: ['A little practice every day.'],
    } }));
    await page.goto('/settings');
    await page.getByLabel('Gemini API key', { exact: true }).fill('test-only-intercepted-key');
    await page.getByRole('button', { name: 'Save Gemini Key' }).click();
    await expect(page.getByText('Gemini API key saved', { exact: true })).toBeVisible();
    await page.goto('/speaking/roleplay');
    await page.getByRole('button', { name: mode, exact: true }).click();
    await expect(page.getByRole('button', { name: mode, exact: true })).toHaveAttribute('aria-pressed', 'true');
    await page.getByLabel('Speaking scenario or questions').fill(mode === 'Your questions' ? 'What helps you learn?' : 'Coffee practice B1');
    await page.getByRole('button', { name: 'Start speaking practice' }).click();
    await expect(page.getByRole('log',{name:'Conversation',exact:true}).getByText(mode === 'Roleplay' ? 'Welcome to our speaking fixture.' : 'What helps you learn?',{exact:true})).toBeVisible();
    await noOverflow(page);
  });
}


test('dictionary result is usable while optional translation is stalled', async ({ page }) => {
  await page.route('**/api/dictionary?**', route => route.fulfill({ json: [{ word: 'curiosity', phonetics: [], meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'A desire to learn.', synonyms: [], antonyms: [] }], synonyms: [], antonyms: [] }] }] }));
  await page.route('**/api/translate', () => {});
  await page.goto('/');
  await page.getByRole('button', { name: 'curiosity', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'curiosity', exact: true })).toBeVisible({ timeout: 2500 });
  await expect(page.getByRole('button', { name: 'Look up word' })).toBeEnabled();
  await expect(page.getByText('Adding Vietnamese notes.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: /save/i }).first().click();
  await expect(page.getByText('Word saved to your collection!')).toBeVisible();
});

test('a stalled dictionary request ends with a retry instead of an endless spinner', async ({ page }) => {
  await page.route('**/api/dictionary?**', () => {});
  await page.goto('/');
  await page.getByRole('button', { name: 'serendipity', exact: true }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'dictionary' })).toContainText('did not respond in time', { timeout: 12000 });
  await expect(page.getByRole('button', { name: 'Look up word' })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Try again', exact: true })).toBeVisible();
});

test('palette selection persists alongside dark appearance', async ({ page }) => {
  await page.goto('/settings');
  await page.getByRole('button', { name: 'Mây Bạc Hà', exact: true }).click();
  await page.getByRole('button', { name: 'Dark', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-palette', 'mint');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Mây Bạc Hà', exact: true })).toHaveAttribute('aria-pressed', 'true');
});


test('a dictionary failure can be retried and a cancelled search can be replaced', async ({ page }) => {
  let fail = true;
  await page.route('**/api/dictionary?**', route => {
    if (fail) return route.fulfill({ status: 502, json: { error: 'The dictionary is unavailable. Please try again.' } });
    return route.fulfill({ json: [{ word: 'resilient', phonetics: [], meanings: [] }] });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'resilient', exact: true }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'unavailable' })).toBeVisible();
  fail = false;
  await page.getByRole('button', { name: 'Try again', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'resilient', exact: true })).toBeVisible();
  await page.route('**/api/dictionary?**', () => {});
  await page.getByRole('button', { name: 'curiosity', exact: true }).click();
  await page.getByRole('button', { name: 'Cancel search', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Look up word' })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Cancel search', exact: true })).toHaveCount(0);
});

test('saved word writing and flashcard keyboard review preserve the collection',async({page})=>{
 await page.route('**/api/dictionary?**',r=>r.fulfill({json:[{word:'curiosity',phonetics:[],meanings:[{partOfSpeech:'noun',definitions:[{definition:'A desire to learn.',synonyms:[],antonyms:[]}],synonyms:[],antonyms:[]}]}]}));
 await page.route('**/api/translate',r=>r.fulfill({json:{translations:(r.request().postDataJSON().texts||[r.request().postDataJSON().text]).map(()=> 'Sự tò mò'),translated:'Sự tò mò'}}));
 await page.goto('/');await page.getByRole('button',{name:'curiosity',exact:true}).click();await expect(page.getByRole('heading',{name:'curiosity',exact:true})).toBeVisible();await page.getByRole('button',{name:/save/i}).first().click();await expect(page.getByText('Word saved to your collection!',{exact:true})).toBeVisible();await page.goto('/vocabulary/my-words');await page.getByTitle('Practice writing',{exact:true}).click();await expect(page.getByRole('heading',{name:'Practice: curiosity',exact:true})).toBeVisible();await noOverflow(page);
 await page.goto('/vocabulary/flashcards');await page.getByRole('button',{name:'Lật thẻ · xem nghĩa',exact:true}).press('Enter');await expect(page.getByRole('button',{name:'Xem mặt từ vựng',exact:true})).toHaveAttribute('aria-pressed','true');await page.getByRole('button',{name:'Good',exact:false}).click();await expect(page.getByText('1 reviewed',{exact:true})).toBeVisible();await page.goto('/vocabulary/my-words');await expect(page.getByText('curiosity',{exact:true}).first()).toBeVisible();
});
