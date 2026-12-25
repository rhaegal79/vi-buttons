import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode
} from 'react';
import './vi-scroll-area.css';

export type ScrollOrientation = 'vertical' | 'horizontal' | 'both';
export type ScrollFieldVariant = 'filled' | 'outline';
export type ScrollFieldSize = 'sm' | 'md' | 'lg';

export interface ViScrollbarProps {
  orientation?: 'vertical' | 'horizontal';
  variant?: ScrollFieldVariant;
  size?: ScrollFieldSize;
  showTrack?: boolean;
  value?: number;
  defaultValue?: number;
  thumbRatio?: number;
  length?: number | string;
  disabled?: boolean;
  onChange?: (value: number) => void;
  className?: string;
  ariaLabel?: string;
}

export interface ViScrollAreaProps {
  orientation?: ScrollOrientation;
  variant?: ScrollFieldVariant;
  size?: ScrollFieldSize;
  inset?: number;
  fade?: boolean;
  showTrack?: boolean;
  autoHide?: boolean;
  maxHeight?: number | string;
  maxWidth?: number | string;
  children: ReactNode;
  className?: string;
  viewportClassName?: string;
  ariaLabel?: string;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

/** Pure standalone draggable scroll handle (no surrounding container box). */
export function ViScrollbar({
  orientation = 'vertical',
  variant = 'filled',
  size = 'md',
  showTrack = true,
  value,
  defaultValue = 0.2,
  thumbRatio = 0.38,
  length = 184,
  disabled = false,
  onChange,
  className = '',
  ariaLabel = orientation === 'vertical' ? 'Vertical scrollbar' : 'Horizontal scrollbar'
}: ViScrollbarProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    startPointer: number;
    startValue: number;
    travel: number;
  } | null>(null);

  const isControlled = value !== undefined;
  const [innerVal, setInnerVal] = useState(clamp01(defaultValue));
  const [dragging, setDragging] = useState(false);

  const currentVal = clamp01(isControlled ? value : innerVal);
  const ratio = Math.max(0.14, Math.min(0.85, thumbRatio));
  const isVert = orientation === 'vertical';

  const commit = (next: number) => {
    const clamped = clamp01(next);
    if (!isControlled) setInnerVal(clamped);
    onChange?.(clamped);
  };

  const onThumbDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    e.stopPropagation();
    const track = trackRef.current;
    if (!track) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const totalLen = isVert ? track.clientHeight : track.clientWidth;
    const thumbLen = Math.max(24, totalLen * ratio);
    const travel = Math.max(1, totalLen - thumbLen);
    setDragging(true);
    dragRef.current = {
      startPointer: isVert ? e.clientY : e.clientX,
      startValue: currentVal,
      travel
    };
  };

  const onThumbMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || disabled) return;
    const delta = (isVert ? e.clientY : e.clientX) - drag.startPointer;
    commit(drag.startValue + delta / drag.travel);
  };

  const onThumbUp = () => {
    dragRef.current = null;
    setDragging(false);
  };

  const onTrackDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || e.target !== e.currentTarget) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const totalLen = isVert ? rect.height : rect.width;
    const thumbLen = Math.max(24, totalLen * ratio);
    const travel = Math.max(1, totalLen - thumbLen);
    const localPos = (isVert ? e.clientY - rect.top : e.clientX - rect.left) - thumbLen / 2;
    commit(localPos / travel);
  };

  const lenCss = typeof length === 'number' ? `${length}px` : length;
  const thumbPct = ratio * 100;
  const travelPct = 100 - thumbPct;
  const offsetPct = currentVal * travelPct;

  const trackStyle: CSSProperties = isVert ? { height: lenCss } : { width: lenCss };
  const thumbStyle: CSSProperties = isVert
    ? { height: `${thumbPct}%`, top: `${offsetPct}%` }
    : { width: `${thumbPct}%`, left: `${offsetPct}%` };

  return (
    <div
      ref={trackRef}
      role="scrollbar"
      aria-label={ariaLabel}
      aria-orientation={orientation}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(currentVal * 100)}
      aria-disabled={disabled || undefined}
      className={`vi-sb vi-sb--${orientation} vi-sb--${variant} vi-sb--${size}${showTrack ? ' vi-sb--track' : ''}${disabled ? ' is-disabled' : ''} ${className}`.trim()}
      style={trackStyle}
      onPointerDown={onTrackDown}
    >
      <div
        className="vi-sb-thumb"
        data-dragging={dragging ? 'true' : 'false'}
        style={thumbStyle}
        onPointerDown={onThumbDown}
        onPointerMove={onThumbMove}
        onPointerUp={onThumbUp}
        onPointerCancel={onThumbUp}
      />
    </div>
  );
}

interface ThumbMetrics {
  canScrollY: boolean;
  canScrollX: boolean;
  vThumbSize: number;
  vThumbOffset: number;
  hThumbSize: number;
  hThumbOffset: number;
  fadeTop: boolean;
  fadeBottom: boolean;
  fadeLeft: boolean;
  fadeRight: boolean;
}

const MIN_THUMB_PX = 28;
const FADE_THRESHOLD_PX = 4;

