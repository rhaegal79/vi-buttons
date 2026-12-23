import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent
} from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { ButtonGroupSize, ButtonGroupVariant } from './ButtonGroup';
import './vi-button-group.css';

export interface PaginationGroupProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  size?: ButtonGroupSize;
  variant?: ButtonGroupVariant;
  disabled?: boolean;
  ariaLabel?: string;
  layoutId?: string;
  className?: string;
}

// Constant 7-slot window when total >= 7 so the bar never jumps width when paginating
function buildPageRange(current: number, total: number): (number | 'ellipsis-left' | 'ellipsis-right')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, 'ellipsis-right', total];
  }
  if (current >= total - 3) {
    return [1, 'ellipsis-left', total - 4, total - 3, total - 2, total - 1, total];
  }
  return [1, 'ellipsis-left', current - 1, current, current + 1, 'ellipsis-right', total];
}

interface PillRect {
  x: number;
  width: number;
}

export function PaginationGroup({
  page,
  totalPages,
  onPageChange,
  size = 'md',
  variant = 'primary',
  disabled = false,
  ariaLabel = 'Pagination',
  className = ''
}: PaginationGroupProps) {
  const prefersReduced = useReducedMotion();
  const safeTotal = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotal);
  const items = buildPageRange(safePage, safeTotal);
  const iconSize = size === 'sm' ? 14 : size === 'md' ? 15 : size === 'lg' ? 17 : 18;

  const trackRef = useRef<HTMLDivElement | null>(null);
  const pageBtnRefs = useRef<Map<number, HTMLButtonElement | null>>(new Map());

  const [pill, setPill] = useState<PillRect | null>(null);
  const [dragging, setDragging] = useState(false);
  const [previewPage, setPreviewPage] = useState<number | null>(null);

  const dragMeta = useRef<{
    pointerId: number;
    startX: number;
    moved: boolean;
    pillW: number;
    rects: { pageNum: number; left: number; width: number; center: number }[];
    minX: number;
    lastX: number;
  } | null>(null);

  const measurePageRects = useCallback(() => {
    const track = trackRef.current;
    if (!track) return [];
    const tRect = track.getBoundingClientRect();
    const borderL = track.clientLeft || 0;
    const out: { pageNum: number; left: number; width: number; center: number }[] = [];
    for (const item of items) {
      if (typeof item !== 'number') continue;
      const el = pageBtnRefs.current.get(item);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const left = r.left - tRect.left - borderL;
      out.push({ pageNum: item, left, width: r.width, center: left + r.width / 2 });
    }
    return out;
  }, [items]);

  const syncPillToActive = useCallback(() => {
    const track = trackRef.current;
    const el = pageBtnRefs.current.get(safePage);
    if (!track || !el) return;
    const tRect = track.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    setPill({ x: r.left - tRect.left - (track.clientLeft || 0), width: r.width });
  }, [safePage]);

  useLayoutEffect(() => {
    if (!dragging) syncPillToActive();
  }, [syncPillToActive, dragging, size, variant, safePage, safeTotal]);

  useEffect(() => {
    const onResize = () => {
      if (!dragging) syncPillToActive();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [dragging, syncPillToActive]);

  const findNearest = (centerX: number, rects: { pageNum: number; left: number; width: number; center: number }[]) => {
    let best = rects[0];
    let bestDist = Infinity;
    for (const r of rects) {
      const d = Math.abs(r.center - centerX);
      if (d < bestDist) {
        bestDist = d;
        best = r;
      }
    }
    return best;
  };

  const onPagePointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (disabled || e.button !== 0) return;
    const rects = measurePageRects();
    if (!rects.length) return;
    const activeRect = rects.find((r) => r.pageNum === safePage) ?? rects[0];
    dragMeta.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      moved: false,
      pillW: activeRect.width,
      rects,
      minX: rects[0].left,
      lastX: activeRect.left
    };
  };

  const onTrackPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const meta = dragMeta.current;
    const track = trackRef.current;
    if (!meta || !track) return;

    if (!meta.moved && Math.abs(e.clientX - meta.startX) > 3) {
      meta.moved = true;
      setDragging(true);
      track.setPointerCapture(meta.pointerId);
    }
    if (!meta.moved) return;

    const tRect = track.getBoundingClientRect();
    const localX = e.clientX - tRect.left - (track.clientLeft || 0);
    const nearest = findNearest(localX, meta.rects);
    const w = nearest ? nearest.width : meta.pillW;
    const last = meta.rects[meta.rects.length - 1];
    const maxX = Math.max(meta.minX, last.left + last.width - w);
    const clampedX = Math.max(meta.minX, Math.min(maxX, localX - w / 2));

    meta.lastX = clampedX;
    meta.pillW = w;
    setPill({ x: clampedX, width: w });
    if (nearest) setPreviewPage(nearest.pageNum);
  };

  const finishDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const meta = dragMeta.current;
    const track = trackRef.current;
    if (!meta) return;

    if (meta.moved) {
      if (track && track.hasPointerCapture(meta.pointerId)) {
        track.releasePointerCapture(meta.pointerId);
      }
      const center = meta.lastX + meta.pillW / 2;
      const nearest = findNearest(center, meta.rects);
      setDragging(false);
      setPreviewPage(null);
      dragMeta.current = null;
      if (nearest) {
        onPageChange(nearest.pageNum);
        setPill({ x: nearest.left, width: nearest.width });
      } else {
        syncPillToActive();
      }
      e.preventDefault();
    } else {
      dragMeta.current = null;
    }
  };

  const highlightedPage = dragging && previewPage !== null ? previewPage : safePage;

  return (
    <nav aria-label={ariaLabel} className={className || undefined}>
      <div
        ref={trackRef}
        onPointerMove={onTrackPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className={`vi-bg-group vi-bg-group--horizontal vi-bg-group--${size} vi-bg-group--${variant} vi-bg-group--draggable${dragging ? ' is-dragging' : ''}`}
      >
        {pill && (
          <motion.span
            className="vi-drag-pill"
            aria-hidden="true"
            initial={false}
            animate={{
              x: pill.x,
              width: pill.width,
              scale: dragging ? 1.04 : 1
            }}
            transition={
              dragging || prefersReduced
                ? { duration: 0 }
                : { type: 'spring', stiffness: 480, damping: 34, mass: 0.65 }
            }
          />
        )}

        <button
          type="button"
          className="vi-bg-item vi-bg-item--icon-only"
          disabled={disabled || safePage <= 1}
          aria-label="Previous page"
          onClick={() => onPageChange(safePage - 1)}
        >
          <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        {items.map((item) =>
          typeof item === 'string' ? (
            <span key={item} className="vi-bg-ellipsis" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={item}
              ref={(el) => {
                pageBtnRefs.current.set(item, el);
              }}
              type="button"
              className="vi-bg-item vi-bg-item--pag"
              disabled={disabled}
              aria-current={item === safePage ? 'page' : undefined}
              data-active={item === highlightedPage ? 'true' : undefined}
              onPointerDown={onPagePointerDown}
              onClick={() => onPageChange(item)}
            >
              <span className="vi-seg-content">{item}</span>
            </button>
          )
        )}

        <button
          type="button"
          className="vi-bg-item vi-bg-item--icon-only"
          disabled={disabled || safePage >= safeTotal}
          aria-label="Next page"
          onClick={() => onPageChange(safePage + 1)}
        >
          <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>
    </nav>
  );
}
