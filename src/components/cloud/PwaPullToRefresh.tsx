'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowDown, Loader2, RefreshCw } from 'lucide-react';
import { clearPwaCacheAndReload } from '@/lib/pwa/refresh';
import './pwa-refresh.css';

const TRIGGER_THRESHOLD_PX = 68;
const MAX_PULL_PX = 96;

function hasScrolledAncestor(target: EventTarget | null): boolean {
  let node = target instanceof HTMLElement ? target : null;
  while (node && node !== document.documentElement && node !== document.body) {
    if (node.scrollTop > 0 && node.scrollHeight > node.clientHeight) {
      const style = window.getComputedStyle(node);
      if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
        return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}

function isPullBlockedTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return true;
  if (document.documentElement.dataset.focusedLesson === 'true') return true;
  if (document.querySelector('dialog[open], [aria-modal="true"]')) return true;
  if (target.closest('input, textarea, select, option, [contenteditable="true"]')) return true;
  return hasScrolledAncestor(target);
}

export default function PwaPullToRefresh() {
  const [pullPx, setPullPx] = useState(0);
  const [busy, setBusy] = useState(false);

  const trackingRef = useRef(false);
  const startYRef = useRef(0);
  const startXRef = useRef(0);
  const pullRef = useRef(0);
  const busyRef = useRef(false);

  useEffect(() => {
    busyRef.current = busy;
  }, [busy]);

  useEffect(() => {
    const onTouchStart = (e: TouchEvent) => {
      if (busyRef.current || e.touches.length !== 1) return;
      if (window.scrollY > 2) return;
      if (isPullBlockedTarget(e.target)) return;

      trackingRef.current = true;
      startYRef.current = e.touches[0].clientY;
      startXRef.current = e.touches[0].clientX;
      pullRef.current = 0;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!trackingRef.current || busyRef.current || e.touches.length !== 1) return;
      if (window.scrollY > 2) {
        trackingRef.current = false;
        pullRef.current = 0;
        setPullPx(0);
        return;
      }

      const deltaY = e.touches[0].clientY - startYRef.current;
      const deltaX = Math.abs(e.touches[0].clientX - startXRef.current);

      if (deltaY <= 0 || deltaX > deltaY * 1.2) {
        if (deltaY < -8 || deltaX > 24) {
          trackingRef.current = false;
        }
        pullRef.current = 0;
        setPullPx(0);
        return;
      }

      const damped = Math.min(MAX_PULL_PX, Math.round(deltaY * 0.48));
      pullRef.current = damped;
      if (damped >= 14) {
        setPullPx(damped);
      }
    };

    const finishPull = () => {
      if (!trackingRef.current) return;
      trackingRef.current = false;
      const pulled = pullRef.current;
      pullRef.current = 0;

      if (pulled >= TRIGGER_THRESHOLD_PX && !busyRef.current) {
        busyRef.current = true;
        setBusy(true);
        setPullPx(TRIGGER_THRESHOLD_PX);
        void clearPwaCacheAndReload();
      } else {
        setPullPx(0);
      }
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', finishPull, { passive: true });
    window.addEventListener('touchcancel', finishPull, { passive: true });

    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', finishPull);
      window.removeEventListener('touchcancel', finishPull);
    };
  }, []);

  const visible = busy || pullPx >= 14;
  const ready = pullPx >= TRIGGER_THRESHOLD_PX;
  const progress = Math.min(1, pullPx / TRIGGER_THRESHOLD_PX);
  const offset = busy ? 0 : visible ? Math.round(-56 + progress * 60) : -84;
  const rotate = Math.round(progress * 180);

  const indicatorStyle = {
    '--ptr-offset': `${offset}px`,
    '--ptr-opacity': visible ? 1 : 0,
    '--ptr-rotate': `${rotate}deg`,
  } as CSSProperties;

  return (
    <div
      className="pwa-ptr-indicator"
      role="status"
      aria-live="polite"
      aria-hidden={!visible}
      data-ready={ready}
      data-busy={busy}
      style={indicatorStyle}
    >
      {busy ? (
        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
      ) : ready ? (
        <RefreshCw size={16} aria-hidden="true" />
      ) : (
        <ArrowDown size={16} aria-hidden="true" />
      )}
      <span>
        {busy
          ? 'Đang xóa cache PWA & đồng bộ dữ liệu...'
          : ready
          ? 'Thả tay để xóa cache & tải lại'
          : 'Kéo xuống để xóa cache & tải lại'}
      </span>
    </div>
  );
}
