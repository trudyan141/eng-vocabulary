export interface ListeningPlaylistItem {
  id: string;
  path: string;
  name: string;
  type: string;
  size: number;
  lastModified: number;
  script?: string;
}

export interface ListeningPlaylistManifest {
  id: string;
  name: string;
  updatedAt: number;
  items: ListeningPlaylistItem[];
}

export interface ListeningPlaylistStore {
  version: 1;
  activeId: string | null;
  playlists: ListeningPlaylistManifest[];
}

export const LISTENING_PLAYLISTS_KEY = 'listening_audio_playlists_v1';
export const MAX_PLAYLISTS = 40;
export const MAX_PLAYLIST_ITEMS = 300;
export const MAX_PLAYLIST_SCRIPT_CHARS = 400000;

const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);

export function validPlaylistManifest(value: unknown): value is ListeningPlaylistManifest {
  if (!object(value) || typeof value.id !== 'string' || value.id.length > 100 ||
    typeof value.name !== 'string' || !value.name.trim() || value.name.length > 100 ||
    typeof value.updatedAt !== 'number' || !Number.isFinite(value.updatedAt) ||
    !Array.isArray(value.items) || value.items.length > MAX_PLAYLIST_ITEMS) return false;
  if (!value.items.every(item => object(item) &&
    typeof item.id === 'string' && item.id.length <= 100 &&
    typeof item.path === 'string' && item.path.length > 0 && item.path.length <= 1000 &&
    typeof item.name === 'string' && item.name.length > 0 && item.name.length <= 255 &&
    typeof item.type === 'string' && item.type.length <= 100 &&
    typeof item.size === 'number' && Number.isSafeInteger(item.size) && item.size >= 0 &&
    typeof item.lastModified === 'number' && Number.isSafeInteger(item.lastModified) && item.lastModified >= 0 &&
    (item.script === undefined || typeof item.script === 'string' && item.script.length <= 24000))) return false;
  return value.items.reduce((total, item) => total + (object(item) && typeof item.script === 'string' ? item.script.length : 0), 0) <= MAX_PLAYLIST_SCRIPT_CHARS;
}

function validTotalScriptSize(playlists: unknown[]) {
  const total = playlists.reduce<number>((playlistTotal, playlist) => {
    if (!object(playlist) || !Array.isArray(playlist.items)) return playlistTotal;
    const scriptTotal = playlist.items.reduce<number>((itemTotal, item) => itemTotal + (object(item) && typeof item.script === 'string' ? item.script.length : 0), 0);
    return playlistTotal + scriptTotal;
  }, 0);
  return total <= MAX_PLAYLIST_SCRIPT_CHARS;
}

export function readListeningPlaylistStore(storage: Pick<Storage, 'getItem'>): ListeningPlaylistStore {
  const raw = storage.getItem(LISTENING_PLAYLISTS_KEY);
  if (!raw) return { version: 1, activeId: null, playlists: [] };
  try {
    const value: unknown = JSON.parse(raw);
    if (!object(value) || value.version !== 1 || !Array.isArray(value.playlists) || value.playlists.length > MAX_PLAYLISTS ||
      !(value.activeId === null || typeof value.activeId === 'string') ||
      !value.playlists.every(validPlaylistManifest) || !validTotalScriptSize(value.playlists)) return { version: 1, activeId: null, playlists: [] };
    const playlists = value.playlists as ListeningPlaylistManifest[];
    const ids = new Set(playlists.map(playlist => playlist.id));
    return { version: 1, activeId: typeof value.activeId === 'string' && ids.has(value.activeId) ? value.activeId : null, playlists };
  } catch {
    return { version: 1, activeId: null, playlists: [] };
  }
}

export function writeListeningPlaylistStore(storage: Pick<Storage, 'setItem'>, store: ListeningPlaylistStore) {
  if (store.playlists.length > MAX_PLAYLISTS || !store.playlists.every(validPlaylistManifest) || !validTotalScriptSize(store.playlists)) throw new Error('Playlist vượt giới hạn lưu.');
  storage.setItem(LISTENING_PLAYLISTS_KEY, JSON.stringify(store));
}

export function parseListeningPlaylistExport(value: unknown): ListeningPlaylistManifest {
  const manifest = object(value) && value.version === 1 ? value.playlist : value;
  if (!validPlaylistManifest(manifest)) throw new Error('File playlist không hợp lệ hoặc vượt giới hạn.');
  return manifest;
}
