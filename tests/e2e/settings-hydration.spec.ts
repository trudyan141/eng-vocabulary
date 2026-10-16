import { test, expect } from '@playwright/test';

test('key editing waits for preferences and a saved key survives navigation and reload', async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('synthetic-settings-released')) return;
    const original = IDBObjectStore.prototype.get;
    let held = false;
    IDBObjectStore.prototype.get = function (key) {
      const request = original.call(this, key);
      if (this.name === 'settings' && key === 'app-settings' && !held) {
        held = true;
        const add = request.addEventListener.bind(request);
        request.addEventListener = function (type: string, listener: EventListenerOrEventListenerObject | null, options?: boolean | AddEventListenerOptions) {
          if (!listener) return;
          if (type !== 'success') return add(type, listener, options);
          add(type, (event) => {
            Object.assign(window, { releaseSyntheticSettings: () => {
              sessionStorage.setItem('synthetic-settings-released', 'true');
              if (typeof listener === 'function') listener.call(request, event);
              else listener.handleEvent(event);
            } });
          }, options);
        } as typeof request.addEventListener;
      }
      return request;
    };
  });
  await page.goto('/settings');
  const input = page.getByLabel('Gemini API key', { exact: true });
  await expect(input).toBeVisible();
  await expect(input).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Save Gemini Key', exact: true })).toBeDisabled();
  await expect.poll(() => page.evaluate(() => 'releaseSyntheticSettings' in window)).toBe(true);
  await page.evaluate(() => (window as unknown as { releaseSyntheticSettings: () => void }).releaseSyntheticSettings());
  await expect(input).toBeEnabled();
  await input.fill('synthetic-hydration-key');
  await page.getByRole('button', { name: 'Save Gemini Key', exact: true }).click();
  await expect(page.getByText('Gemini API key saved', { exact: true })).toBeVisible();
  await page.goto('/reading/practice-reading');
  await expect(page.getByText('Gemini API Key Required', { exact: true })).toHaveCount(0);
  await page.reload();
  await expect(page.getByText('Gemini API Key Required', { exact: true })).toHaveCount(0);
  await page.goto('/settings');
  await expect(input).toHaveValue('synthetic-hydration-key');
});
