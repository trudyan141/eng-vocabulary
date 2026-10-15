import { test, expect } from '@playwright/test';
const entry = [{ word: 'handsome', phonetics: [], meanings: [{ partOfSpeech: 'adjective', definitions: [{ definition: 'Attractive in appearance.', synonyms: [], antonyms: [] }], synonyms: [], antonyms: [] }] }];
test('direct dictionary result is usable without a Vercel response or optional translation', async ({ page }) => {
  let proxyCalls = 0;
  await page.route('**/api/dictionary?**', route => { proxyCalls++;return route.fulfill({ status: 504, json: { error: 'Fixture proxy timeout' } }); });
  await page.route('https://api.dictionaryapi.dev/**', route => route.fulfill({ json: entry }));
  await page.route('**/api.mymemory.translated.net/**', () => {});
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Look up an English word', exact: true }).fill('handsome');await page.getByRole('button', { name: 'Look up word', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'handsome', exact: true })).toBeVisible({ timeout: 2500 });
  await expect(page.getByText('Attractive in appearance.', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Look up word', exact: true })).toBeEnabled();
  expect(proxyCalls).toBe(0);
});
test('a healthy server proxy wins while the browser connection stalls', async ({ page }) => {
  await page.route('https://api.dictionaryapi.dev/**', () => {});
  await page.route('**/api/dictionary?**', route => route.fulfill({ json: entry }));
  await page.route('**/api.mymemory.translated.net/**', () => {});
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Look up an English word', exact: true }).fill('handsome');await page.getByRole('button', { name: 'Look up word', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'handsome', exact: true })).toBeVisible({ timeout: 2500 });
});
