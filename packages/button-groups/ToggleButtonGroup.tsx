import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode
} from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { ButtonGroupSize, ButtonGroupVariant } from './ButtonGroup';
import './vi-button-group.css';

export interface ToggleOption<T extends string = string> {
  value: T;
  label?: string;
  icon?: ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
}

export interface ToggleButtonGroupProps<T extends string = string> {
  options: ToggleOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: ButtonGroupSize;
  variant?: ButtonGroupVariant;
  ariaLabel?: string;
  layoutId?: string;
  className?: string;
}

interface PillRect {
  x: number;
  width: number;
}

export function ToggleButtonGroup<T extends string = string>({
  options,
  value,
  onChange,
  size = 'md',
  variant = 'primary',
  ariaLabel = 'Options',
  className = ''
}: ToggleButtonGroupProps<T>) {
  const prefersReduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [pill, setPill] = useState<PillRect | null>(null);
  const [dragging, setDragging] = useState(false);
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);

  const dragMeta = useRef<{
    pointerId: number;
    startX: number;
    moved: boolean;
    pillW: number;
    rects: { idx: number; left: number; width: number; center: number }[];
    minX: number;
    maxX: number;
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
    options.forEach((opt, idx) => {
      if (opt.disabled) return;
      const el = btnRefs.current[idx];
      if (!el) return;
      const r = el.getBoundingClientRect();
      const left = r.left - tRect.left - borderL;
      out.push({ idx, left, width: r.width, center: left + r.width / 2 });
    });
    return out;
  }, [options]);

  const syncPillToActive = useCallback(() => {
    const track = trackRef.current;
    const activeEl = btnRefs.current[activeIdx];
    if (!track || !activeEl) return;
    const tRect = track.getBoundingClientRect();
    const r = activeEl.getBoundingClientRect();
    setPill({ x: r.left - tRect.left - (track.clientLeft || 0), width: r.width });
  }, [activeIdx]);

  useLayoutEffect(() => {
    if (!dragging) syncPillToActive();
  }, [syncPillToActive, dragging, size, variant, options]);

  useEffect(() => {
    const onResize = () => {
      if (!dragging) syncPillToActive();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [dragging, syncPillToActive]);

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

  const onTrackPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const rects = measureRects();
    if (!rects.length) return;
    const activeRect = rects.find((r) => r.idx === activeIdx) ?? rects[0];
    const minX = rects[0].left;
    const last = rects[rects.length - 1];
    const maxX = last.left + last.width - activeRect.width;

    dragMeta.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      moved: false,
      pillW: activeRect.width,
      rects,
      minX,
      maxX: Math.max(minX, maxX),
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
      if (nearest && !options[nearest.idx]?.disabled) {
        onChange(options[nearest.idx].value);
        setPill({ x: nearest.left, width: nearest.width });
      } else {
        syncPillToActive();
      }
      e.preventDefault();
    } else {
      dragMeta.current = null;
    }
  };

  const enabledIndices = options
    .map((o, i) => (o.disabled ? -1 : i))
    .filter((i) => i >= 0);

  const moveFocus = (nextIdx: number) => {
    const opt = options[nextIdx];
    if (!opt || opt.disabled) return;
    onChange(opt.value);
    btnRefs.current[nextIdx]?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (!enabledIndices.length) return;
    const pos = enabledIndices.indexOf(idx);

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      moveFocus(enabledIndices[(pos + 1) % enabledIndices.length]);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      moveFocus(enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length]);
    } else if (e.key === 'Home') {
      e.preventDefault();
      moveFocus(enabledIndices[0]);
    } else if (e.key === 'End') {
      e.preventDefault();
      moveFocus(enabledIndices[enabledIndices.length - 1]);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!options[idx]?.disabled) onChange(options[idx].value);
    }
  };

  const highlightedIdx = dragging && previewIdx !== null ? previewIdx : activeIdx;

  return (
    <div
      ref={trackRef}
      role="radiogroup"
      aria-label={ariaLabel}
      onPointerDown={onTrackPointerDown}
      onPointerMove={onTrackPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      className={`vi-seg-group vi-seg-group--${size} vi-seg-group--${variant}${dragging ? ' is-dragging' : ''} ${className}`.trim()}
    >
      {pill && (
        <motion.span
          className="vi-drag-pill"
          aria-hidden="true"
          initial={false}
          animate={{
            x: pill.x,
            width: pill.width,
            scale: dragging ? 1.03 : 1
          }}
          transition={
            dragging || prefersReduced
              ? { duration: 0 }
              : { type: 'spring', stiffness: 480, damping: 34, mass: 0.65 }
          }
        />
      )}

      {options.map((opt, idx) => {
        const selected = idx === highlightedIdx;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={opt.value === value}
            data-highlighted={selected ? 'true' : undefined}
            aria-label={opt.ariaLabel ?? opt.label}
            tabIndex={opt.value === value ? 0 : -1}
            disabled={opt.disabled}
            onClick={() => !opt.disabled && onChange(opt.value)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className="vi-seg-item"
          >
            <span className="vi-seg-content">
              {opt.icon}
              {opt.label && <span>{opt.label}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
