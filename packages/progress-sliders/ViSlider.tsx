import { useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import './vi-progress-slider.css';

export type SliderStyle = 'filled' | 'outline';
export type SliderSize = 'sm' | 'md' | 'lg';
export type SliderMode = 'single' | 'range';

export interface ViSliderProps {
  mode?: SliderMode;
  variant?: SliderStyle;
  size?: SliderSize;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  rangeValue?: [number, number];
  defaultRangeValue?: [number, number];
  onChange?: (val: number) => void;
  onRangeChange?: (val: [number, number]) => void;
  label?: string;
  showValue?: boolean;
  showTicks?: boolean;
  tickCount?: number;
  formatValue?: (val: number) => string;
  disabled?: boolean;
  'aria-label'?: string;
  className?: string;
}

function clampAndStep(raw: number, min: number, max: number, step: number): number {
  const safeStep = step > 0 ? step : 1;
  const clamped = Math.max(min, Math.min(max, raw));
  const snapped = Math.round((clamped - min) / safeStep) * safeStep + min;
  const precision = Math.max(0, (safeStep.toString().split('.')[1] ?? '').length);
  return Number(Math.max(min, Math.min(max, snapped)).toFixed(precision));
}

export function ViSlider({
  mode = 'single',
  variant = 'filled',
  size = 'md',
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue = 64,
  rangeValue,
  defaultRangeValue = [24, 76],
  onChange,
  onRangeChange,
  label,
  showValue = true,
  showTicks = false,
  tickCount = 5,
  formatValue = (v) => `${v}`,
  disabled = false,
  'aria-label': ariaLabel,
  className = ''
}: ViSliderProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [draggingThumb, setDraggingThumb] = useState<0 | 1 | null>(null);

  const isSingleCtrl = value !== undefined;
  const [innerSingle, setInnerSingle] = useState(clampAndStep(defaultValue, min, max, step));
  const singleVal = clampAndStep(isSingleCtrl ? value : innerSingle, min, max, step);

  const isRangeCtrl = rangeValue !== undefined;
  const [innerRange, setInnerRange] = useState<[number, number]>([
    clampAndStep(defaultRangeValue[0], min, max, step),
    clampAndStep(defaultRangeValue[1], min, max, step)
  ]);
  const rawRange = isRangeCtrl ? rangeValue : innerRange;
  const rStart = clampAndStep(Math.min(rawRange[0], rawRange[1]), min, max, step);
  const rEnd = clampAndStep(Math.max(rawRange[0], rawRange[1]), min, max, step);

  const span = max - min || 1;
  const toPct = (v: number) => Math.max(0, Math.min(100, ((v - min) / span) * 100));

  const valueFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return min;
    const rect = el.getBoundingClientRect();
    const ratio = rect.width > 0 ? Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)) : 0;
    return clampAndStep(min + ratio * span, min, max, step);
  };

  const commitSingle = (next: number) => {
    if (!isSingleCtrl) setInnerSingle(next);
    onChange?.(next);
  };

  const commitRange = (next: [number, number]) => {
    const ordered: [number, number] = next[0] <= next[1] ? next : [next[1], next[0]];
    if (!isRangeCtrl) setInnerRange(ordered);
    onRangeChange?.(ordered);
  };

  const onTrackPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0) return;
    e.preventDefault();
    const nextVal = valueFromClientX(e.clientX);
    let activeIdx: 0 | 1 = 0;

    if (mode === 'range') {
      const d0 = Math.abs(nextVal - rStart);
      const d1 = Math.abs(nextVal - rEnd);
      activeIdx = d1 < d0 ? 1 : 0;
      commitRange(activeIdx === 0 ? [Math.min(nextVal, rEnd), rEnd] : [rStart, Math.max(nextVal, rStart)]);
    } else {
      commitSingle(nextVal);
    }

    setDraggingThumb(activeIdx);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onTrackPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (draggingThumb === null || disabled) return;
    const nextVal = valueFromClientX(e.clientX);
    if (mode === 'range') {
      commitRange(draggingThumb === 0 ? [Math.min(nextVal, rEnd), rEnd] : [rStart, Math.max(nextVal, rStart)]);
    } else {
      commitSingle(nextVal);
    }
  };

  const onTrackPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (draggingThumb === null) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDraggingThumb(null);
  };

  const onThumbKeyDown = (idx: 0 | 1, e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const mult = e.shiftKey ? 10 : 1;
    let delta = 0;
    let jump: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') delta = step * mult;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') delta = -step * mult;
    else if (e.key === 'Home') jump = min;
    else if (e.key === 'End') jump = max;
    else return;

    e.preventDefault();
    if (mode === 'range') {
      const cur = idx === 0 ? rStart : rEnd;
      const next = clampAndStep(jump ?? cur + delta, min, max, step);
      commitRange(idx === 0 ? [Math.min(next, rEnd), rEnd] : [rStart, Math.max(next, rStart)]);
    } else {
      const next = clampAndStep(jump ?? singleVal + delta, min, max, step);
      commitSingle(next);
    }
  };

  const startPct = mode === 'range' ? toPct(rStart) : 0;
  const endPct = mode === 'range' ? toPct(rEnd) : toPct(singleVal);
  const safeStyle: SliderStyle = variant === 'outline' ? 'outline' : 'filled';
  const readout = mode === 'range' ? `${formatValue(rStart)} - ${formatValue(rEnd)}` : formatValue(singleVal);
  const safeTicks = Math.max(2, tickCount);
  const accLabel = ariaLabel ?? label ?? 'Slider';

  return (
    <div
      className={`vi-slider-field vi-slider-field--${safeStyle} vi-slider-field--${size} ${className}`.trim()}
      data-disabled={disabled || undefined}
    >
      {(label || showValue) && (
        <div className="vi-ps-meta">
          {label ? <span className="vi-ps-label">{label}</span> : <span />}
          {showValue && <span className="vi-ps-value">{readout}</span>}
        </div>
      )}

      <div
        ref={trackRef}
        data-disabled={disabled || undefined}
        onPointerDown={onTrackPointerDown}
        onPointerMove={onTrackPointerMove}
        onPointerUp={onTrackPointerUp}
        onPointerCancel={onTrackPointerUp}
        className={`vi-slider-root${draggingThumb !== null ? ' is-dragging' : ''}`}
      >
        <div className="vi-slider-track">
          <div
            className="vi-slider-range"
            style={{
              left: `${startPct}%`,
              width: `${Math.max(0, endPct - startPct)}%`
            }}
          />
        </div>

        {mode === 'range' ? (
          <>
            <button
              type="button"
              role="slider"
              tabIndex={disabled ? -1 : 0}
              aria-label={`${accLabel} minimum`}
              aria-valuemin={min}
              aria-valuemax={rEnd}
              aria-valuenow={rStart}
              aria-disabled={disabled || undefined}
              disabled={disabled}
              className={`vi-slider-thumb vi-slider-thumb--start${draggingThumb === 0 ? ' is-active' : ''}`}
              style={{ left: `${startPct}%` }}
              onKeyDown={(e) => onThumbKeyDown(0, e)}
            >
              <span className="vi-slider-bubble" aria-hidden="true">{formatValue(rStart)}</span>
            </button>
            <button
              type="button"
              role="slider"
              tabIndex={disabled ? -1 : 0}
              aria-label={`${accLabel} maximum`}
              aria-valuemin={rStart}
              aria-valuemax={max}
              aria-valuenow={rEnd}
              aria-disabled={disabled || undefined}
              disabled={disabled}
              className={`vi-slider-thumb vi-slider-thumb--end${draggingThumb === 1 ? ' is-active' : ''}`}
              style={{ left: `${endPct}%` }}
              onKeyDown={(e) => onThumbKeyDown(1, e)}
            >
              <span className="vi-slider-bubble" aria-hidden="true">{formatValue(rEnd)}</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={accLabel}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={singleVal}
            aria-disabled={disabled || undefined}
            disabled={disabled}
            className={`vi-slider-thumb vi-slider-thumb--end${endPct < 10 ? ' vi-slider-thumb--edge-low' : ''}${draggingThumb === 0 ? ' is-active' : ''}`}
            style={{ left: `${endPct}%` }}
            onKeyDown={(e) => onThumbKeyDown(0, e)}
          >
            <span className="vi-slider-bubble" aria-hidden="true">{formatValue(singleVal)}</span>
          </button>
        )}
      </div>

      {showTicks && (
        <div className="vi-slider-ticks" aria-hidden="true">
          {Array.from({ length: safeTicks }, (_, i) => {
            const pct = (i / (safeTicks - 1)) * 100;
            const active = pct >= startPct - 0.5 && pct <= endPct + 0.5;
            return (
              <span
                key={i}
                className={`vi-slider-tick${active ? ' is-active' : ''}`}
                style={{ left: `${pct}%` }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
