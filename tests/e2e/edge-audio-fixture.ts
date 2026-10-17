import { expect, type Page } from '@playwright/test';

// Exercise the public Settings writer so account-scoped preferences are durable.
export async function selectEdgeVoice(page: Page, speed = 1) {
  const previous = page.url();
  await page.goto('/settings');
  await page.getByRole('radio', { name: /^Edge Neural/ }).click();
  await expect(page.getByRole('radio', { name: /^Edge Neural/ })).toBeChecked();
  await page.getByLabel('Giọng đọc', { exact: true }).selectOption('en-US-EmmaNeural');
  await expect(page.getByTestId('voice-resolution')).toContainText('Emma');
  await page.getByRole('slider', { name: 'Voice speed', exact: true }).evaluate((element, speed) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(element, String(speed));
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  }, speed);
  await expect(page.getByRole('slider', { name: 'Voice speed', exact: true })).toHaveValue(String(speed));
  await expect(page.getByText(`Tốc độ đọc · ${speed.toFixed(1)}×`, { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('radio', { name: /^Edge Neural/ })).toBeChecked();
  await expect(page.getByLabel('Giọng đọc', { exact: true })).toHaveValue('en-US-EmmaNeural');
  await expect(page.getByRole('slider', { name: 'Voice speed', exact: true })).toHaveValue(String(speed));
  if (previous.startsWith('http') && new URL(previous).pathname !== '/settings') await page.goto(previous);
}

// Real HTML audio events with synthetic silent PCM, never learner/provider audio.
export function wav() {
  const bytes = 8000 * 2 * 5, buffer = Buffer.alloc(44 + bytes);
  buffer.write('RIFF'); buffer.writeUInt32LE(36 + bytes, 4); buffer.write('WAVEfmt ', 8);
  buffer.writeUInt32LE(16, 16); buffer.writeUInt16LE(1, 20); buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(8000, 24); buffer.writeUInt32LE(16000, 28); buffer.writeUInt16LE(2, 32); buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36); buffer.writeUInt32LE(bytes, 40); return buffer;
}
