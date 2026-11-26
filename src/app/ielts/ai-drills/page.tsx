'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Cloud,
  CloudOff,
  Loader2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import IeltsAiDrillLab from '@/components/ielts/IeltsAiDrillLab';
import { HistoryFilters, HistoryPagination } from '@/components/practice/HistoryControls';
import { useSettings } from '@/hooks/useSettings';
import {
  deleteSavedAiDrill,
  getAiDrillProgressMap,
  getSavedAiDrills,
  IELTS_AI_SKILL_META,
  saveAiDrillProgress,
  saveGeneratedAiDrill,
  syncAiDrillsWithCloud,
  type AiDrillSyncState,
} from '@/lib/ielts/ai-drills-storage';
import { normalizeSearchText, paginateItems } from '@/lib/pagination';
import type { GeneratedSkillDrill } from '@/app/api/ielts/drill/generate/route';
import type {
  IeltsAiDrillProgress,
  IeltsDrillSkillType,
  SavedIeltsAiDrill,
} from '@/types/ielts';
import '@/components/ielts/ielts.css';
import '@/components/ielts/ielts-workspace.css';
import '@/components/toeic/toeic.css';

const VALID_SKILLS = new Set<IeltsDrillSkillType>(IELTS_AI_SKILL_META.map((m) => m.skill));

