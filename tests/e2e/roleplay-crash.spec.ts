import { test, expect } from '@playwright/test';

const scenario = {
  title: 'Synthetic greeting practice', context: 'Meet a new classmate.', userRole: 'Student', aiRole: 'Classmate',
  objectives: [{ id: 'greet', description: 'Greet your classmate' }],
  rules: { tone: 'friendly', maxUserSentences: 3, aiResponseLength: 'short' },
};

test('hello with sparse assessment stays usable, reloads and handles malformed AI reply', async ({ page }) => {
  const crashes: string[] = [];
  page.on('pageerror', error => crashes.push(error.message));
  await page.addInitScript(() => {
    // No live microphone or speech service in this synthetic browser regression.
    Object.defineProperty(window, 'SpeechRecognition', { value: undefined, configurable: true });
    Object.defineProperty(window, 'webkitSpeechRecognition', { value: undefined, configurable: true });
    window.speechSynthesis.speak = () => {};
  });
  await page.goto('/settings#gemini-settings');
  await page.getByLabel('Gemini API key', { exact: true }).fill('synthetic-roleplay-key');
  await page.getByRole('button', { name: 'Save Gemini Key', exact: true }).click();
  await expect(page.getByText('Gemini API key saved', { exact: true })).toBeVisible();
  let turns = 0;
  await page.route('**/api/roleplay', route => {
    const action = route.request().postDataJSON().action;
    if (action === 'generateScenario') return route.fulfill({ json: { scenario, aiMessage: 'Hi! What is your name?', suggestions: [] } });
    return route.fulfill({status:400,json:{error:'Unexpected legacy action'}});
  });
  await page.route('**/api/speaking-coach', route => {
    if(route.request().postDataJSON().action==='feedback')return route.fulfill({status:503,json:{error:'Synthetic feedback unavailable'}});
    turns++;
    return route.fulfill({ json: turns === 1
      ? { aiMessage: 'Hello! Nice to meet you.', suggestions: null, assessment: { estimatedCEFR: 'A1', strengths: null } }
      : { aiMessage: { text: 'Malformed synthetic reply' }, suggestions: [] } });
  });
  await page.goto('/speaking/roleplay');
  await page.getByRole('button', { name: 'Roleplay', exact: true }).click();
  await page.getByLabel('Speaking scenario or questions').fill('Greeting practice B1');
  await page.getByRole('button', { name: 'Start speaking practice', exact: true }).click();
  await expect(page.getByText('Hi! What is your name?', { exact: true })).toBeVisible();
  await expect(page.locator('.sp-audio-menu')).toHaveCount(0);
  await page.getByLabel('Your speaking response').fill('hello');
  await page.getByRole('button', { name: 'Send response', exact: true }).click();
  await expect(page.getByText('Hello! Nice to meet you.', { exact: true })).toBeVisible();
  await expect(page.locator('.sp-feedback')).toHaveCount(0);
  await expect(page.locator('.sp-lesson')).toHaveAttribute('data-save-state','saved');
  await page.reload();
  await expect(page.getByText('Hello! Nice to meet you.', { exact: true })).toBeVisible();
  await expect(page.locator('.sp-feedback')).toHaveCount(0);
  await page.getByLabel('Your speaking response').fill('hello again');
  await page.getByRole('button', { name: 'Send response', exact: true }).click();
  await expect(page.getByText('Phản hồi AI chưa đúng định dạng.', { exact: false })).toBeVisible();
  await expect(page.getByLabel('Your speaking response')).toBeEnabled();
  expect(crashes).toEqual([]);
  await page.screenshot({ path: `.local/speaking-learning-upgrade/crash-${test.info().project.name}.png` });
});