const INITIAL_METRICS: ThumbMetrics = {
  canScrollY: false,
  canScrollX: false,
  vThumbSize: 0,
  vThumbOffset: 0,
  hThumbSize: 0,
  hThumbOffset: 0,
  fadeTop: false,
  fadeBottom: false,
  fadeLeft: false,
  fadeRight: false
};

/** Frameless scroll viewport with inset custom scroll handles (never clips rounded corners). */
export function ViScrollArea({
  orientation = 'vertical',
  variant = 'filled',
  size = 'md',
  inset = 12,
  fade = false,
  showTrack = false,
  autoHide = false,
  maxHeight,
  maxWidth,
  children,
  className = '',
  viewportClassName = '',
  ariaLabel
}: ViScrollAreaProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const vTrackRef = useRef<HTMLDivElement | null>(null);
  const hTrackRef = useRef<HTMLDivElement | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const dragRef = useRef<{
    axis: 'y' | 'x';
    startPointer: number;
    startScroll: number;
    maxScroll: number;
    trackTravel: number;
  } | null>(null);

  const [metrics, setMetrics] = useState<ThumbMetrics>(INITIAL_METRICS);
  const [scrolling, setScrolling] = useState(false);
  const [draggingAxis, setDraggingAxis] = useState<'y' | 'x' | null>(null);
  const [hovered, setHovered] = useState(false);

  const allowY = orientation === 'vertical' || orientation === 'both';
  const allowX = orientation === 'horizontal' || orientation === 'both';

  const measure = useCallback(() => {
    const vp = viewportRef.current;
    if (!vp) return;

    const { scrollTop, scrollLeft, scrollHeight, scrollWidth, clientHeight, clientWidth } = vp;
    const maxScrollY = Math.max(0, scrollHeight - clientHeight);
    const maxScrollX = Math.max(0, scrollWidth - clientWidth);
    const canScrollY = allowY && maxScrollY > 1;
    const canScrollX = allowX && maxScrollX > 1;

    const vTrackLen = vTrackRef.current?.clientHeight ?? Math.max(0, clientHeight - inset * 2);
    const vThumbSize = canScrollY
      ? Math.max(MIN_THUMB_PX, Math.min(vTrackLen, (clientHeight / scrollHeight) * vTrackLen))
      : 0;
    const vTravel = Math.max(0, vTrackLen - vThumbSize);
    const vThumbOffset = canScrollY && maxScrollY > 0 ? (scrollTop / maxScrollY) * vTravel : 0;

    const hTrackLen = hTrackRef.current?.clientWidth ?? Math.max(0, clientWidth - inset * 2);
    const hThumbSize = canScrollX
      ? Math.max(MIN_THUMB_PX, Math.min(hTrackLen, (clientWidth / scrollWidth) * hTrackLen))
      : 0;
    const hTravel = Math.max(0, hTrackLen - hThumbSize);
    const hThumbOffset = canScrollX && maxScrollX > 0 ? (scrollLeft / maxScrollX) * hTravel : 0;

    setMetrics({
      canScrollY,
      canScrollX,
      vThumbSize,
      vThumbOffset,
      hThumbSize,
      hThumbOffset,
      fadeTop: canScrollY && scrollTop > FADE_THRESHOLD_PX,
      fadeBottom: canScrollY && scrollTop < maxScrollY - FADE_THRESHOLD_PX,
      fadeLeft: canScrollX && scrollLeft > FADE_THRESHOLD_PX,
      fadeRight: canScrollX && scrollLeft < maxScrollX - FADE_THRESHOLD_PX
    });
  }, [allowY, allowX, inset]);

  useEffect(() => {
    measure();
    const vp = viewportRef.current;
    const content = contentRef.current;
    if (!vp) return;
    const ro = new ResizeObserver(measure);
    ro.observe(vp);
    if (content) ro.observe(content);
    window.addEventListener('resize', measure);
    const raf = window.requestAnimationFrame(measure);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
      ro.disconnect();
    };
  }, [measure, orientation, size, showTrack, inset, children]);

  useEffect(
    () => () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    },
    []
  );

  const handleScroll = () => {
    measure();
    setScrolling(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => setScrolling(false), 700);
  };

  const onThumbPointerDown = (axis: 'y' | 'x') => (e: ReactPointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const vp = viewportRef.current;
    const track = axis === 'y' ? vTrackRef.current : hTrackRef.current;
    if (!vp || !track) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingAxis(axis);

    if (axis === 'y') {
      const maxScroll = Math.max(0, vp.scrollHeight - vp.clientHeight);
      const trackTravel = Math.max(1, track.clientHeight - metrics.vThumbSize);
      dragRef.current = {
        axis: 'y',
        startPointer: e.clientY,
        startScroll: vp.scrollTop,
        maxScroll,
        trackTravel
      };
    } else {
      const maxScroll = Math.max(0, vp.scrollWidth - vp.clientWidth);
      const trackTravel = Math.max(1, track.clientWidth - metrics.hThumbSize);
      dragRef.current = {
        axis: 'x',
        startPointer: e.clientX,
        startScroll: vp.scrollLeft,
        maxScroll,
        trackTravel
      };
    }
  };

  const onThumbPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const vp = viewportRef.current;
    if (!drag || !vp) return;
    const delta = (drag.axis === 'y' ? e.clientY : e.clientX) - drag.startPointer;
    const nextScroll = drag.startScroll + (delta / drag.trackTravel) * drag.maxScroll;
    if (drag.axis === 'y') vp.scrollTop = Math.max(0, Math.min(drag.maxScroll, nextScroll));
    else vp.scrollLeft = Math.max(0, Math.min(drag.maxScroll, nextScroll));
  };

  const onThumbPointerUp = () => {
    dragRef.current = null;
    setDraggingAxis(null);
  };

  const onTrackPointerDown = (axis: 'y' | 'x') => (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const vp = viewportRef.current;
    if (!vp) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';

    if (axis === 'y') {
      const ratio = (e.clientY - rect.top - metrics.vThumbSize / 2) / Math.max(1, rect.height - metrics.vThumbSize);
      const target = Math.max(0, Math.min(1, ratio)) * (vp.scrollHeight - vp.clientHeight);
      vp.scrollTo({ top: target, behavior });
    } else {
      const ratio = (e.clientX - rect.left - metrics.hThumbSize / 2) / Math.max(1, rect.width - metrics.hThumbSize);
      const target = Math.max(0, Math.min(1, ratio)) * (vp.scrollWidth - vp.clientWidth);
      vp.scrollTo({ left: target, behavior });
    }
  };

  const barsVisible = !autoHide || hovered || scrolling || draggingAxis !== null;
  const rootStyle = { '--vi-sa-inset': `${inset}px` } as CSSProperties;
  const vpStyle: CSSProperties = {
    maxHeight: maxHeight !== undefined ? (typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight) : undefined,
    maxWidth: maxWidth !== undefined ? (typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth) : undefined
  };

  return (
    <div
      className={`vi-sa vi-sa--${variant} vi-sa--${size} vi-sa--${orientation}${showTrack ? ' vi-sa--track' : ''}${autoHide ? ' vi-sa--autohide' : ''} ${className}`.trim()}
      style={rootStyle}
      data-visible={barsVisible ? 'true' : 'false'}
      data-fade-top={fade && metrics.fadeTop ? 'true' : 'false'}
      data-fade-bottom={fade && metrics.fadeBottom ? 'true' : 'false'}
      data-fade-left={fade && metrics.fadeLeft ? 'true' : 'false'}
      data-fade-right={fade && metrics.fadeRight ? 'true' : 'false'}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      role="region"
      aria-label={ariaLabel}
    >
      <div
        ref={viewportRef}
        className={`vi-sa-viewport ${viewportClassName}`.trim()}
        style={vpStyle}
        tabIndex={0}
        onScroll={handleScroll}
      >
        <div ref={contentRef} className="vi-sa-content">
          {children}
        </div>
      </div>

      {fade && allowY && (
        <>
          <span className="vi-sa-fade vi-sa-fade--top" aria-hidden="true" />
          <span className="vi-sa-fade vi-sa-fade--bottom" aria-hidden="true" />
        </>
      )}
      {fade && allowX && (
        <>
          <span className="vi-sa-fade vi-sa-fade--left" aria-hidden="true" />
          <span className="vi-sa-fade vi-sa-fade--right" aria-hidden="true" />
        </>
      )}

      {metrics.canScrollY && (
        <div
          ref={vTrackRef}
          className={`vi-sa-track vi-sa-track--y${metrics.canScrollX ? ' vi-sa-track--has-corner' : ''}`}
          aria-hidden="true"
          onPointerDown={onTrackPointerDown('y')}
        >
          <div
            className="vi-sa-thumb vi-sa-thumb--y"
            data-dragging={draggingAxis === 'y' ? 'true' : 'false'}
            style={{
              height: `${metrics.vThumbSize}px`,
              transform: `translateY(${metrics.vThumbOffset}px)`
            }}
            onPointerDown={onThumbPointerDown('y')}
            onPointerMove={onThumbPointerMove}
            onPointerUp={onThumbPointerUp}
            onPointerCancel={onThumbPointerUp}
          />
        </div>
      )}

      {metrics.canScrollX && (
        <div
          ref={hTrackRef}
          className={`vi-sa-track vi-sa-track--x${metrics.canScrollY ? ' vi-sa-track--has-corner' : ''}`}
          aria-hidden="true"
          onPointerDown={onTrackPointerDown('x')}
        >
          <div
            className="vi-sa-thumb vi-sa-thumb--x"
            data-dragging={draggingAxis === 'x' ? 'true' : 'false'}
            style={{
              width: `${metrics.hThumbSize}px`,
              transform: `translateX(${metrics.hThumbOffset}px)`
            }}
            onPointerDown={onThumbPointerDown('x')}
            onPointerMove={onThumbPointerMove}
            onPointerUp={onThumbPointerUp}
            onPointerCancel={onThumbPointerUp}
          />
        </div>
      )}
    </div>
  );
}
