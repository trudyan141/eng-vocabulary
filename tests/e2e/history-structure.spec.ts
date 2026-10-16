import { test, expect } from '@playwright/test';

test('populated Speaking archive keeps one main landmark and cards fit narrow layouts', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'SpeechRecognition', { value: undefined, configurable: true });
    Object.defineProperty(window, 'webkitSpeechRecognition', { value: undefined, configurable: true });
    window.speechSynthesis.speak = () => {};
  });
  await page.route('**/api/roleplay', (route) => route.fulfill({ json: {
    scenario: { title: 'Synthetic history', context: 'A safe fixture.', userRole: 'Student', aiRole: 'Tutor',
      objectives: [{ id: 'hello', description: 'Say hello' }], rules: { tone: 'friendly', maxUserSentences: 3, aiResponseLength: 'short' } },
    aiMessage: 'Hello.', suggestions: [],
  } }));
  await page.goto('/speaking/roleplay?new=1');
  await page.getByLabel('Speaking scenario or questions').fill('Synthetic history');
  await page.getByRole('button', { name: 'Start speaking practice', exact: true }).click();
  await expect(page.getByLabel('Your speaking response')).toBeVisible();
  await page.goto('/speaking/history');
  await expect(page.getByRole('main')).toHaveCount(1);
  const archive = page.getByRole('region', { name: 'Speaking history', exact: true });
  const card = archive.getByRole('link', { name: 'Mở buổi Synthetic history', exact: true });
  await expect(card).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 390, 430, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const theme of ['sunshine', 'sakura', 'mint', 'night']) {
      await page.evaluate((theme) => {
        document.documentElement.dataset.palette = theme === 'night' ? 'sunshine' : theme;
        document.documentElement.dataset.theme = theme === 'night' ? 'dark' : 'light';
      }, theme);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      expect(await card.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return rect.left >= 0 && rect.right <= innerWidth;
      })).toBe(true);
    }
  }
  await archive.getByRole('searchbox', { name: 'Tìm buổi học' }).fill('No matching synthetic session');
  await expect(archive.getByRole('heading', { name: 'Không tìm thấy buổi phù hợp' })).toBeVisible();
  await archive.getByRole('searchbox', { name: 'Tìm buổi học' }).fill('');
  await archive.getByRole('button', { name: 'Xóa buổi Synthetic history' }).click();
  await archive.getByRole('button', { name: 'Giữ lại', exact: true }).click();
  await expect(card).toBeVisible();
  await page.screenshot({ path: test.info().outputPath('history-structure.png'), fullPage: true });
  await card.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Your speaking response')).toBeVisible();
});
