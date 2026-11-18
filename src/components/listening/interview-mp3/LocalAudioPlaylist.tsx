'use client';

import { ChangeEvent, DragEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  AudioLines, Download, FolderOpen, ListMusic, Music2, Pause, Play, Plus,
  Search, SkipBack, SkipForward, Trash2, Upload, Volume2, VolumeX,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card, { CardContent } from '@/components/ui/Card';
import type { ListeningPlaylistItem, ListeningPlaylistManifest, ListeningPlaylistStore } from '@/lib/listening-playlist';
import {
  MAX_PLAYLIST_ITEMS, MAX_PLAYLISTS, parseListeningPlaylistExport,
  readListeningPlaylistStore, writeListeningPlaylistStore,
} from '@/lib/listening-playlist';

interface LocalTrack extends ListeningPlaylistItem { file?: File }
const audioAccept = 'audio/*,.mp3,.m4a,.mp4,.wav,.ogg,.opus,.aac,.flac,.webm';
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
const filePath = (file: File) => (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
const safeFilename = (name: string) => name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'playlist';
const newId = () => crypto.randomUUID();

function trackFromFile(file: File): LocalTrack {
  const path = filePath(file);
  return { id: newId(), path, name: file.name, type: file.type, size: file.size, lastModified: file.lastModified, file };
}

function isAudio(file: File) {
  return file.type.startsWith('audio/') || /\.(mp3|m4a|mp4|wav|ogg|opus|aac|flac|webm)$/i.test(file.name);
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;
}

export default function LocalAudioPlaylist({ onAudioPlay }: { onAudioPlay: (audio: HTMLAudioElement) => void }) {
  const [store, setStore] = useState<ListeningPlaylistStore>({ version: 1, activeId: null, playlists: [] });
  const storeRef = useRef(store);
  const [tracks, setTracks] = useState<LocalTrack[]>([]);
  const [newName, setNewName] = useState('Interview practice');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [playlistOpen, setPlaylistOpen] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [storageError, setStorageError] = useState('');
  const [playlistError, setPlaylistError] = useState('');
  const [playerError, setPlayerError] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [playerUrl, setPlayerUrl] = useState('');
  const [search, setSearch] = useState('');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInput = useRef<HTMLInputElement | null>(null);
  const folderInput = useRef<HTMLInputElement | null>(null);
  const importInput = useRef<HTMLInputElement | null>(null);
  const fileCache = useRef(new Map<string, File>());
  const resumeAfterChange = useRef(false);

  const activePlaylist = store.playlists.find(item => item.id === store.activeId) || null;
  const playableTracks = useMemo(() => tracks.filter(track => !!track.file), [tracks]);
  const selectedIndex = playableTracks.findIndex(track => track.id === selectedId);
  const selectedTrack = tracks.find(track => track.id === selectedId) || null;
  const readyTracks = useMemo(() => tracks.filter(track => !!track.file).length, [tracks]);
  const visibleTracks = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return playableTracks.map((track, index) => ({ track, index })).filter(({ track }) => !query || `${track.name} ${track.path}`.toLocaleLowerCase().includes(query));
  }, [playableTracks, search]);

  useEffect(() => {
    try {
      const saved = readListeningPlaylistStore(window.localStorage);
      storeRef.current = saved;
      setStore(saved);
      const active = saved.playlists.find(item => item.id === saved.activeId);
      setTracks(active?.items || []);
    } catch {
      setStorageError('Không đọc được playlist đã lưu trên thiết bị.');
    }
    folderInput.current?.setAttribute('webkitdirectory', '');
    return undefined;
    // Initialize once; storage changes from this screen go through commit().
  }, []);

  useEffect(() => {
    if (!selectedTrack?.file) { setPlayerUrl(''); setIsPlaying(false); setCurrentTime(0); setDuration(0); return; }
    const url = URL.createObjectURL(selectedTrack.file);
    const audio = audioRef.current;
    setPlayerUrl(url);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
    setPlayerError('');
    return () => { audio?.pause(); URL.revokeObjectURL(url); };
  }, [selectedTrack?.file]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!playerUrl || !audio || !resumeAfterChange.current) return;
    resumeAfterChange.current = false;
    void audio.play().catch(() => { setIsPlaying(false); setPlayerError('Không phát được file này trên trình duyệt.'); });
  }, [playerUrl]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume, playerUrl]);

  const commit = (next: ListeningPlaylistStore) => {
    storeRef.current = next;
    setStore(next);
    try {
      writeListeningPlaylistStore(window.localStorage, next);
      setStorageError('');
    } catch {
      setStorageError('Chưa lưu được playlist. Có thể export danh sách để giữ lại.');
    }
  };

  const updateTracks = (next: LocalTrack[]) => {
    setTracks(next);
    const current = storeRef.current;
    const manifest = current.playlists.find(item => item.id === current.activeId);
    if (!manifest) return;
    const updated: ListeningPlaylistManifest = {
      ...manifest,
      updatedAt: Date.now(),
      items: next.map(item => ({ id: item.id, path: item.path, name: item.name, type: item.type, size: item.size, lastModified: item.lastModified })),
    };
    commit({ ...current, playlists: current.playlists.map(item => item.id === updated.id ? updated : item) });
  };

  const createPlaylist = () => {
    const name = newName.trim();
    if (!name || storeRef.current.playlists.length >= MAX_PLAYLISTS) return;
    const manifest: ListeningPlaylistManifest = { id: newId(), name: name.slice(0, 100), updatedAt: Date.now(), items: [] };
    commit({ ...storeRef.current, activeId: manifest.id, playlists: [...storeRef.current.playlists, manifest] });
    setTracks([]);
    setSelectedId('');
    setNewName('');
    setShowCreateForm(false);
    setPlaylistError('');
  };

  const ensureActivePlaylist = () => {
    const current = storeRef.current;
    const active = current.playlists.find(item => item.id === current.activeId);
    if (active) return active;
    if (current.playlists.length >= MAX_PLAYLISTS) {
      setPlaylistError(`Tối đa ${MAX_PLAYLISTS} playlist trên thiết bị.`);
      return null;
    }
    const name = newName.trim() || 'Playlist của tôi';
    const manifest: ListeningPlaylistManifest = { id: newId(), name: name.slice(0, 100), updatedAt: Date.now(), items: [] };
    commit({ ...current, activeId: manifest.id, playlists: [...current.playlists, manifest] });
    setTracks([]);
    setSelectedId('');
    setNewName('');
    return manifest;
  };

  const selectPlaylist = (id: string) => {
    resumeAfterChange.current = false;
    audioRef.current?.pause();
    const next = { ...storeRef.current, activeId: id || null };
    commit(next);
    const manifest = next.playlists.find(item => item.id === id);
    setTracks(manifest?.items.map(item => ({ ...item, file: fileCache.current.get(item.path) })) || []);
    setSelectedId('');
    setPlayerError('');
  };

  const addFiles = (files: File[]) => {
    const selectedFiles = files.filter(isAudio);
    if (!selectedFiles.length) { setPlaylistError('Chọn file audio được trình duyệt hỗ trợ.'); return; }
    if (!ensureActivePlaylist()) return;
    setPlaylistError('');
    const byPath = new Map(tracks.map(track => [track.path, track]));
    const uniqueByName = new Map<string, LocalTrack>();
    const ambiguousNames = new Set<string>();
    for (const track of tracks) {
      if (uniqueByName.has(track.name)) ambiguousNames.add(track.name);
      else uniqueByName.set(track.name, track);
    }
    const sorted = selectedFiles.sort((a, b) => collator.compare(filePath(a), filePath(b)));
    for (const file of sorted) {
      const entry = trackFromFile(file);
      const pathMatch = byPath.get(entry.path);
      const nameMatch = !pathMatch && !ambiguousNames.has(entry.name) ? uniqueByName.get(entry.name) : undefined;
      const existing = pathMatch || nameMatch;
      const targetPath = existing?.path || entry.path;
      fileCache.current.set(targetPath, file);
      byPath.set(targetPath, existing ? { ...entry, id: existing.id, path: targetPath } : entry);
    }
    const next = Array.from(byPath.values());
    if (next.length > MAX_PLAYLIST_ITEMS) { setPlaylistError(`Playlist tối đa ${MAX_PLAYLIST_ITEMS} file.`); return; }
    updateTracks(next);
  };

  const onFilesSelected = (event: ChangeEvent<HTMLInputElement>) => {
    addFiles(Array.from(event.target.files || []));
    event.target.value = '';
  };

  const onDropFiles = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    addFiles(Array.from(event.dataTransfer.files || []));
  };

  const removeTrack = (id: string) => {
    const next = tracks.filter(track => track.id !== id);
    if (selectedId === id) {
      resumeAfterChange.current = false;
      audioRef.current?.pause();
      setSelectedId(next[0]?.id || '');
    }
    updateTracks(next);
  };

  const exportPlaylist = () => {
    if (!activePlaylist) return;
    const manifest = { version: 1, playlist: activePlaylist };
    const url = URL.createObjectURL(new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${safeFilename(activePlaylist.name)}.playlist.json`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const importPlaylist = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const manifest = parseListeningPlaylistExport(JSON.parse(await file.text()));
      if (storeRef.current.playlists.length >= MAX_PLAYLISTS) throw new Error(`Tối đa ${MAX_PLAYLISTS} playlist trên thiết bị.`);
      const imported = { ...manifest, id: newId(), updatedAt: Date.now() };
      const next = { ...storeRef.current, activeId: imported.id, playlists: [...storeRef.current.playlists, imported] };
      commit(next);
      setTracks(imported.items.map(item => ({ ...item, file: fileCache.current.get(item.path) })));
      setSelectedId('');
      setPlaylistError('');
    } catch (cause) {
      setPlaylistError(cause instanceof Error ? cause.message : 'Chưa nhập được playlist.');
    }
  };

  const deletePlaylist = () => {
    if (!activePlaylist) return;
    if (!window.confirm(`Xóa playlist “${activePlaylist.name}”?`)) return;
    audioRef.current?.pause();
    const playlists = storeRef.current.playlists.filter(item => item.id !== activePlaylist.id);
    const next = { version: 1 as const, activeId: playlists[0]?.id || null, playlists };
    commit(next);
    const nextManifest = playlists[0];
    setTracks(nextManifest?.items || []);
    setSelectedId('');
  };

  const selectTrack = (track: LocalTrack, shouldPlay = true) => {
    setPlayerError('');
    if (!track.file) { setPlayerError('File này chưa được liên kết. Mở lại file hoặc folder để phát.'); return; }
    if (track.id === selectedId && audioRef.current) {
      if (shouldPlay) { onAudioPlay(audioRef.current); void audioRef.current.play().catch(() => setPlayerError('Không phát được file này trên trình duyệt.')); }
      return;
    }
    resumeAfterChange.current = shouldPlay;
    setSelectedId(track.id);
  };

  const moveTrack = (direction: -1 | 1) => {
    if (selectedIndex < 0) {
      const first = direction < 0 ? tracks.at(-1) : tracks[0];
      if (first) selectTrack(first);
      return;
    }
    const nextIndex = Math.max(0, Math.min(playableTracks.length - 1, selectedIndex + direction));
    if (nextIndex === selectedIndex) return;
    const shouldPlay = !!audioRef.current && !audioRef.current.paused;
    selectTrack(playableTracks[nextIndex], shouldPlay);
  };

  const togglePlayback = () => {
    if (audioRef.current && playerUrl) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        onAudioPlay(audioRef.current);
        void audioRef.current.play().catch(() => { setIsPlaying(false); setPlayerError('Không phát được file này trên trình duyệt.'); });
      }
      return;
    }
    const first = selectedTrack?.file ? selectedTrack : playableTracks[0];
    if (first) selectTrack(first);
    else if (tracks.length) setPlayerError('Chọn lại file audio để nghe playlist đã lưu.');
  };

  const canImport = store.playlists.length < MAX_PLAYLISTS;
  const advanceOnEnded = () => {
    if (selectedIndex >= 0 && selectedIndex < playableTracks.length - 1) selectTrack(playableTracks[selectedIndex + 1]);
    else setIsPlaying(false);
  };

  return <Card className="local-audio-playlist">
    <CardContent>
      <div className="local-player-shell" onDragOver={event => { event.preventDefault(); setDragging(true); }} onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }} onDrop={onDropFiles}>
        <header className="local-player-header">
          <div className="local-player-title-group">
            <span className="local-player-mark" aria-hidden="true"><AudioLines size={21}/></span>
            <div><h2>Playlist audio</h2></div>
          </div>
          <div className="local-player-header-actions">
            {store.playlists.length ? <label className="local-playlist-select-label"><span className="sr-only">Playlist đã lưu</span>
              <select value={store.activeId || ''} onChange={event => selectPlaylist(event.target.value)} aria-label="Playlist đã lưu">
                {store.playlists.map(item => <option key={item.id} value={item.id}>{item.name} · {item.id === store.activeId ? readyTracks : 0}/{item.items.length} sẵn sàng</option>)}
              </select>
            </label> : null}
            <button type="button" className="local-player-icon-button" aria-label={playlistOpen ? 'Ẩn danh sách phát' : 'Hiện danh sách phát'} aria-expanded={playlistOpen} onClick={() => setPlaylistOpen(open => !open)}>
              <ListMusic size={21} aria-hidden="true"/>
            </button>
          </div>
        </header>

        <nav className="local-player-toolbar" aria-label="Quản lý playlist">
          <label className="local-player-action"><Upload size={17} aria-hidden="true"/> Mở file
            <input className="local-playlist-hidden" ref={fileInput} type="file" accept={audioAccept} multiple onChange={onFilesSelected}/>
          </label>
          <label className="local-player-action"><FolderOpen size={17} aria-hidden="true"/> Mở folder
            <input className="local-playlist-hidden" ref={folderInput} type="file" accept={audioAccept} multiple onChange={onFilesSelected}/>
          </label>
          <button type="button" className="local-player-action" onClick={() => importInput.current?.click()} disabled={!canImport}><Upload size={17} aria-hidden="true"/> Import</button>
          <input ref={importInput} className="local-playlist-hidden" type="file" accept="application/json,.json" onChange={event => void importPlaylist(event)} />
          <button type="button" className="local-player-action" onClick={exportPlaylist} disabled={!activePlaylist}><Download size={17} aria-hidden="true"/> Export</button>
          <button type="button" className="local-player-action" onClick={() => setShowCreateForm(open => !open)} disabled={!canImport}><Plus size={17} aria-hidden="true"/> Tạo playlist</button>
        </nav>

        {showCreateForm ? <div className="local-playlist-create">
          <label className="club-form-row">Tên playlist mới
            <input value={newName} onChange={event => setNewName(event.target.value)} maxLength={100} placeholder="Ví dụ: Interview practice" />
          </label>
          <Button type="button" variant="secondary" disabled={!newName.trim() || !canImport} onClick={createPlaylist}>Lưu playlist</Button>
        </div> : null}

        {playlistError ? <p className="interview-mp3-error" role="alert">{playlistError}</p> : null}
        {storageError ? <p className="interview-mp3-error" role="alert">{storageError}</p> : null}

        <div className={`local-player-layout${playlistOpen ? '' : ' is-queue-hidden'}${dragging ? ' is-dragging' : ''}`}>
          <section className="local-player-deck" aria-label="Điều khiển phát nhạc">
            <div className={`local-player-cover${isPlaying ? ' is-playing' : ''}`} aria-label={selectedTrack ? `Đang chọn ${selectedTrack.name}` : 'Chưa chọn bài phát'}>
              <AudioLines className="local-player-cover-wave" size={56} strokeWidth={1.25} aria-hidden="true"/>
              <span>{activePlaylist?.name || 'Playlist của bạn'}</span>
              <Music2 className="local-player-cover-note" size={24} aria-hidden="true"/>
            </div>
            <div className="local-player-current">
              <strong title={selectedTrack?.name || undefined}>{selectedTrack?.name || 'Chưa chọn file audio'}</strong>
              <span>{selectedTrack?.file ? selectedTrack.path : tracks.length ? 'Chọn lại file để phát playlist đã lưu' : 'Mở file, folder hoặc kéo MP3 vào đây'}</span>
            </div>
            <div className="local-player-deck-controls">
              <button type="button" className="local-player-icon-button" aria-label="Bài trước" onClick={() => moveTrack(-1)} disabled={!readyTracks || selectedIndex <= 0}>
                <SkipBack size={21} aria-hidden="true"/>
              </button>
              <button type="button" className="local-player-play-button" aria-label={isPlaying ? 'Tạm dừng' : 'Phát'} onClick={togglePlayback} disabled={!readyTracks}>
                {isPlaying ? <Pause size={24} fill="currentColor" aria-hidden="true"/> : <Play size={24} fill="currentColor" aria-hidden="true"/>}
              </button>
              <button type="button" className="local-player-icon-button" aria-label="Bài tiếp theo" onClick={() => moveTrack(1)} disabled={!readyTracks || selectedIndex >= playableTracks.length - 1}>
                <SkipForward size={21} aria-hidden="true"/>
              </button>
            </div>
            <p className="local-player-ready">{readyTracks} / {tracks.length} file sẵn sàng phát</p>
          </section>

          {playlistOpen ? <section className="local-player-queue" aria-label="Danh sách bài phát">
            <div className="local-player-queue-heading">
              <div><h3>{activePlaylist?.name || 'Danh sách phát'}</h3><p>{readyTracks}/{tracks.length} file sẵn sàng</p></div>
              <label className="local-player-search"><Search size={17} aria-hidden="true"/><span className="sr-only">Tìm trong playlist</span>
                <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Tìm trong playlist" aria-label="Tìm trong playlist" />
              </label>
            </div>
            <div className="local-playlist-drop-zone" onDragEnter={() => setDragging(true)}>
              <Music2 size={20} aria-hidden="true"/>
              <strong>{tracks.length ? 'Thả thêm audio vào danh sách' : 'Thả MP3 vào đây để bắt đầu'}</strong>
            </div>
            {visibleTracks.length ? <ol className="local-playlist-tracks">
              {visibleTracks.map(({ track, index }) => <li key={track.id} className={`${track.id === selectedId ? 'is-current' : ''}${track.id === selectedId && isPlaying ? ' is-playing' : ''}`}>
                <button type="button" className="local-playlist-track-select" aria-current={track.id === selectedId ? 'true' : undefined} onClick={() => selectTrack(track)}>
                  <span className="local-player-track-number">{track.id === selectedId && isPlaying ? <AudioLines size={16} aria-hidden="true"/> : String(index + 1).padStart(2, '0')}</span>
                  <span className="local-player-track-label"><strong>{track.name}</strong><small>{track.file ? track.path : 'Chọn lại file để phát'}</small></span>
                  {track.id === selectedId ? <span className="local-player-track-state">{isPlaying ? 'Đang phát' : 'Đang chọn'}</span> : null}
                </button>
                <button type="button" className="local-playlist-remove" aria-label={`Bỏ ${track.name} khỏi playlist`} onClick={() => removeTrack(track.id)}><Trash2 size={17} aria-hidden="true"/></button>
              </li>)}
            </ol> : <p className="local-playlist-empty">{playableTracks.length ? 'Không tìm thấy file phù hợp.' : tracks.length ? 'Đã lưu tên bài trong playlist nhưng file chưa được chọn trên thiết bị. Mở lại file hoặc folder để khôi phục.' : 'Danh sách đang trống. Mở file, chọn folder hoặc kéo thả audio vào khung này.'}</p>}
            {playerError ? <p className="interview-mp3-error" role="alert">{playerError}</p> : null}
            <div className="local-player-queue-footer">
              <button type="button" className="local-player-action is-danger" onClick={() => updateTracks([])} disabled={!tracks.length}><Trash2 size={16} aria-hidden="true"/> Xóa file</button>
              <button type="button" className="local-player-action is-danger" onClick={deletePlaylist} disabled={!activePlaylist}><Trash2 size={16} aria-hidden="true"/> Xóa playlist</button>
            </div>
          </section> : null}
        </div>

        <footer className="local-player-bar" aria-label="Thanh phát audio">
          <div className="local-player-bar-track"><strong title={selectedTrack?.name || undefined}>{selectedTrack?.name || 'Chọn một file để phát'}</strong><span>{selectedTrack?.file ? 'Playlist cục bộ' : ''}</span></div>
          <div className="local-player-timeline">
            <span>{formatTime(currentTime)}</span>
            <input type="range" min={0} max={duration || 0} step={0.1} value={Math.min(currentTime, duration || 0)} aria-label="Vị trí phát" disabled={!playerUrl || !duration} onChange={event => {
              const next = Number(event.target.value);
              setCurrentTime(next);
              if (audioRef.current) audioRef.current.currentTime = next;
            }}/>
            <span>{formatTime(duration)}</span>
          </div>
          <div className="local-player-bar-controls">
            <button type="button" className="local-player-icon-button" aria-label="Âm lượng" onClick={() => setVolume(current => current ? 0 : 0.85)}>
              {volume ? <Volume2 size={19} aria-hidden="true"/> : <VolumeX size={19} aria-hidden="true"/>}
            </button>
            <input className="local-player-volume" type="range" min={0} max={1} step={0.05} value={volume} aria-label="Âm lượng" onChange={event => setVolume(Number(event.target.value))}/>
          </div>
        </footer>
        <audio ref={audioRef} className="local-player-audio" preload="metadata" src={playerUrl || undefined} aria-label={selectedTrack ? `Phát ${selectedTrack.name}` : 'Trình phát playlist'}
          onPlay={event => { onAudioPlay(event.currentTarget); setIsPlaying(true); }}
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={event => setCurrentTime(event.currentTarget.currentTime)}
          onLoadedMetadata={event => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
          onDurationChange={event => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
          onEnded={advanceOnEnded}
          onError={() => { if (playerUrl) setPlayerError('Không phát được file này trên trình duyệt.'); }}/>
      </div>
    </CardContent>
  </Card>;
}
