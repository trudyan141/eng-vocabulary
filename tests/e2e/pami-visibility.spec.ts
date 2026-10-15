import { test, expect, type Page } from '@playwright/test';

async function expectCardArt(page: Page) {
  const sprites = page.locator('.practice-activity-art .pami-sprite');
  await expect(sprites).toHaveCount(9);
  for (const sprite of await sprites.all()) await expect(sprite).toBeVisible();
  // CSS backgrounds need a decode check; DOM visibility alone would miss broken assets.
  const decoded = await sprites.first().evaluate(async element => {
    const url = getComputedStyle(element).backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1];
    if (!url) return false;
    const image = new Image();image.src = url;
    await image.decode();return image.naturalWidth > 0;
  });
  expect(decoded).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
}

test('companion off hides only floating Pami; contextual artwork survives reload, themes and keyboard toggling', async ({ page }, info) => {
  test.setTimeout(60_000);
  await page.goto('/practice');
  const floating = page.getByRole('button', { name: 'Di chuyển Pami', exact: true });
  await expect(floating).toBeVisible();await expectCardArt(page);
  await page.getByRole('button', { name: 'Tuỳ chọn Pami', exact: true }).click();
  await page.getByRole('button', { name: 'Ẩn Pami', exact: true }).click();
  await expect(floating).toHaveCount(0);await expectCardArt(page);
  await page.reload();await expect(floating).toHaveCount(0);await expectCardArt(page);

  for (const [palette, mode, label] of [
    ['Nắng Mật Ong', 'Light', 'sunshine'], ['Vườn Hoa Anh Đào', 'Light', 'sakura'],
    ['Mây Bạc Hà', 'Light', 'mint'], ['Nắng Mật Ong', 'Dark', 'night'],
  ]) {
    await page.goto('/settings');
    const toggle = page.getByRole('switch', { name: 'Bạn đồng hành Pami', exact: true });
    await expect(toggle).toBeEnabled();await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await expect(page.getByText('Tắt chỉ ẩn Pami nổi', { exact: false })).toBeVisible();
    await expect(page.locator('.pami-gallery .pami-sprite')).toHaveCount(9);
    await page.getByRole('button', { name: palette, exact: true }).click();
    await expect(page.getByRole('button', { name: mode, exact: true })).toBeEnabled();
    await page.getByRole('button', { name: mode, exact: true }).click();
    await expect(toggle).toBeEnabled();
    await page.goto('/practice');await expect(floating).toHaveCount(0);await expectCardArt(page);
    await page.screenshot({ path: `.local/pami-visibility/practice-off-${info.project.name}-${label}.png`, fullPage: true });
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });await expectCardArt(page);
  await page.goto('/skills');await expect(page.locator('.hero-mascot .pami-sprite')).toBeVisible();
  await expect(floating).toHaveCount(0);
  await page.goto('/settings');
  const toggle = page.getByRole('switch', { name: 'Bạn đồng hành Pami', exact: true });
  await expect(toggle).toBeEnabled();await toggle.focus();await page.keyboard.press('Space');
  await expect(toggle).toHaveAttribute('aria-checked', 'true');await expect(toggle).toBeEnabled();
  await page.goto('/practice');await expect(floating).toBeVisible();await expectCardArt(page);
  await page.reload();await expect(floating).toBeVisible();await expectCardArt(page);
});
