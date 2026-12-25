import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode
} from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { VI_ENTER } from '../../packages/motion';

export interface SegOption<T extends string | number> {
  value: T;
  label: ReactNode;
  title?: string;
  ariaLabel?: string;
}

interface SegmentedControlProps<T extends string | number> {
  id: string;
  ariaLabel: string;
  options: SegOption<T>[];
  value: T;
  onChange: (val: T) => void;
  fill?: boolean;
  className?: string;
  role?: 'group' | 'tablist';
}

// Uses shared VI_ENTER (220ms snappy ease-out [0.2, 0.8, 0.2, 1])

export function SegmentedControl<T extends string | number>({
  id,
  ariaLabel,
  options,
  value,
  onChange,
  fill = false,
  className = '',
  role = 'group'
}: SegmentedControlProps<T>) {
  const prefersReduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [dragging, setDragging] = useState(false);
  const [isSingleRow, setIsSingleRow] = useState(true);
  const [pill, setPill] = useState<{ x: number; width: number } | null>(null);
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);

  const dragMeta = useRef<{
    pointerId: number;
    startX: number;
    moved: boolean;
    pillW: number;
    rects: { idx: number; left: number; width: number; center: number }[];
    minX: number;
    lastX: number;
  } | null>(null);

  const activeIdx = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );

  const measureRects = useCallback(() => {
    const track = trackRef.current;
    if (!track) return [];
    const tRect = track.getBoundingClientRect();
    const borderL = track.clientLeft || 0;
    const out: { idx: number; left: number; width: number; center: number }[] = [];
    options.forEach((_, idx) => {
      const el = btnRefs.current[idx];
      if (!el) return;
      const r = el.getBoundingClientRect();
      const left = r.left - tRect.left - borderL;
      out.push({ idx, left, width: r.width, center: left + r.width / 2 });
    });
    return out;
  }, [options]);

  const syncPill = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const firstTop = btnRefs.current[0]?.offsetTop ?? 0;
    const single = options.every(
      (_, idx) => Math.abs((btnRefs.current[idx]?.offsetTop ?? firstTop) - firstTop) < 6
    );
    setIsSingleRow(single);
    if (!single) return;
    const activeEl = btnRefs.current[activeIdx];
    if (!activeEl) return;
    setPill({ x: activeEl.offsetLeft, width: activeEl.offsetWidth });
  }, [activeIdx, options]);

  useLayoutEffect(() => {
    if (!dragging) syncPill();
  }, [syncPill, dragging, options]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onResize = () => {
      if (!dragging) syncPill();
    };
    const ro = new ResizeObserver(() => {
      if (!dragging) syncPill();
    });
    ro.observe(track);
    window.addEventListener('resize', onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [dragging, syncPill]);

  useEffect(() => {
    const track = trackRef.current;
    const activeEl = btnRefs.current[activeIdx];
    if (!track || !activeEl || !isSingleRow) return;
    if (track.scrollWidth > track.clientWidth + 2) {
      activeEl.scrollIntoView({
        inline: 'nearest',
        block: 'nearest',
        behavior: prefersReduced ? 'auto' : 'smooth'
      });
    }
  }, [activeIdx, isSingleRow, prefersReduced]);

  const findNearest = (centerX: number, rects: { idx: number; left: number; width: number; center: number }[]) => {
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

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (e.button !== 0 || !isSingleRow || !track) return;
    if (track.scrollWidth > track.clientWidth + 2) return;
    const rects = measureRects();
    if (!rects.length) return;
    const activeRect = rects.find((r) => r.idx === activeIdx) ?? rects[0];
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

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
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
    if (nearest) setPreviewIdx(nearest.idx);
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
      setPreviewIdx(null);
      dragMeta.current = null;
      if (nearest) {
        onChange(options[nearest.idx].value);
        setPill({ x: nearest.left, width: nearest.width });
      } else {
        syncPill();
      }
      e.preventDefault();
    } else {
      dragMeta.current = null;
    }
  };

  const highlightedIdx = dragging && previewIdx !== null ? previewIdx : activeIdx;

  return (
    <div
      ref={trackRef}
      role={role}
      aria-label={ariaLabel}
      data-count={options.length}
      className={`pill-switch${fill ? ' pill-switch-fill' : ''}${dragging ? ' is-dragging' : ''} ${className}`.trim()}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
    >
      {isSingleRow && pill && (
        <motion.span
          aria-hidden="true"
          className="pill-opt-thumb pill-opt-thumb-floating"
          initial={false}
          animate={{
            x: pill.x,
            width: pill.width,
            scale: dragging ? 1.03 : 1
          }}
          transition={dragging || prefersReduced ? { duration: 0 } : VI_ENTER}
        />
      )}

      {options.map((opt, idx) => {
        const isActive = idx === highlightedIdx;
        return (
          <button
            key={String(opt.value)}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
            role={role === 'tablist' ? 'tab' : undefined}
            aria-selected={role === 'tablist' ? opt.value === value : undefined}
            aria-pressed={role === 'group' ? opt.value === value : undefined}
            title={opt.title}
            aria-label={opt.ariaLabel}
            className={`pill-opt${isActive ? ' active' : ''}`}
            onClick={() => onChange(opt.value)}
          >
            {!isSingleRow && opt.value === value && (
              <motion.span
                layoutId={`seg-thumb-${id}`}
                className="pill-opt-thumb"
                transition={VI_ENTER}
              />
            )}
            <span className="pill-opt-label">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
