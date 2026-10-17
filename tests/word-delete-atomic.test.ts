import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import test from 'node:test';
import { getDB, saveWord, saveFlashcard, deleteWord, getWord, getFlashcard } from '../src/services/storage';

test('word deletion rolls back both word and review when the flashcard operation aborts', async (t) => {
  const id = 'synthetic-delete-atomic';
  await saveWord({ id, word: 'synthetic', meanings: [], examples: [], createdAt: 1, updatedAt: 1 });
  const review = { wordId: id, dueDate: 12345, interval: 8, repetitions: 3, easeFactor: 2.5 };
  await saveFlashcard(review);
  const original = IDBObjectStore.prototype.put;
  const mock = t.mock.method(IDBObjectStore.prototype, 'put', function (this: IDBObjectStore, value: unknown, key?: IDBValidKey) {
    const request = key===undefined?original.call(this,value):original.call(this,value,key);
    if (this.name === 'cloudEntities' && (value as {kind?:string;deleted?:boolean}).kind==='flashcards' && (value as {deleted?:boolean}).deleted) this.transaction.abort();
    return request;
  });
  await assert.rejects(deleteWord(id));
  mock.mock.restore();
  assert.equal((await getWord(id))?.id, id, 'word must survive an aborted deletion');
  assert.deepEqual(await getFlashcard(id), review, 'review schedule must be preserved');
  await deleteWord(id);
  assert.equal(await getWord(id), undefined);
  assert.equal(await getFlashcard(id), undefined);
  (await getDB()).close();
});