function AiDrillsContent() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get('skill') as IeltsDrillSkillType | null;
  const initialSkill: IeltsDrillSkillType =
    initialParam && VALID_SKILLS.has(initialParam) ? initialParam : 'skimming_scanning';

  const { settings } = useSettings();
  const [userPickedSkill, setUserPickedSkill] = useState<{
    param: IeltsDrillSkillType | null;
    skill: IeltsDrillSkillType;
  } | null>(null);
  const activeSkill: IeltsDrillSkillType =
    userPickedSkill && userPickedSkill.param === initialParam
      ? userPickedSkill.skill
      : initialSkill;

  const [level, setLevel] = useState<'beginner' | 'intermediate'>('beginner');
  const [drills, setDrills] = useState<SavedIeltsAiDrill[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, IeltsAiDrillProgress>>({});
  const [selectedDrillId, setSelectedDrillId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'in_progress' | 'done'>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | 'beginner' | 'intermediate'>('all');
  const [page, setPage] = useState(1);
  const [libraryOpen, setLibraryOpen] = useState(true);
  const [hydratedGen, setHydratedGen] = useState(0);
  const [syncState, setSyncState] = useState<AiDrillSyncState>('local_guest');
  const [syncing, setSyncing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const AI_DRILL_PAGE_SIZE = 6;

  const refreshCloud = useCallback(async () => {
    setSyncing(true);
    try {
      const res = await syncAiDrillsWithCloud();
      setDrills(res.drills);
      setProgressMap(res.progressMap);
      setSyncState(res.syncState);
      setHydratedGen((g) => g + 1);
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const frameId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      setDrills(getSavedAiDrills());
      setProgressMap(getAiDrillProgressMap());
      void refreshCloud();
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
    };
  }, [refreshCloud]);

  const skillMeta =
    IELTS_AI_SKILL_META.find((m) => m.skill === activeSkill) ?? IELTS_AI_SKILL_META[0];
  const skillDrills = drills.filter((d) => d.skill === activeSkill);

  const qNorm = normalizeSearchText(searchQuery.trim());
  const filteredDrills = skillDrills.filter((d) => {
    if (levelFilter !== 'all' && d.level !== levelFilter) return false;
    const prog = progressMap[d.id];
    if (statusFilter === 'done' && !prog?.submitted) return false;
    if (
      statusFilter === 'in_progress' &&
      (!prog || prog.submitted || Object.keys(prog.answers).length === 0)
    ) {
      return false;
    }
    if (
      statusFilter === 'todo' &&
      (prog?.submitted || (prog && Object.keys(prog.answers).length > 0))
    ) {
      return false;
    }
    if (qNorm) {
      const hay = normalizeSearchText(`${d.title} ${d.targetTechniqueVi} ${d.contextText}`);
      if (!hay.includes(qNorm)) return false;
    }
    return true;
  });

  const filterActive = Boolean(qNorm) || statusFilter !== 'all' || levelFilter !== 'all';
  const {
    pageItems: pagedDrills,
    currentPage,
    totalPages,
  } = paginateItems(filteredDrills, page, AI_DRILL_PAGE_SIZE);

  const activeDrill =
    skillDrills.find((d) => d.id === selectedDrillId) ??
    pagedDrills[0] ??
    filteredDrills[0] ??
    skillDrills[0] ??
    null;

  const navPool = filteredDrills.length > 0 ? filteredDrills : skillDrills;
  const activeNavIdx = activeDrill ? navPool.findIndex((d) => d.id === activeDrill.id) : -1;

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setLevelFilter('all');
    setPage(1);
  };

  const handleGenerateNew = async () => {
    setGenerating(true);
    setErrorMsg(null);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (settings.geminiApiKey) headers['x-gemini-api-key'] = settings.geminiApiKey;
      if (settings.geminiSkillsModel) headers['x-gemini-model'] = settings.geminiSkillsModel;

      const res = await fetch('/api/ielts/drill/generate', {
        method: 'POST',
        headers,
        body: JSON.stringify({ skill: activeSkill, level }),
      });
      if (!res.ok) throw new Error('Chưa tạo được bài luyện mới.');
      const generated = (await res.json()) as GeneratedSkillDrill;

      const persisted = await saveGeneratedAiDrill({
        skill: activeSkill,
        level,
        title: generated.title,
        targetTechniqueVi: generated.targetTechniqueVi,
        contextText: generated.contextText,
        dialogueLines: generated.dialogueLines,
        questions: generated.questions,
        sampleModel: generated.sampleModel,
        isFallback: generated.isFallback,
      });

      setDrills(persisted.drills);
      setSelectedDrillId(persisted.saved.id);
      setSearchQuery('');
      setStatusFilter('all');
      setLevelFilter('all');
      setPage(1);
      setSyncState(persisted.syncState);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi khi tạo bài luyện AI.');
    } finally {
      setGenerating(false);
    }
  };

  const handleDeleteDrill = async (drillId: string) => {
    const res = await deleteSavedAiDrill(drillId);
    setDrills(res.drills);
    setSyncState(res.syncState);
    if (selectedDrillId === drillId) {
      setSelectedDrillId(null);
    }
  };

  const handleSaveProgress = async (next: Omit<IeltsAiDrillProgress, 'updatedAt'>) => {
    const res = await saveAiDrillProgress(next);
    setProgressMap(res.progressMap);
    setSyncState(res.syncState);
  };

  const syncLabel =
    syncState === 'synced'
      ? '✓ Đã đồng bộ Đề & Tiến độ lên Server tài khoản'
      : syncState === 'offline'
      ? 'Đang ngoại tuyến — đã lưu máy, sẽ tự đồng bộ lên Server khi có mạng'
      : syncState === 'error'
      ? 'Chưa đồng bộ được lên Server — dữ liệu vẫn an toàn trên máy'
      : 'Lưu trên trình duyệt (Đăng nhập tài khoản Google trong Cài đặt để đồng bộ Server)';

  return (
    <div className="ielts-shell">
      <div className="ielts-section-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Link href="/ielts" data-intent="secondary" className="club-btn">
            <ArrowLeft size={16} />
            <span>Trang IELTS</span>
          </Link>
          <Link href="/ielts/roadmap" data-intent="secondary" className="club-btn">
            <span>Lộ trình</span>
          </Link>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>
              Kho Bài Luyện AI Theo Kỹ Năng
            </h1>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
              Mỗi bài AI tạo ra đều được lưu lại vĩnh viễn theo từng kỹ năng &amp; đồng bộ tiến trình làm bài lên Server.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="ielts-pill"
          disabled={syncing}
          onClick={() => void refreshCloud()}
        >
          {syncing ? (
            <Loader2 size={13} className="animate-spin" style={{ display: 'inline', marginRight: 4 }} />
          ) : (
            <RefreshCw size={13} style={{ display: 'inline', marginRight: 4 }} />
          )}
          Đồng bộ Server
        </button>
      </div>

      {/* Explicit Server Sync Banner */}
      <div
        className="ielts-resume-banner"
        style={{
          borderColor: syncState === 'synced' ? 'var(--success)' : 'var(--line-strong)',
          background: syncState === 'synced' ? 'var(--surface)' : 'var(--panel)',
          padding: '10px 14px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700 }}>
          {syncState === 'synced' ? (
            <Cloud size={16} color="var(--success)" />
          ) : (
            <CloudOff size={16} color="var(--muted)" />
          )}
          <span>{syncLabel}</span>
        </div>
        <span className="ielts-badge">Tổng kho: {drills.length} bài đã lưu</span>
      </div>

      {/* 6 Skill Tabs */}
      <div className="ielts-pill-row" role="tablist" aria-label="Chọn kỹ năng AI Drill">
        {IELTS_AI_SKILL_META.map((meta) => {
          const count = drills.filter((d) => d.skill === meta.skill).length;
          const doneCount = drills.filter(
            (d) => d.skill === meta.skill && progressMap[d.id]?.submitted
          ).length;
          return (
            <button
              key={meta.skill}
              type="button"
              role="tab"
              aria-selected={activeSkill === meta.skill}
              className={`ielts-pill ${activeSkill === meta.skill ? 'active' : ''}`}
              onClick={() => {
                setUserPickedSkill({ param: initialParam, skill: meta.skill });
                setSelectedDrillId(null);
                setSearchQuery('');
                setStatusFilter('all');
                setLevelFilter('all');
                setPage(1);
              }}
            >
              {meta.shortLabel} ({doneCount}/{count})
            </button>
          );
        })}
      </div>

      {/* Active Skill Header & Generator Control */}
      <section className="ielts-mock-hub-card">
        <div className="ielts-section-head">
          <div>
            <span className="ielts-badge">{skillMeta.label}</span>
            <h2 className="ielts-section-title" style={{ marginTop: 6 }}>
              Tạo đề AI mới hoặc làm lại đề đã lưu
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>
              {skillMeta.descVi}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <select
              className="ielts-select"
              value={level}
              aria-label="Chọn trình độ bài luyện"
              onChange={(e) => setLevel(e.target.value as 'beginner' | 'intermediate')}
            >
              <option value="beginner">Cơ bản (Band 4.0–5.5)</option>
              <option value="intermediate">Trung cấp (Band 6.0–7.5)</option>
            </select>
            <button
              type="button"
              data-intent="primary"
              className="club-btn"
              disabled={generating}
              onClick={() => void handleGenerateNew()}
            >
              {generating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              <span>{generating ? 'AI đang tạo & lưu...' : 'AI Tạo Bài Luyện Mới'}</span>
            </button>
            {skillDrills.length > 0 ? (
              <button
                type="button"
                className="ielts-pill"
                onClick={() => setLibraryOpen((v) => !v)}
                aria-expanded={libraryOpen}
              >
                {libraryOpen ? (
                  <ChevronUp size={14} style={{ display: 'inline', marginRight: 4 }} />
                ) : (
                  <ChevronDown size={14} style={{ display: 'inline', marginRight: 4 }} />
                )}
                {libraryOpen ? 'Thu gọn kho' : `Mở kho (${skillDrills.length} bài)`}
              </button>
            ) : null}
          </div>
        </div>

        {errorMsg ? <div className="ielts-warn-text">{errorMsg}</div> : null}

        {skillDrills.length === 0 ? (
          <div className="ielts-band-card">
            <span style={{ fontSize: 14, color: 'var(--muted)' }}>
              Chưa có bài luyện nào cho kỹ năng <strong>{skillMeta.label}</strong>. Bấm nút{' '}
              <strong>&ldquo;AI Tạo Bài Luyện Mới&rdquo;</strong> ở trên — bài tạo xong sẽ tự động lưu lại để bạn làm đi làm lại bất kỳ lúc nào không cần gọi AI lại!
            </span>
          </div>
        ) : libraryOpen ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <HistoryFilters
              expanded={skillDrills.length > 4 || filterActive}
              wide
              query={searchQuery}
              onQuery={(val) => {
                setSearchQuery(val);
                setPage(1);
              }}
              searchLabel="Tìm bài trong kho"
              placeholder="Tìm tên đề, nội dung hoặc kỹ năng..."
              active={filterActive}
            >
              <label>
                Trạng thái
                <select
                  aria-label="Lọc trạng thái làm bài"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value as 'all' | 'todo' | 'in_progress' | 'done');
                    setPage(1);
                  }}
                >
                  <option value="all">Tất cả trạng thái</option>
                  <option value="todo">Chưa làm</option>
                  <option value="in_progress">Đang làm dở</option>
                  <option value="done">Đã hoàn thành</option>
                </select>
              </label>
              <label>
                Trình độ
                <select
                  aria-label="Lọc theo trình độ"
                  value={levelFilter}
                  onChange={(e) => {
                    setLevelFilter(e.target.value as 'all' | 'beginner' | 'intermediate');
                    setPage(1);
                  }}
                >
                  <option value="all">Mọi trình độ</option>
                  <option value="beginner">Cơ bản (Band 4.0–5.5)</option>
                  <option value="intermediate">Trung cấp (Band 6.0–7.5)</option>
                </select>
              </label>
            </HistoryFilters>

            <div className="ielts-list-meta">
              <span>
                Kho {skillMeta.shortLabel}: hiển thị {pagedDrills.length}/{filteredDrills.length} bài
                {filterActive ? ` (lọc từ ${skillDrills.length})` : ''} · Trang {currentPage}/{totalPages}
              </span>
              {filterActive ? (
                <button type="button" className="ielts-pill" onClick={resetFilters}>
                  <RotateCcw size={12} style={{ display: 'inline', marginRight: 4 }} />
                  Xóa bộ lọc
                </button>
              ) : null}
            </div>

            {filteredDrills.length === 0 ? (
              <div className="ielts-empty-state">
                <strong style={{ fontSize: 14 }}>Không tìm thấy bài luyện nào khớp bộ lọc</strong>
                <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                  Thử bỏ từ khóa hoặc đặt lại bộ lọc để xem toàn bộ {skillDrills.length} bài trong mục {skillMeta.shortLabel}.
                </span>
                <button type="button" className="ielts-pill" onClick={resetFilters}>
                  <RotateCcw size={13} style={{ display: 'inline', marginRight: 4 }} />
                  Xem tất cả ({skillDrills.length} bài)
                </button>
              </div>
            ) : (
              <>
                <div className="ielts-card-grid">
                  {pagedDrills.map((d) => {
                    const prog = progressMap[d.id];
                    const isSelected = activeDrill?.id === d.id;
                    return (
                      <div
                        key={d.id}
                        className={`ielts-picker-card ${isSelected ? 'active' : ''}`}
                        onClick={() => setSelectedDrillId(d.id)}
                        style={{ cursor: 'pointer', gap: 8 }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                          <strong style={{ fontSize: 14, lineHeight: 1.4 }}>{d.title}</strong>
                          <button
                            type="button"
                            className="ielts-pill"
                            aria-label={`Xóa bài ${d.title}`}
                            style={{ padding: '4px 7px', flexShrink: 0 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleDeleteDrill(d.id);
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                          <span className="ielts-badge">
                            {d.level === 'intermediate' ? 'Band 6.0–7.5' : 'Band 4.0–5.5'}
                          </span>
                          {prog?.submitted ? (
                            <span className="ielts-badge" style={{ color: 'var(--success)' }}>
                              ✓ {prog.correctCount}/{prog.totalCount} đúng · Làm {prog.attemptsCount || 1} lần
                            </span>
                          ) : prog && Object.keys(prog.answers).length > 0 ? (
                            <span className="ielts-badge" style={{ color: 'var(--warning)' }}>
                              Đang làm dở
                            </span>
                          ) : (
                            <span className="ielts-badge">Chưa làm</span>
                          )}
                          <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                            {new Date(d.createdAt).toLocaleDateString('vi-VN')}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <HistoryPagination current={currentPage} pages={totalPages} onPage={setPage} />
              </>
            )}
          </div>
        ) : null}
      </section>

      {activeDrill ? (
        <>
          {navPool.length > 1 ? (
            <div className="ielts-picker-bar" aria-label="Điều hướng nhanh bài đang luyện">
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)' }}>
                Đang làm bài {Math.max(1, activeNavIdx + 1)}/{navPool.length}:{' '}
                <strong style={{ color: 'var(--foreground)' }}>{activeDrill.title}</strong>
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  type="button"
                  className="ielts-pill"
                  aria-label="Bài trước"
                  disabled={activeNavIdx <= 0}
                  onClick={() => {
                    if (activeNavIdx > 0) setSelectedDrillId(navPool[activeNavIdx - 1].id);
                  }}
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  className="ielts-pill"
                  aria-label="Bài tiếp theo"
                  disabled={activeNavIdx < 0 || activeNavIdx >= navPool.length - 1}
                  onClick={() => {
                    if (activeNavIdx >= 0 && activeNavIdx < navPool.length - 1) {
                      setSelectedDrillId(navPool[activeNavIdx + 1].id);
                    }
                  }}
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          ) : null}
          <IeltsAiDrillLab
            key={`${activeDrill.id}:${hydratedGen}`}
            drill={activeDrill}
            progress={progressMap[activeDrill.id] ?? null}
            onProgressSave={(next) => void handleSaveProgress(next)}
          />
        </>
      ) : null}
    </div>
  );
}

export default function IeltsAiDrillsPage() {
  return (
    <Suspense
      fallback={
        <div className="ielts-shell">
          <div className="shimmer" style={{ height: 220, borderRadius: 20 }} />
        </div>
      }
    >
      <AiDrillsContent />
    </Suspense>
  );
}
