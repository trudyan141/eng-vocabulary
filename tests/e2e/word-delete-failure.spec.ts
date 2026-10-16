import { test, expect } from '@playwright/test';

test('failed deletion keeps word and review, reports failure, and allows a successful retry', async ({ page }) => {
  await page.addInitScript(() => {
    const state = window as unknown as { failWordDelete: boolean };
    state.failWordDelete = true;
    const original = IDBObjectStore.prototype.delete;
    IDBObjectStore.prototype.delete = function (key) {
      const request = original.call(this, key);
      if (state.failWordDelete && this.name === 'flashcards') this.transaction.abort();
      return request;
    };
  });
  await page.goto('/vocabulary/my-words');
  await expect(page.getByRole('heading', { name: 'My Words', exact: true })).toBeVisible();
  await page.evaluate(async () => {
    const request = indexedDB.open('vocabulary-app');
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const tx = db.transaction(['words', 'flashcards'], 'readwrite');
    tx.objectStore('words').put({ id: 'delete-fixture', word: 'synthetic', meanings: [], examples: [], createdAt: 1, updatedAt: 1 });
    tx.objectStore('flashcards').put({ wordId: 'delete-fixture', dueDate: 12345, interval: 8, repetitions: 3, easeFactor: 2.5 });
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
    });
    db.close();
  });
  await page.reload();
  page.on('dialog', (dialog) => dialog.accept());
  const word = page.getByRole('heading', { name: 'synthetic', exact: true });
  await word.click();
  await page.getByRole('button', { name: 'Remove', exact: true }).click();
  await expect(page.getByText('Could not remove word. Your collection has not changed. Please try again.')).toBeVisible();
  await expect(page.getByText('"synthetic" removed from collection')).toHaveCount(0);
  await page.reload();
  await expect(word).toBeVisible();
  const review = await page.evaluate(async () => {
    const request = indexedDB.open('vocabulary-app');
    const db = await new Promise<IDBDatabase>((resolve) => { request.onsuccess = () => resolve(request.result); });
    const read = db.transaction('flashcards').objectStore('flashcards').get('delete-fixture');
    const result = await new Promise<{ dueDate: number; interval: number }>((resolve) => { read.onsuccess = () => resolve(read.result); });
    db.close();
    (window as unknown as { failWordDelete: boolean }).failWordDelete = false;
    return result;
  });
  expect(review).toMatchObject({ dueDate: 12345, interval: 8 });
  await word.click();
  await page.getByRole('button', { name: 'Remove', exact: true }).click();
  await expect(page.getByText('"synthetic" removed from collection')).toBeVisible();
  await expect(word).toHaveCount(0);
  await page.reload();
  await expect(word).toHaveCount(0);
});
