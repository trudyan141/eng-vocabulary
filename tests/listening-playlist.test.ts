import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LISTENING_PLAYLISTS_KEY, parseListeningPlaylistExport, readListeningPlaylistStore,
  validPlaylistManifest, writeListeningPlaylistStore,
} from '../src/lib/listening-playlist';

class MemoryStorage {
  private readonly values = new Map<string, string>();
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
}

const item = { id: 'item-1', path: 'Interview/01.mp3', name: '01.mp3', type: 'audio/mpeg', size: 1234, lastModified: 10 };
const manifest = { id: 'playlist-1', name: 'Interview practice', updatedAt: 20, items: [item] };

test('playlist metadata persists and reloads without any file bytes', () => {
  const storage = new MemoryStorage();
  const store = { version: 1 as const, activeId: manifest.id, playlists: [manifest] };
  writeListeningPlaylistStore(storage, store);
  const saved = storage.getItem(LISTENING_PLAYLISTS_KEY)!;
  assert.equal(saved.includes('audioBytes'), false);
  assert.deepEqual(readListeningPlaylistStore(storage), store);
});

test('playlist import accepts the manifest export envelope and rejects malformed entries', () => {
  assert.deepEqual(parseListeningPlaylistExport({ version: 1, playlist: manifest }), manifest);
  assert.equal(validPlaylistManifest({ ...manifest, items: [{ ...item, size: -1 }] }), false);
  assert.throws(() => parseListeningPlaylistExport({ version: 1, playlist: { ...manifest, items: 'bad' } }));
});

test('oversized manifests are refused before localStorage write', () => {
  const storage = new MemoryStorage();
  const oversized = { version: 1 as const, activeId: null, playlists: Array.from({ length: 41 }, (_, index) => ({ ...manifest, id: `p-${index}` })) };
  assert.throws(() => writeListeningPlaylistStore(storage, oversized));
  assert.equal(storage.getItem(LISTENING_PLAYLISTS_KEY), null);
});
