import { test, expect } from '@playwright/test';
test('floating Pami menu stays clickable where it overlaps the desktop sidebar', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.addInitScript(() => localStorage.setItem('coach-pami-position-v1', JSON.stringify({ x: 0, y: .23 })));
  await page.goto('/practice');
  await page.getByRole('button', { name: 'Tuỳ chọn Pami', exact: true }).click();
  const reset = page.getByRole('button', { name: 'Về góc mặc định', exact: true });
  await expect(reset).toBeVisible();
  const onTop = await reset.evaluate(button => {
    const sidebar = document.querySelector('.club-sidebar')!.getBoundingClientRect();
    const box = button.getBoundingClientRect();
    const x = Math.max(box.left + 6, Math.min(box.right - 6, sidebar.right - 8));
    const y = box.top + box.height / 2;
    return { overlaps: x < sidebar.right && x > box.left, hit: button.contains(document.elementFromPoint(x, y)) };
  });
  expect(onTop).toEqual({ overlaps: true, hit: true });
  await page.screenshot({ path: '.local/pami-stacking/menu-over-sidebar.png', fullPage: true });
  // Click the overlapping part rather than the center outside the sidebar.
  await reset.click({ position: { x: 8, y: 15 } });
  await expect(reset).toHaveCount(0);
});
